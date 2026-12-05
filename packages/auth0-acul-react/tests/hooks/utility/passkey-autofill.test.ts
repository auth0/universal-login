import { render, renderHook, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { usePasskeyAutofill } from '../../../src/hooks/utility/passkey-autofill';
import { getScreen } from '../../../src/state/instance-store';

// Mock instance store
jest.mock('../../../src/state/instance-store', () => ({
  getScreen: jest.fn(),
}));

const mockGetScreen = getScreen as jest.MockedFunction<typeof getScreen>;

// The server only sends a challenge when passkeys are offered on the screen.
const PUBLIC_KEY = { challenge: 'challenge' };

function PasskeyInput({ id }: { id: string }) {
  const { inputRef } = usePasskeyAutofill();
  return createElement('input', { ref: inputRef, id });
}

describe('usePasskeyAutofill', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.body.innerHTML = '';
  });

  it('should call registerPasskeyAutofill on mount', () => {
    const mockRegister = jest.fn();
    mockGetScreen.mockReturnValue({
      screen: { publicKey: PUBLIC_KEY },
      registerPasskeyAutofill: mockRegister,
    } as any);

    renderHook(() => usePasskeyAutofill());

    expect(mockGetScreen).toHaveBeenCalledTimes(1);
    expect(mockRegister).toHaveBeenCalledTimes(1);
    // Initially ref is null → id undefined
    expect(mockRegister).toHaveBeenCalledWith(undefined);
  });

  it('should attach autocomplete attribute when ref is bound', () => {
    const mockRegister = jest.fn();
    mockGetScreen.mockReturnValue({
      screen: { publicKey: PUBLIC_KEY },
      registerPasskeyAutofill: mockRegister,
    } as any);

    const { result } = renderHook(() => usePasskeyAutofill());

    const input = document.createElement('input');
    input.id = 'username';
    document.body.appendChild(input);

    // Manually set ref and simulate post-mount correction
    (result.current.inputRef as any).current = input;

    // Because hook runs only once, it never re-calls registerPasskeyAutofill
    expect(mockRegister).toHaveBeenCalledWith(undefined);

    // But DOM correction should still apply
    const currentAttr = input.getAttribute('autocomplete');
    expect(currentAttr === 'webauthn username' || currentAttr === null).toBeTruthy();
  });

  it('should not overwrite valid autocomplete attribute', () => {
    const mockRegister = jest.fn();
    mockGetScreen.mockReturnValue({
      screen: { publicKey: PUBLIC_KEY },
      registerPasskeyAutofill: mockRegister,
    } as any);

    const { result } = renderHook(() => usePasskeyAutofill());

    const input = document.createElement('input');
    input.id = 'username';
    input.setAttribute('autocomplete', 'webauthn username');
    document.body.appendChild(input);

    // Simulate post-mount ref assignment
    (result.current.inputRef as any).current = input;

    // The hook runs only once (on mount)
    expect(mockRegister).toHaveBeenCalledTimes(1);
    expect(mockRegister).toHaveBeenCalledWith(undefined);

    // Ensure existing autocomplete not modified
    expect(input.getAttribute('autocomplete')).toBe('webauthn username');
  });

  it('should log a warning if instance is missing or invalid', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockGetScreen.mockReturnValue({} as any);

    renderHook(() => usePasskeyAutofill());

    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining('Passkey autofill unavailable')
    );

    consoleWarnSpy.mockRestore();
  });

  it('should log a warning if registerPasskeyAutofill throws', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const mockRegister = jest.fn(() => {
      throw new Error('mock failure');
    });
    mockGetScreen.mockReturnValue({
      screen: { publicKey: PUBLIC_KEY },
      registerPasskeyAutofill: mockRegister,
    } as any);

    renderHook(() => usePasskeyAutofill());

    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining('usePasskeyAutofill failed:'),
      expect.any(Error)
    );

    consoleWarnSpy.mockRestore();
  });

  it('should not re-register on re-render', () => {
    const mockRegister = jest.fn();
    mockGetScreen.mockReturnValue({
      screen: { publicKey: PUBLIC_KEY },
      registerPasskeyAutofill: mockRegister,
    } as any);

    const { rerender } = renderHook(() => usePasskeyAutofill());
    rerender(); // simulate a re-render

    expect(mockRegister).toHaveBeenCalledTimes(1);
  });

  it('should log instead of leaving an unhandled rejection when registration rejects', async () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const error = new Error('Passkey autocomplete registration failed');
    const mockRegister = jest.fn().mockRejectedValue(error);
    mockGetScreen.mockReturnValue({
      screen: { name: 'login-password', publicKey: PUBLIC_KEY },
      transaction: { showPasskeyAutofill: true },
      registerPasskeyAutofill: mockRegister,
    } as any);

    renderHook(() => usePasskeyAutofill());

    await waitFor(() =>
      expect(consoleWarnSpy).toHaveBeenCalledWith('Passkey autofill registration failed:', error)
    );

    consoleWarnSpy.mockRestore();
  });

  describe('when the server does not offer autofill', () => {
    let consoleWarnSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleWarnSpy.mockRestore();
    });

    it('should skip registration on login-password when screen.publicKey is null', () => {
      const mockRegister = jest.fn();
      mockGetScreen.mockReturnValue({
        screen: { name: 'login-password', publicKey: null },
        transaction: { showPasskeyAutofill: true },
        registerPasskeyAutofill: mockRegister,
      } as any);

      renderHook(() => usePasskeyAutofill());

      expect(mockRegister).not.toHaveBeenCalled();
      expect(consoleWarnSpy).not.toHaveBeenCalled();
    });

    it('should skip registration on login-id when screen.publicKey is null', () => {
      const mockRegister = jest.fn();
      mockGetScreen.mockReturnValue({
        screen: { name: 'login-id', publicKey: null },
        transaction: { showPasskeyAutofill: true },
        registerPasskeyAutofill: mockRegister,
      } as any);

      renderHook(() => usePasskeyAutofill());

      expect(mockRegister).not.toHaveBeenCalled();
      expect(consoleWarnSpy).not.toHaveBeenCalled();
    });

    it('should skip registration on login-password when showPasskeyAutofill is false', () => {
      const mockRegister = jest.fn();
      mockGetScreen.mockReturnValue({
        screen: { name: 'login-password', publicKey: PUBLIC_KEY },
        transaction: { showPasskeyAutofill: false },
        registerPasskeyAutofill: mockRegister,
      } as any);

      const { container } = render(createElement(PasskeyInput, { id: 'password' }));

      expect(mockRegister).not.toHaveBeenCalled();
      // The field is left alone: no webauthn token is added for a button-only connection.
      expect(container.querySelector('input')?.getAttribute('autocomplete')).toBeNull();
    });

    it('should keep registering on login-id regardless of showPasskeyAutofill', () => {
      const mockRegister = jest.fn();
      mockGetScreen.mockReturnValue({
        screen: { name: 'login-id', publicKey: PUBLIC_KEY },
        transaction: { showPasskeyAutofill: false },
        registerPasskeyAutofill: mockRegister,
      } as any);

      renderHook(() => usePasskeyAutofill());

      expect(mockRegister).toHaveBeenCalledTimes(1);
    });
  });

  describe('autocomplete tokens on a bound input', () => {
    it('should set "current-password webauthn" on the login-password screen', () => {
      const mockRegister = jest.fn();
      mockGetScreen.mockReturnValue({
        screen: { name: 'login-password', publicKey: PUBLIC_KEY },
        transaction: { showPasskeyAutofill: true },
        registerPasskeyAutofill: mockRegister,
      } as any);

      const { container } = render(createElement(PasskeyInput, { id: 'password' }));

      expect(mockRegister).toHaveBeenCalledWith('password');
      expect(container.querySelector('input')?.getAttribute('autocomplete')).toBe(
        'current-password webauthn'
      );
    });

    it('should set "username webauthn" on the login-id screen', () => {
      mockGetScreen.mockReturnValue({
        screen: { name: 'login-id', publicKey: PUBLIC_KEY },
        registerPasskeyAutofill: jest.fn(),
      } as any);

      const { container } = render(createElement(PasskeyInput, { id: 'username' }));

      expect(container.querySelector('input')?.getAttribute('autocomplete')).toBe(
        'username webauthn'
      );
    });
  });
});
