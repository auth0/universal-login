import { ScreenOverride } from '../../../../src/screens/mfa-passkey-challenge/screen-override';
import { passkey2faContexts } from '../../../data/passkey-2fa-contexts';

import type { ScreenContext } from '../../../../interfaces/models/screen';

const screenOf = (context: { screen: object }): ScreenContext => context.screen as ScreenContext;

/**
 * @group unit
 * @group screens
 */
describe('mfa-passkey-challenge ScreenOverride', () => {
  describe('getPublicKeyChallenge', () => {
    it('returns the public key of the server context', () => {
      const screen = screenOf(passkey2faContexts.challenge);

      expect(ScreenOverride.getPublicKeyChallenge(screen)).toEqual(passkey2faContexts.challenge.screen.data.passkey.public_key);
    });

    it('returns null when there is no passkey data', () => {
      expect(ScreenOverride.getPublicKeyChallenge({ name: 'mfa-passkey-challenge', data: {} })).toBeNull();
      expect(ScreenOverride.getPublicKeyChallenge({ name: 'mfa-passkey-challenge' })).toBeNull();
    });
  });

  describe('getScreenData', () => {
    it('maps show_remember_device', () => {
      expect(ScreenOverride.getScreenData(screenOf(passkey2faContexts.challenge))).toEqual({ showRememberDevice: true });
      expect(ScreenOverride.getScreenData(screenOf(passkey2faContexts.challengeWithRpId))).toEqual({ showRememberDevice: false });
    });

    it('does not depend on webauthnType, which the passkey screens never send', () => {
      const screen: ScreenContext = {
        name: 'mfa-passkey-challenge',
        data: { passkey: { public_key: { challenge: 'AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA' } }, show_remember_device: true },
      };

      expect(ScreenOverride.getScreenData(screen)).toEqual({ showRememberDevice: true });
    });

    it('defaults showRememberDevice to false when the server does not send it', () => {
      const screen: ScreenContext = { name: 'mfa-passkey-challenge', data: { passkey: { public_key: { challenge: 'c' } } } };

      expect(ScreenOverride.getScreenData(screen)).toEqual({ showRememberDevice: false });
    });

    it('returns null when the context has no screen data', () => {
      expect(ScreenOverride.getScreenData({ name: 'mfa-passkey-challenge' })).toBeNull();
    });
  });

  it('builds both accessors in the constructor and keeps the base screen members', () => {
    const override = new ScreenOverride(screenOf(passkey2faContexts.challenge));

    expect(override.name).toBe('mfa-passkey-challenge');
    expect(override.publicKey?.challenge).toBe('AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA');
    expect(override.data).toEqual({ showRememberDevice: true });
  });
});
