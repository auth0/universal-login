import { MfaLoginFactorEnum, ScreenIds } from '../../../../src/constants';
import { BaseContext } from '../../../../src/models/base-context';
import MfaLoginOptions from '../../../../src/screens/mfa-login-options';
import { FormHandler } from '../../../../src/utils/form-handler';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

import type { LoginEnrollOptions } from '../../../../interfaces/screens/mfa-login-options';

jest.mock('../../../../src/utils/form-handler');

/**
 * Passkey as a second factor: Auth0 lists `passkey` among the user's enrolled factors on this screen and accepts
 * `action: "passkey"` (plain, without the `::index` suffix its standard page adds) when the tenant has the factor on.
 *
 * @group unit
 * @group screens
 */
describe('MfaLoginOptions with the passkey factor', () => {
  let mockFormHandler: { submitData: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormHandler = { submitData: jest.fn().mockResolvedValue(undefined) };
    (FormHandler as jest.Mock).mockImplementation(() => mockFormHandler);
    (BaseContext as unknown as { context: unknown }).context = null; // BaseContext caches the first context it reads
    Object.defineProperty(window, 'universal_login_context', {
      value: passkey2faContexts.loginOptions,
      writable: true,
      configurable: true,
    });
  });

  it('knows the passkey factor', () => {
    expect(MfaLoginFactorEnum.PASSKEY).toBe('passkey');
  });

  it('reports passkey among the factors the user enrolled, which is where Auth0 sends them', () => {
    const sdk = new MfaLoginOptions();

    expect(sdk.screen.name).toBe(ScreenIds.MFA_LOGIN_OPTIONS);
    expect(sdk.user.enrolledFactors).toEqual(['passkey', 'otp']);
  });

  it('submits passkey as the action', async () => {
    const payload: LoginEnrollOptions = { action: MfaLoginFactorEnum.PASSKEY };

    await new MfaLoginOptions().enroll(payload);

    expect(FormHandler).toHaveBeenCalledWith({
      state: 'STATE_ABC',
      telemetry: [ScreenIds.MFA_LOGIN_OPTIONS, 'enroll'],
    });
    expect(mockFormHandler.submitData).toHaveBeenCalledWith({ action: 'passkey' });
  });
});
