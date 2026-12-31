import { ScreenIds, FormActions } from '../../constants';
import { BaseContext } from '../../models/base-context';
import { FormHandler } from '../../utils/form-handler';

import type { CustomOptions } from '../../../interfaces/common';
import type {
  MfaPasskeyNotAvailableErrorMembers,
  TryAnotherMethodOptions,
} from '../../../interfaces/screens/mfa-passkey-not-available-error';
import type { FormOptions as SDKFormOptions } from '../../../interfaces/utils/form-handler';

/**
 * The endpoint that renders this screen and handles its submissions: Auth0 renders it from the passkey challenge
 * endpoint, not from a dedicated one.
 */
const CHALLENGE_ROUTE = '/u/mfa-passkey-challenge';

/**
 * @class MfaPasskeyNotAvailableError
 * @extends BaseContext
 * implements MfaPasskeyNotAvailableErrorMembers
 * description Manages interactions for the 'mfa-passkey-not-available-error' screen. Auth0 renders it, instead of
 * 'mfa-passkey-challenge', when the browser reported (on 'mfa-detect-browser-capabilities') that it does not support
 * WebAuthn. The only way forward is to pick another MFA method (`tryAnotherMethod`).
 */
export default class MfaPasskeyNotAvailableError extends BaseContext implements MfaPasskeyNotAvailableErrorMembers {
  /**
   * static
   * @property {string} screenIdentifier - The unique identifier for the 'mfa-passkey-not-available-error' screen.
   */
  static screenIdentifier: string = ScreenIds.MFA_PASSKEY_NOT_AVAILABLE_ERROR;

  /**
   * Initializes a new instance of the `MfaPasskeyNotAvailableError` class.
   * It retrieves the necessary context (screen, transaction, etc.) from the global `universal_login_context`.
   * @throws {Error} If the Universal Login Context is not available, or if its screen name does not match
   * `MfaPasskeyNotAvailableError.screenIdentifier`.
   */
  constructor() {
    super();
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
      telemetry: [MfaPasskeyNotAvailableError.screenIdentifier, 'tryAnotherMethod'],
      route: CHALLENGE_ROUTE,
    };

    await new FormHandler(formOptions).submitData<CustomOptions>({
      ...(options || {}),
      action: FormActions.PICK_AUTHENTICATOR,
    });
  }
}

// Export members and options for external use.
export { MfaPasskeyNotAvailableErrorMembers, TryAnotherMethodOptions };

// Re-export common interfaces and base properties for convenience.
export * from '../../../interfaces/export/common';
export * from '../../../interfaces/export/base-properties';
