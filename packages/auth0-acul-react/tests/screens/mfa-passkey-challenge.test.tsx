import { renderHook } from '@testing-library/react';
import MfaPasskeyChallenge from '@auth0/auth0-acul-js/mfa-passkey-challenge';
import * as MfaPasskeyChallengeScreen from '../../src/screens/mfa-passkey-challenge';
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
jest.mock('@auth0/auth0-acul-js/mfa-passkey-challenge', () => {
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

describe('MfaPasskeyChallenge Screen', () => {
  // The mocked core class is constructed once, when the screen module registers itself on import
  const instance = (MfaPasskeyChallenge as any).mock.results[0].value;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Categorize exports once for all tests
  const exports = categorizeScreenExports(MfaPasskeyChallengeScreen);

  describe('exports', () => {
    it('should export all context hooks', () => {
      expect(MfaPasskeyChallengeScreen.useUser).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useTenant).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useBranding).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useClient).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useOrganization).toBeDefined();
      expect(MfaPasskeyChallengeScreen.usePrompt).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useScreen).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useTransaction).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useUntrustedData).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useExperiment).toBeDefined();
    });

    it('should export common hooks', () => {
      expect(MfaPasskeyChallengeScreen.useCurrentScreen).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useErrors).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useAuth0Themes).toBeDefined();
    });

    it('should export the passkey challenge actions and the main instance hook', () => {
      expect(MfaPasskeyChallengeScreen.continueWithPasskey).toBeDefined();
      expect(MfaPasskeyChallengeScreen.reportBrowserError).toBeDefined();
      expect(MfaPasskeyChallengeScreen.tryAnotherMethod).toBeDefined();
      expect(MfaPasskeyChallengeScreen.useMfaPasskeyChallenge).toBeDefined();
    });
  });

  describe('instance hook', () => {
    it('should categorize useMfaPasskeyChallenge as the only instance hook', () => {
      expect(exports.instanceHooks).toEqual(['useMfaPasskeyChallenge']);
    });

    it('should provide instance hook that returns screen instance', () => {
      const { result } = renderHook(() => MfaPasskeyChallengeScreen.useMfaPasskeyChallenge());
      expect(result.current).toBe(instance);
    });

    it('should return stable reference across renders for instance hooks', () => {
      const { result, rerender } = renderHook(() => MfaPasskeyChallengeScreen.useMfaPasskeyChallenge());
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
        expect(typeof (MfaPasskeyChallengeScreen as any)[funcName]).toBe('function');
      });
    });
  });

  describe('continueWithPasskey', () => {
    it('should forward the options to instance.continueWithPasskey through the error handler', async () => {
      const options = { rememberDevice: true };

      await MfaPasskeyChallengeScreen.continueWithPasskey(options);

      expect(instance.continueWithPasskey).toHaveBeenCalledTimes(1);
      expect(instance.continueWithPasskey).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.continueWithPasskey without options when none are given', async () => {
      await MfaPasskeyChallengeScreen.continueWithPasskey();

      expect(instance.continueWithPasskey).toHaveBeenCalledTimes(1);
      expect(instance.continueWithPasskey).toHaveBeenCalledWith(undefined);
    });

    it('should reject with the error of the core method, so the caller can report a browser failure', async () => {
      const error = new DOMException('The operation either timed out or was not allowed.', 'NotAllowedError');
      instance.continueWithPasskey.mockRejectedValueOnce(error);

      await expect(MfaPasskeyChallengeScreen.continueWithPasskey()).rejects.toBe(error);
    });
  });

  describe('reportBrowserError', () => {
    it('should forward the error details to instance.reportBrowserError through the error handler', async () => {
      const options = {
        error: { name: 'NotAllowedError', message: 'The operation either timed out or was not allowed.' },
      };

      await MfaPasskeyChallengeScreen.reportBrowserError(options);

      expect(instance.reportBrowserError).toHaveBeenCalledTimes(1);
      expect(instance.reportBrowserError).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });
  });

  describe('tryAnotherMethod', () => {
    it('should forward the options to instance.tryAnotherMethod through the error handler', async () => {
      const options = { custom: 'value' };

      await MfaPasskeyChallengeScreen.tryAnotherMethod(options);

      expect(instance.tryAnotherMethod).toHaveBeenCalledTimes(1);
      expect(instance.tryAnotherMethod).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.tryAnotherMethod without options when none are given', async () => {
      await MfaPasskeyChallengeScreen.tryAnotherMethod();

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
