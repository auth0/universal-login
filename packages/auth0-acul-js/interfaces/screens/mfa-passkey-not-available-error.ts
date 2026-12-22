import type { CustomOptions } from '../common';
import type { BaseMembers } from '../models/base-context';

/**
 * @interface TryAnotherMethodOptions
 * @extends CustomOptions
 * description Defines the options for the `tryAnotherMethod` method.
 * Currently it only supports `CustomOptions`, for extensibility.
 */
export interface TryAnotherMethodOptions extends CustomOptions { }

/**
 * @interface MfaPasskeyNotAvailableErrorMembers
 * @extends BaseMembers
 * description Defines all accessible members (properties and methods) for the MFA Passkey Not Available Error screen.
 * Auth0 renders it, instead of `mfa-passkey-challenge`, when the browser reported (on
 * `mfa-detect-browser-capabilities`) that it does not support WebAuthn. The screen carries no data of its own.
 */
export interface MfaPasskeyNotAvailableErrorMembers extends BaseMembers {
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
