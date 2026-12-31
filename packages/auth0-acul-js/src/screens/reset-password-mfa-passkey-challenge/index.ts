import { ScreenIds, FormActions, Errors } from '../../constants';
import { BaseContext } from '../../models/base-context';
import { FormHandler } from '../../utils/form-handler';
import { getPasskeyCredentials } from '../../utils/passkeys';

import { ScreenOverride } from './screen-override';

import type { CustomOptions, WebAuthnErrorDetails } from '../../../interfaces/common';
import type { ScreenContext } from '../../../interfaces/models/screen';
import type {
  ResetPasswordMfaPasskeyChallengeMembers,
  ScreenMembersOnResetPasswordMfaPasskeyChallenge as ScreenOptions,
  ContinueWithPasskeyOptions,
  ReportBrowserErrorOptions,
  TryAnotherMethodOptions,
} from '../../../interfaces/screens/reset-password-mfa-passkey-challenge';
import type { FormOptions as SDKFormOptions } from '../../../interfaces/utils/form-handler';

/** The endpoint that renders this screen and handles its submissions (shared with 'mfa-passkey-challenge'). */
const CHALLENGE_ROUTE = '/u/mfa-passkey-challenge';

/**
 * @class ResetPasswordMfaPasskeyChallenge
 * @extends BaseContext
 * implements ResetPasswordMfaPasskeyChallengeMembers
 * description Manages interactions for the 'reset-password-mfa-passkey-challenge' screen, where the user proves
 * possession of a passkey as a second factor during a password reset.
 *
 * It provides methods to:
 * - Get a passkey assertion from the browser and submit it (`continueWithPasskey`).
 * - Report a browser-side WebAuthn failure, so Auth0 shows its error screen (`reportBrowserError`).
 * - Let the user pick a different MFA method (`tryAnotherMethod`).
 *
 * The WebAuthn request options are available in `screen.publicKey`. The SDK expects `window.universal_login_context`
 * to be populated for this screen.
 */
export default class ResetPasswordMfaPasskeyChallenge
  extends BaseContext
  implements ResetPasswordMfaPasskeyChallengeMembers {
  /**
   * static
   * @property {string} screenIdentifier - The unique identifier for the 'reset-password-mfa-passkey-challenge' screen.
   */
  static screenIdentifier: string = ScreenIds.RESET_PASSWORD_MFA_PASSKEY_CHALLENGE;

  /**
   * @property {ScreenOptions} screen - Holds the screen data and properties, processed by `ScreenOverride`.
   * This includes `publicKey` (the WebAuthn request options) and `data.showRememberDevice`.
   * @public
   */
  public screen: ScreenOptions;

  /**
   * Initializes a new instance of the `ResetPasswordMfaPasskeyChallenge` class.
   * @throws {Error} If the Universal Login Context is not available, or if its screen name does not match
   * `ResetPasswordMfaPasskeyChallenge.screenIdentifier`.
   */
  constructor() {
    super();
    const screenContext = this.getContext('screen') as ScreenContext;
    this.screen = new ScreenOverride(screenContext);
  }

  /**
   * Asks the browser for a passkey assertion with `navigator.credentials.get()`, using `screen.publicKey`, and
   * submits the result with `action: "default"`.
   *
   * Call it from a user gesture such as a button click, like the standard Universal Login page does.
   * If the browser API fails, the returned promise rejects and nothing is submitted: catch the error and call
   * `reportBrowserError`.
   *
   * @param {ContinueWithPasskeyOptions} [options] - Optional parameters, such as `rememberDevice`
   * (only sent when `screen.data.showRememberDevice` is `true`) and custom options.
   * @returns {Promise<void>} A promise that resolves once the assertion is submitted.
   * @throws {Error} If `screen.publicKey` is missing, or if the WebAuthn API fails.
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
  async continueWithPasskey(options?: ContinueWithPasskeyOptions): Promise<void> {
    const publicKeyOpts = this.screen.publicKey;
    if (!publicKeyOpts) {
      throw new Error(Errors.PASSKEY_PUBLIC_KEY_UNAVAILABLE);
    }

    // Calls navigator.credentials.get(). It throws if the API fails or returns nothing.
    const credential = await getPasskeyCredentials(publicKeyOpts);

    const formOptions: SDKFormOptions = {
      state: this.transaction.state,
      telemetry: [ResetPasswordMfaPasskeyChallenge.screenIdentifier, 'continueWithPasskey'],
      route: CHALLENGE_ROUTE,
    };

    const { rememberDevice, ...customSubmissionOptions } = options || {};

    const payloadToSubmit: CustomOptions = {
      ...customSubmissionOptions,
      action: FormActions.DEFAULT,
      response: JSON.stringify(credential),
    };

    if (this.screen.data?.showRememberDevice && rememberDevice) {
      payloadToSubmit.rememberBrowser = 'true';
    }

    await new FormHandler(formOptions).submitData(payloadToSubmit);
  }

  /**
   * Reports a browser-side WebAuthn error (user cancellation, timeout, ...) with
   * `action: "showError::{errorDetails}"` and an empty `response`. Auth0 then renders the passkey error screen.
   *
   * @param {ReportBrowserErrorOptions} options - Contains the `error` with the `name` and `message` of the WebAuthn error.
   * @returns {Promise<void>} A promise that resolves once the report is submitted.
   * @throws {Error} If `options.error` has no string `name` and `message`.
   *
   * @example
   * ```typescript
   * await sdk.reportBrowserError({ error: { name: 'NotAllowedError', message: 'The user cancelled the prompt.' } });
   * ```
   */
  async reportBrowserError(options: ReportBrowserErrorOptions): Promise<void> {
    // Like the other WebAuthn challenge screens, any extra top-level option is sent along with the report.
    const { error, ...customPayload }: Partial<ReportBrowserErrorOptions> =
      options || {};
    if (!error || typeof error.name !== 'string' || typeof error.message !== 'string') {
      throw new Error('The `error` property in options, with `name` and `message` strings, is required.');
    }

    const formOptions: SDKFormOptions = {
      state: this.transaction.state,
      telemetry: [ResetPasswordMfaPasskeyChallenge.screenIdentifier, 'reportBrowserError'],
      route: CHALLENGE_ROUTE,
    };

    // `name` and `message` of a DOMException live on its prototype, so they are set explicitly:
    // JSON.stringify(domException) alone would be "{}".
    const errorDetails: WebAuthnErrorDetails = { ...error, name: error.name, message: error.message };

    await new FormHandler(formOptions).submitData<CustomOptions>({
      ...customPayload,
      action: `${FormActions.SHOW_ERROR_ACTION_PREFIX}${JSON.stringify(errorDetails)}`,
      response: '',
    });
  }

  /**
   * Lets the user opt out of the passkey challenge and pick a different MFA method, by submitting
   * `action: "pick-authenticator"`.
   *
   * @param {TryAnotherMethodOptions} [options] - Optional custom parameters for the request.
   * @returns {Promise<void>} A promise that resolves once the action is submitted.
   *
   * @example
   * ```typescript
   * await sdk.tryAnotherMethod();
   * ```
   */
  async tryAnotherMethod(options?: TryAnotherMethodOptions): Promise<void> {
    const formOptions: SDKFormOptions = {
      state: this.transaction.state,
      telemetry: [ResetPasswordMfaPasskeyChallenge.screenIdentifier, 'tryAnotherMethod'],
      route: CHALLENGE_ROUTE,
    };

    await new FormHandler(formOptions).submitData<CustomOptions>({
      ...(options || {}),
      action: FormActions.PICK_AUTHENTICATOR,
    });
  }
}

// Export the primary class and its member and option interfaces.
export {
  ResetPasswordMfaPasskeyChallengeMembers,
  ScreenOptions as ScreenMembersOnResetPasswordMfaPasskeyChallenge,
  ContinueWithPasskeyOptions,
  ReportBrowserErrorOptions,
  TryAnotherMethodOptions,
  WebAuthnErrorDetails,
};

// Re-export common interfaces and base properties for convenience.
export * from '../../../interfaces/export/common';
export * from '../../../interfaces/export/base-properties';
