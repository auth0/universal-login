import { ScreenIds, FormActions, Errors } from '../../../../src/constants';
import { BaseContext } from '../../../../src/models/base-context';
import ResetPasswordMfaPasskeyChallenge from '../../../../src/screens/reset-password-mfa-passkey-challenge';
import { FormHandler } from '../../../../src/utils/form-handler';
import { getPasskeyCredentials } from '../../../../src/utils/passkeys';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

import type { WebAuthnErrorDetails } from '../../../../interfaces/common';
import type { PasskeyCredentialResponse } from '../../../../interfaces/utils/passkeys';

jest.mock('../../../../src/utils/form-handler');
jest.mock('../../../../src/utils/passkeys');

// Auth0 renders this screen from, and posts it to, the same endpoint as mfa-passkey-challenge.
const CHALLENGE_ROUTE = '/u/mfa-passkey-challenge';
const STATE = 'STATE_ABC';

const credential: PasskeyCredentialResponse = {
  id: 'credential-id',
  rawId: 'raw-credential-id',
  type: 'public-key',
  authenticatorAttachment: 'platform',
  response: {
    clientDataJSON: 'clientDataJSON',
    authenticatorData: 'authenticatorData',
    signature: 'signature',
    userHandle: null,
  },
  isUserVerifyingPlatformAuthenticatorAvailable: true,
};

/** BaseContext caches the first context it reads, so it is reset before each context is loaded. */
const loadContext = (context: object): void => {
  (BaseContext as unknown as { context: unknown }).context = null;
  Object.defineProperty(window, 'universal_login_context', {
    value: context,
    writable: true,
    configurable: true,
  });
};

/**
 * @group unit
 * @group screens
 */
describe('ResetPasswordMfaPasskeyChallenge', () => {
  let mockFormHandler: { submitData: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormHandler = { submitData: jest.fn().mockResolvedValue(undefined) };
    (FormHandler as jest.Mock).mockImplementation(() => mockFormHandler);
    (getPasskeyCredentials as jest.Mock).mockResolvedValue(credential);
    loadContext(passkey2faContexts.resetPasswordChallenge);
  });

  describe('initialization', () => {
    it('is identified by the reset-password-mfa-passkey-challenge screen id', () => {
      expect(ResetPasswordMfaPasskeyChallenge.screenIdentifier).toBe(ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE);
      expect(ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE).toBe('reset-password-mfa-passkey-challenge');
    });

    it('belongs to the reset-password prompt and exposes the server public key and remember option', () => {
      const sdk = new ResetPasswordMfaPasskeyChallenge();

      expect(sdk.prompt.name).toBe('reset-password');
      expect(sdk.screen.publicKey).toEqual(passkey2faContexts.resetPasswordChallenge.screen.data.passkey.public_key);
      expect(sdk.screen.data).toEqual({ showRememberDevice: true });
    });

    it('throws when the context belongs to another screen', () => {
      loadContext(passkey2faContexts.challenge);

      expect(() => new ResetPasswordMfaPasskeyChallenge()).toThrow(
        'Imported Screen: reset-password-mfa-passkey-challenge, Current Screen: mfa-passkey-challenge'
      );
    });
  });

  describe('continueWithPasskey', () => {
    it('gets the assertion for screen.publicKey and submits it to the challenge endpoint', async () => {
      await new ResetPasswordMfaPasskeyChallenge().continueWithPasskey();

      expect(getPasskeyCredentials).toHaveBeenCalledWith(
        passkey2faContexts.resetPasswordChallenge.screen.data.passkey.public_key
      );
      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE, 'continueWithPasskey'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
      });
    });

    it('sends rememberBrowser when the user asked for it and the screen offers it', async () => {
      await new ResetPasswordMfaPasskeyChallenge().continueWithPasskey({ rememberDevice: true });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
        rememberBrowser: 'true',
      });
    });

    it('does not send rememberBrowser when the screen does not offer it', async () => {
      loadContext({
        ...passkey2faContexts.resetPasswordChallenge,
        screen: {
          ...passkey2faContexts.resetPasswordChallenge.screen,
          data: { ...passkey2faContexts.resetPasswordChallenge.screen.data, show_remember_device: false },
        },
      });

      await new ResetPasswordMfaPasskeyChallenge().continueWithPasskey({ rememberDevice: true });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
      });
    });

    it('rejects without calling the browser when there is no public key', async () => {
      loadContext({
        ...passkey2faContexts.resetPasswordChallenge,
        screen: { name: ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE },
      });

      await expect(new ResetPasswordMfaPasskeyChallenge().continueWithPasskey()).rejects.toThrow(
        Errors.PASSKEY_PUBLIC_KEY_UNAVAILABLE
      );
      expect(getPasskeyCredentials).not.toHaveBeenCalled();
    });

    it('rejects and submits nothing when the WebAuthn API fails, so the caller can report it', async () => {
      const cancelled = new DOMException('cancelled', 'NotAllowedError');
      (getPasskeyCredentials as jest.Mock).mockRejectedValue(cancelled);

      await expect(new ResetPasswordMfaPasskeyChallenge().continueWithPasskey()).rejects.toBe(cancelled);
      expect(mockFormHandler.submitData).not.toHaveBeenCalled();
    });
  });

  describe('reportBrowserError', () => {
    const errorDetails: WebAuthnErrorDetails = { name: 'NotAllowedError', message: 'The user cancelled the prompt.' };

    it('submits showError with the serialized error and an empty response to the challenge endpoint', async () => {
      await new ResetPasswordMfaPasskeyChallenge().reportBrowserError({ error: errorDetails });

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE, 'reportBrowserError'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: `${FormActions.SHOW_ERROR_ACTION_PREFIX}${JSON.stringify(errorDetails)}`,
        response: '',
      });
    });

    it('keeps the name and message of a DOMException', async () => {
      const domException = new DOMException(errorDetails.message, errorDetails.name);

      await new ResetPasswordMfaPasskeyChallenge().reportBrowserError({
        error: domException as unknown as WebAuthnErrorDetails,
      });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: `showError::${JSON.stringify(errorDetails)}`,
        response: '',
      });
    });

    it('sends extra top-level options along, like the WebAuthn challenge screens, but never lets them replace action or response', async () => {
      const options = { error: errorDetails, custom_param: 'custom-value', action: 'hijacked', response: 'hijacked' };

      await new ResetPasswordMfaPasskeyChallenge().reportBrowserError(options);

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom_param: 'custom-value',
        action: `${FormActions.SHOW_ERROR_ACTION_PREFIX}${JSON.stringify(errorDetails)}`,
        response: '',
      });
    });

    it('rejects an error without name and message', async () => {
      await expect(
        new ResetPasswordMfaPasskeyChallenge().reportBrowserError({ error: { name: 'NotAllowedError' } } as unknown as {
          error: WebAuthnErrorDetails;
        })
      ).rejects.toThrow('The `error` property in options, with `name` and `message` strings, is required.');
      expect(mockFormHandler.submitData).not.toHaveBeenCalled();
    });
  });

  describe('tryAnotherMethod', () => {
    it('submits pick-authenticator to the challenge endpoint and keeps the action out of reach of custom options', async () => {
      await new ResetPasswordMfaPasskeyChallenge().tryAnotherMethod({ custom: 'value', action: 'default' });

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE, 'tryAnotherMethod'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom: 'value',
        action: FormActions.PICK_AUTHENTICATOR,
      });
    });
  });
});
