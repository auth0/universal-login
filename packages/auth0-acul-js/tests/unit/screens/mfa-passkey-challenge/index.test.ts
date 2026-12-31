import { ScreenIds, FormActions, Errors } from '../../../../src/constants';
import { BaseContext } from '../../../../src/models/base-context';
import MfaPasskeyChallenge from '../../../../src/screens/mfa-passkey-challenge';
import { FormHandler } from '../../../../src/utils/form-handler';
import { getPasskeyCredentials } from '../../../../src/utils/passkeys';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

import type { WebAuthnErrorDetails } from '../../../../interfaces/common';
import type { PasskeyCredentialResponse } from '../../../../interfaces/utils/passkeys';

jest.mock('../../../../src/utils/form-handler');
jest.mock('../../../../src/utils/passkeys');

// The endpoint Auth0 renders this screen from, and posts it to (see the server's OAS for mfa-passkey-challenge).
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
describe('MfaPasskeyChallenge', () => {
  let mockFormHandler: { submitData: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormHandler = { submitData: jest.fn().mockResolvedValue(undefined) };
    (FormHandler as jest.Mock).mockImplementation(() => mockFormHandler);
    (getPasskeyCredentials as jest.Mock).mockResolvedValue(credential);
    loadContext(passkey2faContexts.challenge);
  });

  describe('initialization', () => {
    it('is identified by the mfa-passkey-challenge screen id', () => {
      expect(MfaPasskeyChallenge.screenIdentifier).toBe(ScreenIds.MFA_PASSKEY_CHALLENGE);
      expect(ScreenIds.MFA_PASSKEY_CHALLENGE).toBe('mfa-passkey-challenge');
    });

    it('exposes the WebAuthn request options of the server context as screen.publicKey', () => {
      const sdk = new MfaPasskeyChallenge();

      expect(sdk.screen.publicKey).toEqual(passkey2faContexts.challenge.screen.data.passkey.public_key);
      // a passkey enrolled without transports is still offered
      expect(sdk.screen.publicKey?.allowCredentials).toEqual([
        { type: 'public-key', id: 'Y3JlZC0x', transports: ['internal', 'hybrid'] },
        { type: 'public-key', id: 'Y3JlZC0y' },
      ]);
      expect(sdk.screen.publicKey?.rpId).toBeUndefined();
    });

    it('exposes the relying party id when the server sends one (custom domain)', () => {
      loadContext(passkey2faContexts.challengeWithRpId);

      expect(new MfaPasskeyChallenge().screen.publicKey?.rpId).toBe('login.example.com');
    });

    it('maps show_remember_device without needing screen.data.webauthnType', () => {
      const sdk = new MfaPasskeyChallenge();

      expect(sdk.screen.data).toEqual({ showRememberDevice: true });
      loadContext(passkey2faContexts.challengeWithRpId);
      expect(new MfaPasskeyChallenge().screen.data).toEqual({ showRememberDevice: false });
    });

    it('exposes user.enrolled_factors of the context as user.enrolledFactors', () => {
      expect(new MfaPasskeyChallenge().user.enrolledFactors).toEqual(['passkey', 'otp']);
      loadContext(passkey2faContexts.challengeWithRpId);
      expect(new MfaPasskeyChallenge().user.enrolledFactors).toEqual(['passkey']);
    });

    it('has no publicKey and no data when the context carries no screen data', () => {
      loadContext({ ...passkey2faContexts.challenge, screen: { name: ScreenIds.MFA_PASSKEY_CHALLENGE } });

      const sdk = new MfaPasskeyChallenge();
      expect(sdk.screen.publicKey).toBeNull();
      expect(sdk.screen.data).toBeNull();
    });

    it('throws when the context belongs to another screen', () => {
      loadContext(passkey2faContexts.error);

      expect(() => new MfaPasskeyChallenge()).toThrow(
        'Incorrect import: The current screen name does not match the imported screen class. Imported Screen: mfa-passkey-challenge, Current Screen: mfa-passkey-error'
      );
    });
  });

  describe('continueWithPasskey', () => {
    it('gets the assertion for screen.publicKey and submits it to the challenge endpoint', async () => {
      const sdk = new MfaPasskeyChallenge();

      await sdk.continueWithPasskey();

      expect(getPasskeyCredentials).toHaveBeenCalledWith(passkey2faContexts.challenge.screen.data.passkey.public_key);
      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.MFA_PASSKEY_CHALLENGE, 'continueWithPasskey'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
      });
    });

    it('passes the relying party id on to the WebAuthn call', async () => {
      loadContext(passkey2faContexts.challengeWithRpId);

      await new MfaPasskeyChallenge().continueWithPasskey();

      expect(getPasskeyCredentials).toHaveBeenCalledWith(
        expect.objectContaining({ rpId: 'login.example.com' })
      );
    });

    it('sends rememberBrowser when the user asked for it and the screen offers it', async () => {
      await new MfaPasskeyChallenge().continueWithPasskey({ rememberDevice: true });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
        rememberBrowser: 'true',
      });
    });

    it('does not send rememberBrowser when the screen does not offer it', async () => {
      loadContext(passkey2faContexts.challengeWithRpId);

      await new MfaPasskeyChallenge().continueWithPasskey({ rememberDevice: true });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
      });
    });

    it('forwards custom options but never lets them replace the action or the response', async () => {
      await new MfaPasskeyChallenge().continueWithPasskey({ custom: 'value', action: 'pick-authenticator', response: 'forged' });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom: 'value',
        action: FormActions.DEFAULT,
        response: JSON.stringify(credential),
      });
    });

    it('rejects without calling the browser when there is no public key', async () => {
      loadContext({ ...passkey2faContexts.challenge, screen: { name: ScreenIds.MFA_PASSKEY_CHALLENGE } });

      await expect(new MfaPasskeyChallenge().continueWithPasskey()).rejects.toThrow(Errors.PASSKEY_PUBLIC_KEY_UNAVAILABLE);
      expect(getPasskeyCredentials).not.toHaveBeenCalled();
      expect(FormHandler).not.toHaveBeenCalled();
    });

    it('rejects and submits nothing when the WebAuthn API fails, so the caller can report it', async () => {
      const cancelled = new DOMException('The operation either timed out or was not allowed.', 'NotAllowedError');
      (getPasskeyCredentials as jest.Mock).mockRejectedValue(cancelled);

      await expect(new MfaPasskeyChallenge().continueWithPasskey()).rejects.toBe(cancelled);
      expect(mockFormHandler.submitData).not.toHaveBeenCalled();
    });

    it('propagates a failure of the form submission', async () => {
      mockFormHandler.submitData.mockRejectedValue(new Error('submit failed'));

      await expect(new MfaPasskeyChallenge().continueWithPasskey()).rejects.toThrow('submit failed');
    });
  });

  describe('reportBrowserError', () => {
    const errorDetails: WebAuthnErrorDetails = {
      name: 'NotAllowedError',
      message: 'The operation either timed out or was not allowed.',
    };

    it('submits showError with the serialized error and an empty response to the challenge endpoint', async () => {
      await new MfaPasskeyChallenge().reportBrowserError({ error: errorDetails });

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.MFA_PASSKEY_CHALLENGE, 'reportBrowserError'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: `${FormActions.SHOW_ERROR_ACTION_PREFIX}${JSON.stringify(errorDetails)}`,
        response: '',
      });
    });

    it('keeps the name and message of a DOMException, which JSON.stringify alone would drop', async () => {
      const domException = new DOMException(errorDetails.message, errorDetails.name);
      expect(JSON.stringify(domException)).toBe('{}');

      await new MfaPasskeyChallenge().reportBrowserError({ error: domException as unknown as WebAuthnErrorDetails });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: `showError::${JSON.stringify(errorDetails)}`,
        response: '',
      });
    });

    it('keeps additional error details', async () => {
      await new MfaPasskeyChallenge().reportBrowserError({ error: { ...errorDetails, code: 0 } });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        action: `showError::${JSON.stringify({ ...errorDetails, code: 0 })}`,
        response: '',
      });
    });

    it('sends extra top-level options along, like the WebAuthn challenge screens, but never lets them replace action or response', async () => {
      const options = { error: errorDetails, custom_param: 'custom-value', action: 'hijacked', response: 'hijacked' };

      await new MfaPasskeyChallenge().reportBrowserError(options);

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom_param: 'custom-value',
        action: `${FormActions.SHOW_ERROR_ACTION_PREFIX}${JSON.stringify(errorDetails)}`,
        response: '',
      });
    });

    it.each([
      ['no options', undefined],
      ['no error', {}],
      ['an error without a message', { error: { name: 'NotAllowedError' } }],
      ['an error without a name', { error: { message: 'cancelled' } }],
    ])('rejects %s', async (_label, options) => {
      await expect(
        new MfaPasskeyChallenge().reportBrowserError(options as unknown as { error: WebAuthnErrorDetails })
      ).rejects.toThrow('The `error` property in options, with `name` and `message` strings, is required.');
      expect(mockFormHandler.submitData).not.toHaveBeenCalled();
    });
  });

  describe('tryAnotherMethod', () => {
    it('submits pick-authenticator to the challenge endpoint', async () => {
      await new MfaPasskeyChallenge().tryAnotherMethod();

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.MFA_PASSKEY_CHALLENGE, 'tryAnotherMethod'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({ action: FormActions.PICK_AUTHENTICATOR });
    });

    it('forwards custom options but never lets them replace the action', async () => {
      await new MfaPasskeyChallenge().tryAnotherMethod({ custom: 'value', action: 'default' });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom: 'value',
        action: FormActions.PICK_AUTHENTICATOR,
      });
    });
  });
});
