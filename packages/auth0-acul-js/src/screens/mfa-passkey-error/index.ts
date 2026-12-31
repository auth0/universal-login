import { ScreenIds, FormActions } from '../../constants';
import { BaseContext } from '../../models/base-context';
import { FormHandler } from '../../utils/form-handler';

import type { CustomOptions } from '../../../interfaces/common';
import type {
  MfaPasskeyErrorMembers,
  TryAgainOptions,
  TryAnotherMethodOptions,
} from '../../../interfaces/screens/mfa-passkey-error';
import type { FormOptions as SDKFormOptions } from '../../../interfaces/utils/form-handler';

/** The endpoint that renders this screen and handles its submissions. It is not the passkey challenge endpoint. */
const ERROR_ROUTE = '/u/mfa-passkey-error-challenge';

/**
 * @class MfaPasskeyError
 * @extends BaseContext
 * implements MfaPasskeyErrorMembers
 * description Manages interactions for the 'mfa-passkey-error' screen. Auth0 shows it when the passkey challenge
 * did not succeed: the browser failed or the user cancelled (reported with `reportBrowserError`), or Auth0 could not
 * verify the passkey. The screen never says why, so it has no screen-specific data.
 *
 * It provides methods to:
 * - Start a new passkey challenge (`tryAgain`).
 * - Let the user pick a different MFA method (`tryAnotherMethod`).
 */
export default class MfaPasskeyError extends BaseContext implements MfaPasskeyErrorMembers {
  /**
   * static
   * @property {string} screenIdentifier - The unique identifier for the 'mfa-passkey-error' screen.
   */
  static screenIdentifier: string = ScreenIds.MFA_PASSKEY_ERROR;

  /**
   * Initializes a new instance of the `MfaPasskeyError` class.
   * It retrieves the necessary context (screen, transaction, etc.) from the global `universal_login_context`.
   * @throws {Error} If the Universal Login Context is not available, or if its screen name does not match
   * `MfaPasskeyError.screenIdentifier`.
   */
  constructor() {
    super();
  }

  /**
   * Starts a new passkey challenge, by submitting `action: "tryagain"`. Auth0 generates a new challenge and
   * renders `mfa-passkey-challenge` again (`reset-password-mfa-passkey-challenge` during a password reset).
   *
   * @param {TryAgainOptions} [options] - Optional custom parameters for the request.
   * @returns {Promise<void>} A promise that resolves once the action is submitted.
   *
   * @example
   * ```typescript
   * await sdk.tryAgain();
   * ```
   */
  async tryAgain(options?: TryAgainOptions): Promise<void> {
    const formOptions: SDKFormOptions = {
      state: this.transaction.state,
      telemetry: [MfaPasskeyError.screenIdentifier, 'tryAgain'],
      route: ERROR_ROUTE,
    };

    await new FormHandler(formOptions).submitData<CustomOptions>({
      ...(options || {}),
      action: FormActions.TRY_AGAIN,
    });
  }

  /**
   * Lets the user pick a different MFA method, by submitting `action: "pick-authenticator"`. Auth0 then renders the
   * MFA factor selection screen (`mfa-login-options`).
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
      telemetry: [MfaPasskeyError.screenIdentifier, 'tryAnotherMethod'],
      route: ERROR_ROUTE,
    };

    await new FormHandler(formOptions).submitData<CustomOptions>({
      ...(options || {}),
      action: FormActions.PICK_AUTHENTICATOR,
    });
  }
}

// Export members and options for external use.
export { MfaPasskeyErrorMembers, TryAgainOptions, TryAnotherMethodOptions };

// Re-export common interfaces and base properties for convenience.
export * from '../../../interfaces/export/common';
export * from '../../../interfaces/export/base-properties';
