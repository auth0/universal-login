import { ScreenOverride } from '../../../../src/screens/reset-password-mfa-passkey-challenge/screen-override';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

import type { ScreenContext } from '../../../../interfaces/models/screen';

const screenOf = (context: { screen: object }): ScreenContext => context.screen as ScreenContext;

/**
 * @group unit
 * @group screens
 */
describe('reset-password-mfa-passkey-challenge ScreenOverride', () => {
  it('returns the public key of the server context', () => {
    const screen = screenOf(passkey2faContexts.resetPasswordChallenge);

    expect(ScreenOverride.getPublicKeyChallenge(screen)).toEqual(
      passkey2faContexts.resetPasswordChallenge.screen.data.passkey.public_key
    );
  });

  it('returns a null public key when there is no passkey data', () => {
    expect(ScreenOverride.getPublicKeyChallenge({ name: 'reset-password-mfa-passkey-challenge', data: {} })).toBeNull();
  });

  it('maps show_remember_device without needing screen.data.webauthnType', () => {
    expect(ScreenOverride.getScreenData(screenOf(passkey2faContexts.resetPasswordChallenge))).toEqual({
      showRememberDevice: true,
    });
  });

  it('defaults showRememberDevice to false when the server does not send it', () => {
    const screen: ScreenContext = {
      name: 'reset-password-mfa-passkey-challenge',
      data: { passkey: { public_key: { challenge: 'c' } } },
    };

    expect(ScreenOverride.getScreenData(screen)).toEqual({ showRememberDevice: false });
  });

  it('returns null data when the context has no screen data', () => {
    expect(ScreenOverride.getScreenData({ name: 'reset-password-mfa-passkey-challenge' })).toBeNull();
  });

  it('builds both accessors in the constructor', () => {
    const override = new ScreenOverride(screenOf(passkey2faContexts.resetPasswordChallenge));

    expect(override.name).toBe('reset-password-mfa-passkey-challenge');
    expect(override.publicKey?.allowCredentials).toHaveLength(2);
    expect(override.data).toEqual({ showRememberDevice: true });
  });
});
