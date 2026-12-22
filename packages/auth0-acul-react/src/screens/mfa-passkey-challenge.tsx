import MfaPasskeyChallenge from '@auth0/auth0-acul-js/mfa-passkey-challenge';
import { useMemo } from 'react';

import { ContextHooks } from '../hooks';
import { errorManager } from '../hooks';
import { registerScreen } from '../state/instance-store';

import type {
  MfaPasskeyChallengeMembers,
  ContinueWithPasskeyOptions,
  ReportBrowserErrorOptions,
  TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/mfa-passkey-challenge';

// Register the singleton instance of MfaPasskeyChallenge
const instance = registerScreen<MfaPasskeyChallengeMembers>(MfaPasskeyChallenge)!;

// Error wrapper
const { withError } = errorManager;

// Context hooks
const factory = new ContextHooks<MfaPasskeyChallengeMembers>(instance);
export const {
  useUser,
  useTenant,
  useBranding,
  useClient,
  useOrganization,
  usePrompt,
  useScreen,
  useTransaction,
  useUntrustedData,
  useExperiment,
} = factory;

// Submit functions
export const continueWithPasskey = (options?: ContinueWithPasskeyOptions) =>
  withError(instance.continueWithPasskey(options));
export const reportBrowserError = (options: ReportBrowserErrorOptions) =>
  withError(instance.reportBrowserError(options));
export const tryAnotherMethod = (options?: TryAnotherMethodOptions) =>
  withError(instance.tryAnotherMethod(options));

// Common hooks
export { useCurrentScreen, useErrors, useAuth0Themes, useChangeLanguage } from '../hooks';

// Main instance hook. Returns singleton instance of MfaPasskeyChallenge
export const useMfaPasskeyChallenge = (): MfaPasskeyChallengeMembers => useMemo(() => instance, []);
