import { renderHook } from '@testing-library/react';
import MfaPasskeyError from '@auth0/auth0-acul-js/mfa-passkey-error';
import * as MfaPasskeyErrorScreen from '../../src/screens/mfa-passkey-error';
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
jest.mock('@auth0/auth0-acul-js/mfa-passkey-error', () => {
  return jest.fn().mockImplementation(() => ({
    tryAgain: jest.fn(() => Promise.resolve()),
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

describe('MfaPasskeyError Screen', () => {
  // The mocked core class is constructed once, when the screen module registers itself on import
  const instance = (MfaPasskeyError as any).mock.results[0].value;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Categorize exports once for all tests
  const exports = categorizeScreenExports(MfaPasskeyErrorScreen);

  describe('exports', () => {
    it('should export all context hooks', () => {
      expect(MfaPasskeyErrorScreen.useUser).toBeDefined();
      expect(MfaPasskeyErrorScreen.useTenant).toBeDefined();
      expect(MfaPasskeyErrorScreen.useBranding).toBeDefined();
      expect(MfaPasskeyErrorScreen.useClient).toBeDefined();
      expect(MfaPasskeyErrorScreen.useOrganization).toBeDefined();
      expect(MfaPasskeyErrorScreen.usePrompt).toBeDefined();
      expect(MfaPasskeyErrorScreen.useScreen).toBeDefined();
      expect(MfaPasskeyErrorScreen.useTransaction).toBeDefined();
      expect(MfaPasskeyErrorScreen.useUntrustedData).toBeDefined();
      expect(MfaPasskeyErrorScreen.useExperiment).toBeDefined();
    });

    it('should export common hooks', () => {
      expect(MfaPasskeyErrorScreen.useCurrentScreen).toBeDefined();
      expect(MfaPasskeyErrorScreen.useErrors).toBeDefined();
      expect(MfaPasskeyErrorScreen.useAuth0Themes).toBeDefined();
    });

    it('should export the passkey error actions and the main instance hook', () => {
      expect(MfaPasskeyErrorScreen.tryAgain).toBeDefined();
      expect(MfaPasskeyErrorScreen.tryAnotherMethod).toBeDefined();
      expect(MfaPasskeyErrorScreen.useMfaPasskeyError).toBeDefined();
    });
  });

  describe('instance hook', () => {
    it('should categorize useMfaPasskeyError as the only instance hook', () => {
      expect(exports.instanceHooks).toEqual(['useMfaPasskeyError']);
    });

    it('should provide instance hook that returns screen instance', () => {
      const { result } = renderHook(() => MfaPasskeyErrorScreen.useMfaPasskeyError());
      expect(result.current).toBe(instance);
    });

    it('should return stable reference across renders for instance hooks', () => {
      const { result, rerender } = renderHook(() => MfaPasskeyErrorScreen.useMfaPasskeyError());
      const firstResult = result.current;
      rerender();
      expect(result.current).toBe(firstResult);
    });
  });

  describe('submit functions', () => {
    it('should categorize tryAgain and tryAnotherMethod as the submit functions', () => {
      expect([...exports.submitFunctions].sort()).toEqual(['tryAgain', 'tryAnotherMethod']);
    });

    it('should export submit functions if available', () => {
      exports.submitFunctions.forEach(funcName => {
        expect(typeof (MfaPasskeyErrorScreen as any)[funcName]).toBe('function');
      });
    });
  });

  describe('tryAgain', () => {
    it('should forward the options to instance.tryAgain through the error handler', async () => {
      const options = { custom: 'value' };

      await MfaPasskeyErrorScreen.tryAgain(options);

      expect(instance.tryAgain).toHaveBeenCalledTimes(1);
      expect(instance.tryAgain).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.tryAgain without options when none are given', async () => {
      await MfaPasskeyErrorScreen.tryAgain();

      expect(instance.tryAgain).toHaveBeenCalledTimes(1);
      expect(instance.tryAgain).toHaveBeenCalledWith(undefined);
    });
  });

  describe('tryAnotherMethod', () => {
    it('should forward the options to instance.tryAnotherMethod through the error handler', async () => {
      const options = { custom: 'value' };

      await MfaPasskeyErrorScreen.tryAnotherMethod(options);

      expect(instance.tryAnotherMethod).toHaveBeenCalledTimes(1);
      expect(instance.tryAnotherMethod).toHaveBeenCalledWith(options);
      expect(errorManager.withError).toHaveBeenCalledTimes(1);
    });

    it('should call instance.tryAnotherMethod without options when none are given', async () => {
      await MfaPasskeyErrorScreen.tryAnotherMethod();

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
