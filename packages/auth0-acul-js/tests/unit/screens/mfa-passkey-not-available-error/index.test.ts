import { ScreenIds, FormActions } from '../../../../src/constants';
import { BaseContext } from '../../../../src/models/base-context';
import MfaPasskeyNotAvailableError from '../../../../src/screens/mfa-passkey-not-available-error';
import { FormHandler } from '../../../../src/utils/form-handler';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

jest.mock('../../../../src/utils/form-handler');

// Auth0 renders this screen from the passkey challenge endpoint and handles its form there. Its WebAuthn twin,
// mfa-webauthn-not-available-error, is documented against another endpoint: do not reuse that route.
const CHALLENGE_ROUTE = '/u/mfa-passkey-challenge';
const STATE = 'STATE_ABC';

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
describe('MfaPasskeyNotAvailableError', () => {
  let mockFormHandler: { submitData: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormHandler = { submitData: jest.fn().mockResolvedValue(undefined) };
    (FormHandler as jest.Mock).mockImplementation(() => mockFormHandler);
    loadContext(passkey2faContexts.notAvailable);
  });

  describe('initialization', () => {
    it('is identified by the mfa-passkey-not-available-error screen id', () => {
      expect(MfaPasskeyNotAvailableError.screenIdentifier).toBe(ScreenIds.MFA_PASSKEY_NOT_AVAILABLE_ERROR);
      expect(ScreenIds.MFA_PASSKEY_NOT_AVAILABLE_ERROR).toBe('mfa-passkey-not-available-error');
    });

    it('belongs to the mfa-passkey prompt and exposes the factors the user enrolled', () => {
      const sdk = new MfaPasskeyNotAvailableError();

      expect(sdk.prompt.name).toBe('mfa-passkey');
      expect(sdk.user.enrolledFactors).toEqual(['passkey', 'otp']);
      loadContext(passkey2faContexts.notAvailableSingleFactor);
      expect(new MfaPasskeyNotAvailableError().user.enrolledFactors).toEqual(['passkey']);
    });

    it('throws when the context belongs to another screen', () => {
      loadContext(passkey2faContexts.challenge);

      expect(() => new MfaPasskeyNotAvailableError()).toThrow(
        'Imported Screen: mfa-passkey-not-available-error, Current Screen: mfa-passkey-challenge'
      );
    });
  });

  describe('tryAnotherMethod', () => {
    it('submits pick-authenticator to the passkey challenge endpoint', async () => {
      await new MfaPasskeyNotAvailableError().tryAnotherMethod();

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.MFA_PASSKEY_NOT_AVAILABLE_ERROR, 'tryAnotherMethod'],
        route: CHALLENGE_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({ action: FormActions.PICK_AUTHENTICATOR });
    });

    it('forwards custom options but never lets them replace the action', async () => {
      await new MfaPasskeyNotAvailableError().tryAnotherMethod({ custom: 'value', action: 'default' });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom: 'value',
        action: FormActions.PICK_AUTHENTICATOR,
      });
    });

    it('propagates a failure of the form submission', async () => {
      mockFormHandler.submitData.mockRejectedValue(new Error('submit failed'));

      await expect(new MfaPasskeyNotAvailableError().tryAnotherMethod()).rejects.toThrow('submit failed');
    });
  });
});
