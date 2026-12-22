import { renderHook } from '@testing-library/react';
import MfaPasskeyNotAvailableError from '@auth0/auth0-acul-js/mfa-passkey-not-available-error';
import * as MfaPasskeyNotAvailableErrorScreen from '../../src/screens/mfa-passkey-not-available-error';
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

// Mock the core SDK class with the action method of the screen
jest.mock('@auth0/auth0-acul-js/mfa-passkey-not-available-error', () => {
  return jest.fn().mockImplementation(() => ({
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

describe('MfaPasskeyNotAvailableError Screen', () => {
  // The mocked core class is constructed once, when the screen module registers itself on import
  const instance = (MfaPasskeyNotAvailableError as any).mock.results[0].value;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Categorize exports once for all tests
  const exports = categorizeScreenExports(MfaPasskeyNotAvailableErrorScreen);

  describe('exports', () => {
    it('should export all context hooks', () => {
      expect(MfaPasskeyNotAvailableErrorScreen.useUser).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useTenant).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useBranding).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useClient).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useOrganization).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.usePrompt).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useScreen).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useTransaction).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useUntrustedData).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useExperiment).toBeDefined();
    });

    it('should export common hooks', () => {
      expect(MfaPasskeyNotAvailableErrorScreen.useCurrentScreen).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useErrors).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useAuth0Themes).toBeDefined();
    });

    it('should export the passkey not available action and the main instance hook', () => {
      expect(MfaPasskeyNotAvailableErrorScreen.tryAnotherMethod).toBeDefined();
      expect(MfaPasskeyNotAvailableErrorScreen.useMfaPasskeyNotAvailableError).toBeDefined();
    });
  });

  describe('instance hook', () => {
    it('should categorize useMfaPasskeyNotAvailableError as the only instance hook', () => {
      expect(exports.instanceHooks).toEqual(['useMfaPasskeyNotAvailableError']);
    });

    it('should provide instance hook that returns screen instance', () => {
      const { result } = renderHook(() => MfaPasskeyNotAvailableErrorScreen.useMfaPasskeyNotAvailableError());
      expect(result.current).toBe(instance);
    });

    it('should return stable reference across renders for instance hooks', () => {
      const { result, rerender } = renderHook(() => MfaPasskeyNotAvailableErrorScreen.useMfaPasskeyNotAvailableError());
      const firstResult = result.current;
      rerender();
      expect(result.current).toBe(firstResult);
    });
  });

  describe('submit functions', () => {
    it('should categorize tryAnotherMethod as the only submit function', () => {
      expect(exports.submitFunctions).toEqual(['tryAnotherMethod']);
    });

    it('should export submit functions if available', () => {
      exports.submitFunctions.forEach(funcName => {
        expect(typeof (MfaPasskeyNotAvailableErrorScreen as any)[funcName]).toBe('function');
      });
    });
  });

  describe('tryAnotherMethod', () => {
    it('should forward the options to instance.tryAnotherMethod through the error handler', async () => {
      const options = { custom: 'value' };

      await MfaPasskeyNotAvailableErrorScreen.tryAnotherMethod(options);

      expect(instance.tryAnotherMethod).toHaveBeenCalledTimes(1);
      expect(instance.tryAnotherMethod).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.tryAnotherMethod without options when none are given', async () => {
      await MfaPasskeyNotAvailableErrorScreen.tryAnotherMethod();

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
