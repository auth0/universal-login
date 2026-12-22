import type { CustomOptions, WebAuthnErrorDetails } from '../common';
import type { BaseMembers } from '../models/base-context';
import type { ScreenMembers, PasskeyRead } from '../models/screen';

/**
 * @interface ScreenMembersOnMfaPasskeyChallenge
 * @extends ScreenMembers
 * description Describes the specific properties available on the `screen` object for the
 * 'mfa-passkey-challenge' screen, where the user proves possession of a passkey as a second factor.
 */
export interface ScreenMembersOnMfaPasskeyChallenge extends ScreenMembers {
  /**
   * The WebAuthn request options needed for `navigator.credentials.get()`. Convenience accessor for
   * `screen.data.passkey.public_key`. It is `null` when the context carries no passkey data.
   *
   * - `challenge`: a new challenge is generated every time the screen is rendered.
   * - `allowCredentials`: the passkeys enrolled by the user. `transports` is optional because a passkey
   *   can be enrolled without transports.
   * - `rpId`: only present when the tenant uses a custom-domain relying party ID.
   * @type {PasskeyRead['public_key'] | null}
   */
  publicKey: PasskeyRead['public_key'] | null;

  /**
   * Screen-specific data for the mfa-passkey-challenge screen.
   */
  data: {
    /**
     * Indicates whether the "Remember this device" checkbox should be displayed.
     * @type {boolean}
     */
    showRememberDevice: boolean;
  } | null;
}

/**
 * @interface ContinueWithPasskeyOptions
 * @extends CustomOptions
 * description Defines the options for the `continueWithPasskey` method.
 *
 * @property {boolean} [rememberDevice] - Optional. If `true` and `screen.data.showRememberDevice` is also `true`,
 * the browser is remembered for future MFA challenges. Corresponds to the `rememberBrowser` form field.
 */
export interface ContinueWithPasskeyOptions extends CustomOptions {
  rememberDevice?: boolean;
}

/**
 * @interface ReportBrowserErrorOptions
 * description Defines the options for the `reportBrowserError` method.
 *
 * @property {WebAuthnErrorDetails} error - The error raised by the WebAuthn API. It must include `name` and `message`.
 */
export interface ReportBrowserErrorOptions {
  /**
   * The error raised by `navigator.credentials.get()`, typically a `DOMException`.
   * @type {WebAuthnErrorDetails}
   * @example { name: "NotAllowedError", message: "The operation either timed out or was not allowed." }
   */
  error: WebAuthnErrorDetails;
}

/**
 * @interface TryAnotherMethodOptions
 * @extends CustomOptions
 * description Defines the options for the `tryAnotherMethod` method.
 * Currently it only supports `CustomOptions`, for extensibility.
 */
export interface TryAnotherMethodOptions extends CustomOptions { }

/**
 * @interface MfaPasskeyChallengeMembers
 * @extends BaseMembers
 * description Defines all accessible members (properties and methods) for the MFA Passkey Challenge screen.
 * This screen challenges the user with a passkey they enrolled, as a second factor. The server renders it
 * after `mfa-detect-browser-capabilities` reports that the browser supports WebAuthn, or when the user picks
 * `passkey` on `mfa-login-options`. When the browser does not support WebAuthn the server renders
 * `mfa-passkey-not-available-error` instead.
 */
export interface MfaPasskeyChallengeMembers extends BaseMembers {
  /**
   * Screen-specific properties and data, including the WebAuthn challenge options.
   * @type {ScreenMembersOnMfaPasskeyChallenge}
   */
  screen: ScreenMembersOnMfaPasskeyChallenge;

  /**
   * Asks the browser for a passkey assertion with `navigator.credentials.get()`, using `screen.publicKey`, and
   * submits the result to Auth0 with `action: "default"`.
   *
   * Call it from a user gesture such as a button click, like the standard Universal Login page does: some browsers
   * require a user gesture for passkey prompts.
   *
   * If the browser API fails (for example the user cancels, or the prompt times out) the returned promise rejects
   * and nothing is submitted. Catch the error and call `reportBrowserError` so Auth0 can show its error screen.
   *
   * @param {ContinueWithPasskeyOptions} [options] - Optional parameters, such as `rememberDevice`
   * (only sent when `screen.data.showRememberDevice` is `true`) and custom options.
   * @returns {Promise<void>} A promise that resolves once the assertion is submitted. A successful verification
   * results in a redirect, so no data is returned.
   * @throws {Error} If `screen.publicKey` is missing, or if the WebAuthn API fails.
   *
   * @example
   * ```typescript
   * // Assuming 'sdk' is an instance of MfaPasskeyChallenge, and this runs in a click handler
   * try {
   *   await sdk.continueWithPasskey({ rememberDevice: true });
   * } catch (error) {
   *   if (error instanceof DOMException) {
   *     await sdk.reportBrowserError({ error: { name: error.name, message: error.message } });
   *   }
   * }
   * ```
   */
  continueWithPasskey(options?: ContinueWithPasskeyOptions): Promise<void>;

  /**
   * Reports a browser-side WebAuthn error (user cancellation, timeout, ...) to Auth0. Auth0 then shows its
   * passkey error screen (`mfa-passkey-error`), from where the user can try again or pick another method.
   * It submits `action: "showError::{errorDetails}"` with an empty `response`.
   *
   * @param {ReportBrowserErrorOptions} options - Contains the `error` with the `name` and `message` of the WebAuthn error.
   * @returns {Promise<void>} A promise that resolves once the report is submitted.
   * @throws {Error} If `options.error` has no string `name` and `message`.
   *
   * @example
   * ```typescript
   * try {
   *   await sdk.continueWithPasskey();
   * } catch (error) {
   *   if (error instanceof DOMException) {
   *     await sdk.reportBrowserError({ error: { name: error.name, message: error.message } });
   *   }
   * }
   * ```
   */
  reportBrowserError(options: ReportBrowserErrorOptions): Promise<void>;

  /**
   * Lets the user opt out of the passkey challenge and pick a different MFA method, by submitting
   * `action: "pick-authenticator"`. Auth0 then renders the MFA factor selection screen (`mfa-login-options`).
   * Auth0's standard page only offers this when the user has more than one enrolled factor type, which you can
   * check with `sdk.user.enrolledFactors`.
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
