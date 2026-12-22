import type { CustomOptions } from '../common';
import type { BaseMembers } from '../models/base-context';

/**
 * @interface TryAgainOptions
 * @extends CustomOptions
 * description Defines the options for the `tryAgain` method.
 * Currently it only supports `CustomOptions`, for extensibility.
 */
export interface TryAgainOptions extends CustomOptions { }

/**
 * @interface TryAnotherMethodOptions
 * @extends CustomOptions
 * description Defines the options for the `tryAnotherMethod` method.
 * Currently it only supports `CustomOptions`, for extensibility.
 */
export interface TryAnotherMethodOptions extends CustomOptions { }

/**
 * @interface MfaPasskeyErrorMembers
 * @extends BaseMembers
 * description Defines all accessible members (properties and methods) for the MFA Passkey Error screen.
 * Auth0 shows it when the passkey challenge did not succeed: the browser failed or the user cancelled
 * (reported with `reportBrowserError`), or Auth0 could not verify the passkey. The screen never says why, so
 * `screen.data` carries no error type.
 */
export interface MfaPasskeyErrorMembers extends BaseMembers {
  /**
   * Starts a new passkey challenge, by submitting `action: "tryagain"`. Auth0 generates a new challenge and
   * renders `mfa-passkey-challenge` again.
   *
   * @param {TryAgainOptions} [options] - Optional custom parameters for the request.
   * @returns {Promise<void>} A promise that resolves once the action is submitted.
   *
   * @example
   * ```typescript
   * await sdk.tryAgain();
   * ```
   */
  tryAgain(options?: TryAgainOptions): Promise<void>;

  /**
   * Lets the user pick a different MFA method, by submitting `action: "pick-authenticator"`. Auth0 then renders the
   * MFA factor selection screen (`mfa-login-options`). Auth0's standard page only offers this when the user has more
   * than one enrolled factor type, which you can check with `sdk.user.enrolledFactors`.
   *
   * @param {TryAnotherMethodOptions} [options] - Optional custom parameters for the request.
   * @returns {Promise<void>} A promise that resolves once the action is submitted.
   *
   * @example
   * ```typescript
   * await sdk.tryAnotherMethod();
   * ```
   */
  tryAnotherMethod(options?: TryAnotherMethodOptions): Promise<void>;
}
