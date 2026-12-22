import { ScreenIds, FormActions } from '../../../../src/constants';
import { BaseContext } from '../../../../src/models/base-context';
import MfaPasskeyError from '../../../../src/screens/mfa-passkey-error';
import { FormHandler } from '../../../../src/utils/form-handler';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

jest.mock('../../../../src/utils/form-handler');

// Unlike the other passkey screens, this one has its own endpoint (see the server's OAS for mfa-passkey-error).
const ERROR_ROUTE = '/u/mfa-passkey-error-challenge';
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
describe('MfaPasskeyError', () => {
  let mockFormHandler: { submitData: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormHandler = { submitData: jest.fn().mockResolvedValue(undefined) };
    (FormHandler as jest.Mock).mockImplementation(() => mockFormHandler);
    loadContext(passkey2faContexts.error);
  });

  describe('initialization', () => {
    it('is identified by the mfa-passkey-error screen id', () => {
      expect(MfaPasskeyError.screenIdentifier).toBe(ScreenIds.MFA_PASSKEY_ERROR);
      expect(ScreenIds.MFA_PASSKEY_ERROR).toBe('mfa-passkey-error');
    });

    it('belongs to the mfa-passkey prompt and exposes the factors the user enrolled', () => {
      const sdk = new MfaPasskeyError();

      expect(sdk.prompt.name).toBe('mfa-passkey');
      expect(sdk.screen.name).toBe('mfa-passkey-error');
      expect(sdk.user.enrolledFactors).toEqual(['passkey', 'otp']);
      loadContext(passkey2faContexts.errorSingleFactor);
      expect(new MfaPasskeyError().user.enrolledFactors).toEqual(['passkey']);
    });

    it('throws when the context belongs to another screen', () => {
      loadContext(passkey2faContexts.challenge);

      expect(() => new MfaPasskeyError()).toThrow(
        'Imported Screen: mfa-passkey-error, Current Screen: mfa-passkey-challenge'
      );
    });
  });

  describe('tryAgain', () => {
    it('submits tryagain to the error endpoint, not to the challenge endpoint', async () => {
      await new MfaPasskeyError().tryAgain();

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.MFA_PASSKEY_ERROR, 'tryAgain'],
        route: ERROR_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({ action: FormActions.TRY_AGAIN });
      expect(FormActions.TRY_AGAIN).toBe('tryagain');
    });

    it('forwards custom options but never lets them replace the action', async () => {
      await new MfaPasskeyError().tryAgain({ custom: 'value', action: 'pick-authenticator' });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({ custom: 'value', action: FormActions.TRY_AGAIN });
    });

    it('propagates a failure of the form submission', async () => {
      mockFormHandler.submitData.mockRejectedValue(new Error('submit failed'));

      await expect(new MfaPasskeyError().tryAgain()).rejects.toThrow('submit failed');
    });
  });

  describe('tryAnotherMethod', () => {
    it('submits pick-authenticator to the error endpoint', async () => {
      await new MfaPasskeyError().tryAnotherMethod();

      expect(FormHandler).toHaveBeenCalledWith({
        state: STATE,
        telemetry: [ScreenIds.MFA_PASSKEY_ERROR, 'tryAnotherMethod'],
        route: ERROR_ROUTE,
      });
      expect(mockFormHandler.submitData).toHaveBeenCalledWith({ action: FormActions.PICK_AUTHENTICATOR });
    });

    it('forwards custom options but never lets them replace the action', async () => {
      await new MfaPasskeyError().tryAnotherMethod({ custom: 'value', action: 'tryagain' });

      expect(mockFormHandler.submitData).toHaveBeenCalledWith({
        custom: 'value',
        action: FormActions.PICK_AUTHENTICATOR,
      });
    });
  });
});
