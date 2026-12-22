import { renderHook } from '@testing-library/react';
import ResetPasswordMfaPasskeyChallenge from '@auth0/auth0-acul-js/reset-password-mfa-passkey-challenge';
import * as ResetPasswordMfaPasskeyChallengeScreen from '../../src/screens/reset-password-mfa-passkey-challenge';
import { errorManager } from '../../src/hooks';
import { categorizeScreenExports } from './test-helpers';

// Mock the base @auth0/auth0-acul-js module
jest.mock('@auth0/auth0-acul-js', () => ({
  ConfigurationError: class ConfigurationError extends Error {},
  ValidationError: class ValidationError extends Error {},
  Auth0Error: class Auth0Error extends Error {},
  NetworkError: class NetworkError extends Error {},
  __esModule: true,
}), { virtual: true });

// Mock the core SDK class with the action methods of the screen
jest.mock('@auth0/auth0-acul-js/reset-password-mfa-passkey-challenge', () => {
  return jest.fn().mockImplementation(() => ({
    continueWithPasskey: jest.fn(() => Promise.resolve()),
    reportBrowserError: jest.fn(() => Promise.resolve()),
    tryAnotherMethod: jest.fn(() => Promise.resolve()),
  }));
}, { virtual: true });

// Mock the instance store
jest.mock('../../src/state/instance-store', () => ({
  registerScreen: jest.fn((Screen) => new Screen()),
}));

// Mock error manager and hooks
jest.mock('../../src/hooks', () => ({
  errorManager: {
    withError: jest.fn((promise) => promise),
  },
  ContextHooks: jest.fn().mockImplementation(() => ({
    useUser: jest.fn(),
    useTenant: jest.fn(),
    useBranding: jest.fn(),
    useClient: jest.fn(),
    useOrganization: jest.fn(),
    usePrompt: jest.fn(),
    useScreen: jest.fn(),
    useTransaction: jest.fn(),
    useUntrustedData: jest.fn(),
    useExperiment: jest.fn(),
  })),
  useCurrentScreen: jest.fn(),
  useErrors: jest.fn(),
  useAuth0Themes: jest.fn(),
}));

describe('ResetPasswordMfaPasskeyChallenge Screen', () => {
  // The mocked core class is constructed once, when the screen module registers itself on import
  const instance = (ResetPasswordMfaPasskeyChallenge as any).mock.results[0].value;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Categorize exports once for all tests
  const exports = categorizeScreenExports(ResetPasswordMfaPasskeyChallengeScreen);

  describe('exports', () => {
    it('should export all context hooks', () => {
      expect(ResetPasswordMfaPasskeyChallengeScreen.useUser).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useTenant).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useBranding).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useClient).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useOrganization).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.usePrompt).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useScreen).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useTransaction).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useUntrustedData).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useExperiment).toBeDefined();
    });

    it('should export common hooks', () => {
      expect(ResetPasswordMfaPasskeyChallengeScreen.useCurrentScreen).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useErrors).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useAuth0Themes).toBeDefined();
    });

    it('should export the passkey challenge actions and the main instance hook', () => {
      expect(ResetPasswordMfaPasskeyChallengeScreen.continueWithPasskey).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.reportBrowserError).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.tryAnotherMethod).toBeDefined();
      expect(ResetPasswordMfaPasskeyChallengeScreen.useResetPasswordMfaPasskeyChallenge).toBeDefined();
    });
  });

  describe('instance hook', () => {
    it('should categorize useResetPasswordMfaPasskeyChallenge as the only instance hook', () => {
      expect(exports.instanceHooks).toEqual(['useResetPasswordMfaPasskeyChallenge']);
    });

    it('should provide instance hook that returns screen instance', () => {
      const { result } = renderHook(() => ResetPasswordMfaPasskeyChallengeScreen.useResetPasswordMfaPasskeyChallenge());
      expect(result.current).toBe(instance);
    });

    it('should return stable reference across renders for instance hooks', () => {
      const { result, rerender } = renderHook(() => ResetPasswordMfaPasskeyChallengeScreen.useResetPasswordMfaPasskeyChallenge());
      const firstResult = result.current;
      rerender();
      expect(result.current).toBe(firstResult);
    });
  });

  describe('submit functions', () => {
    it('should categorize continueWithPasskey, reportBrowserError and tryAnotherMethod as the submit functions', () => {
      expect([...exports.submitFunctions].sort()).toEqual([
        'continueWithPasskey',
        'reportBrowserError',
        'tryAnotherMethod',
      ]);
    });

    it('should export submit functions if available', () => {
      exports.submitFunctions.forEach(funcName => {
        expect(typeof (ResetPasswordMfaPasskeyChallengeScreen as any)[funcName]).toBe('function');
      });
    });
  });

  describe('continueWithPasskey', () => {
    it('should forward the options to instance.continueWithPasskey through the error handler', async () => {
      const options = { rememberDevice: true };

      await ResetPasswordMfaPasskeyChallengeScreen.continueWithPasskey(options);

      expect(instance.continueWithPasskey).toHaveBeenCalledTimes(1);
      expect(instance.continueWithPasskey).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.continueWithPasskey without options when none are given', async () => {
      await ResetPasswordMfaPasskeyChallengeScreen.continueWithPasskey();

      expect(instance.continueWithPasskey).toHaveBeenCalledTimes(1);
      expect(instance.continueWithPasskey).toHaveBeenCalledWith(undefined);
    });

    it('should reject with the error of the core method, so the caller can report a browser failure', async () => {
      const error = new DOMException('The operation either timed out or was not allowed.', 'NotAllowedError');
      instance.continueWithPasskey.mockRejectedValueOnce(error);

      await expect(ResetPasswordMfaPasskeyChallengeScreen.continueWithPasskey()).rejects.toBe(error);
    });
  });

  describe('reportBrowserError', () => {
    it('should forward the error details to instance.reportBrowserError through the error handler', async () => {
      const options = {
        error: { name: 'NotAllowedError', message: 'The operation either timed out or was not allowed.' },
      };

      await ResetPasswordMfaPasskeyChallengeScreen.reportBrowserError(options);

      expect(instance.reportBrowserError).toHaveBeenCalledTimes(1);
      expect(instance.reportBrowserError).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });
  });

  describe('tryAnotherMethod', () => {
    it('should forward the options to instance.tryAnotherMethod through the error handler', async () => {
      const options = { custom: 'value' };

      await ResetPasswordMfaPasskeyChallengeScreen.tryAnotherMethod(options);

      expect(instance.tryAnotherMethod).toHaveBeenCalledTimes(1);
      expect(instance.tryAnotherMethod).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.tryAnotherMethod without options when none are given', async () => {
      await ResetPasswordMfaPasskeyChallengeScreen.tryAnotherMethod();

      expect(instance.tryAnotherMethod).toHaveBeenCalledTimes(1);
      expect(instance.tryAnotherMethod).toHaveBeenCalledWith(undefined);
    });
  });

  describe('utility hooks', () => {
    it('should not export utility hooks', () => {
      expect(exports.utilityHooks).toEqual([]);
    });
  });
});
