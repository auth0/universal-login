import MfaPasskeyError from '@auth0/auth0-acul-js/mfa-passkey-error';
import { useMemo } from 'react';

import { ContextHooks } from '../hooks';
import { errorManager } from '../hooks';
import { registerScreen } from '../state/instance-store';

import type {
  MfaPasskeyErrorMembers,
  TryAgainOptions,
  TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/mfa-passkey-error';

// Register the singleton instance of MfaPasskeyError
const instance = registerScreen<MfaPasskeyErrorMembers>(MfaPasskeyError)!;

// Error wrapper
const { withError } = errorManager;

// Context hooks
const factory = new ContextHooks<MfaPasskeyErrorMembers>(instance);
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
export const tryAgain = (options?: TryAgainOptions) => withError(instance.tryAgain(options));
export const tryAnotherMethod = (options?: TryAnotherMethodOptions) =>
  withError(instance.tryAnotherMethod(options));

// Common hooks
export { useCurrentScreen, useErrors, useAuth0Themes, useChangeLanguage } from '../hooks';

// Main instance hook. Returns singleton instance of MfaPasskeyError
export const useMfaPasskeyError = (): MfaPasskeyErrorMembers => useMemo(() => instance, []);
