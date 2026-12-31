import { Screen } from '../../models/screen';
import { getPublicKey, getShowRememberDevice } from '../../shared/screen';

import type { ScreenContext } from '../../../interfaces/models/screen';
import type { ScreenMembersOnResetPasswordMfaPasskeyChallenge as OverrideOptions } from '../../../interfaces/screens/reset-password-mfa-passkey-challenge';

/**
 * @class ScreenOverride
 * @extends Screen
 * @implements OverrideOptions
 * @description Screen-specific override for the 'reset-password-mfa-passkey-challenge' screen. It provides typed
 * accessors for:
 * - `publicKey`: the WebAuthn request options from `screen.data.passkey.public_key`.
 * - `data.showRememberDevice`: whether the "Remember this device" option should be displayed.
 *
 * Unlike the WebAuthn challenge screens, the passkey screens do not send `screen.data.webauthnType`,
 * so `data` must not depend on it.
 */
export class ScreenOverride extends Screen implements OverrideOptions {
  /**
   * The WebAuthn request options (challenge, optional `rpId`, `allowCredentials`) required for
   * `navigator.credentials.get()`. `null` when the context carries no passkey data.
   * @type {PasskeyRead['public_key'] | null}
   */
  publicKey: OverrideOptions['publicKey'];

  /**
   * Screen-specific data. `null` when the context carries no screen data.
   * @type {object | null}
   */
  data: OverrideOptions['data'];

  /**
   * Creates an instance of `ScreenOverride` for the 'reset-password-mfa-passkey-challenge' screen.
   *
   * @param {ScreenContext} screenContext - The screen context from the Universal Login context.
   */
  constructor(screenContext: ScreenContext) {
    super(screenContext);
    this.publicKey = ScreenOverride.getPublicKeyChallenge(screenContext);
    this.data = ScreenOverride.getScreenData(screenContext);
  }

  /**
   * Extracts the `public_key` from the screen context's `data.passkey` object.
   *
   * @param {ScreenContext} screenContext - The screen context containing the raw data.
   * @returns {PasskeyRead['public_key'] | null} The `public_key`, or `null` when it is not available.
   */
  static getPublicKeyChallenge = (screenContext: ScreenContext): OverrideOptions['publicKey'] => {
    return getPublicKey(screenContext);
  };

  /**
   * Extracts the screen data from the context.
   *
   * @param {ScreenContext} screenContext - The screen context containing the raw data.
   * @returns {OverrideOptions['data']} The screen data, or `null` when the context has none.
   */
  static getScreenData = (screenContext: ScreenContext): OverrideOptions['data'] => {
    if (!screenContext.data) {
      return null;
    }

    return {
      showRememberDevice: getShowRememberDevice(screenContext),
    };
  };
}
