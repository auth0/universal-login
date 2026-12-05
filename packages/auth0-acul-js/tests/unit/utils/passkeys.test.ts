import { Errors } from '../../../src/constants';
import { isWebAuthPlatformAvailable } from '../../../src/utils/browser-capabilities';
import {
  base64UrlToUint8Array,
  uint8ArrayToBase64Url,
} from '../../../src/utils/codec';
import {
  getPasskeyCredentials,
  createPasskeyCredentials,
  registerPasskeyAutofill
} from '../../../src/utils/passkeys';

import type {
  PasskeyRead,
  PasskeyCreate,
} from '../../../interfaces/models/screen';

jest.mock('../../../src/utils/browser-capabilities', () => ({
  isWebAuthPlatformAvailable: jest.fn(),
}));

jest.mock('../../../src/utils/codec', () => ({
  base64UrlToUint8Array: jest.fn(),
  uint8ArrayToBase64Url: jest.fn(),
}));

describe('getPasskeyCredentials', () => {
  let navigatorGetSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    Object.defineProperty(navigator, 'credentials', {
      value: {
        get: jest.fn(),
        create: jest.fn(),
      },
      configurable: true,
    });
  
    navigatorGetSpy = jest.spyOn(navigator.credentials, 'get');
  });
  

  it('should throw an error if publicKey.challenge is missing', async () => {
    await expect(getPasskeyCredentials({} as PasskeyRead['public_key'])).rejects.toThrow(
      Errors.PASSKEY_PUBLIC_KEY_UNAVAILABLE
    );
  });

  it('should call navigator.credentials.get and return expected values', async () => {
    (isWebAuthPlatformAvailable as jest.Mock).mockResolvedValue(true);
    const mockCredential = {
      id: 'mock-id',
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        authenticatorData: new Uint8Array([7, 8, 9]).buffer,
        signature: new Uint8Array([10, 11, 12]).buffer,
        userHandle: new Uint8Array([13, 14, 15]).buffer,
      },
    };
    navigatorGetSpy.mockResolvedValue(mockCredential);

    (uint8ArrayToBase64Url as jest.Mock).mockImplementation((buffer) => `mocked-${buffer}`);

    const result = await getPasskeyCredentials({ challenge: 'mock-challenge' } as PasskeyRead['public_key']);

    expect(result).toEqual({
      id: 'mock-id',
      rawId: 'mocked-[object ArrayBuffer]',
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: 'mocked-[object ArrayBuffer]',
        authenticatorData: 'mocked-[object ArrayBuffer]',
        signature: 'mocked-[object ArrayBuffer]',
        userHandle: 'mocked-[object ArrayBuffer]',
      },
      isUserVerifyingPlatformAuthenticatorAvailable: true,
    });

    expect(navigator.credentials.get).toHaveBeenCalled();
  });

  it('should throw an error if credentials.get returns null', async () => {
    navigatorGetSpy.mockResolvedValue(null);
    await expect(getPasskeyCredentials({ challenge: 'mock-challenge' } as PasskeyRead['public_key'])).rejects.toThrow(
      Errors.PASSKEY_CREDENTIALS_UNAVAILABLE
    );
  });

  it('should throw an error if response is not an AuthenticatorAssertionResponse', async () => {
    navigatorGetSpy.mockResolvedValue({
      id: 'mock-id',
      type: 'public-key',
      response: {},
    });
    await expect(getPasskeyCredentials({ challenge: 'mock-challenge' } as PasskeyRead['public_key'])).rejects.toThrow(
      Errors.PASSKEY_EXPECTED_ASSERTION_RESPONSE
    );
  });

  it('should forward rpId to navigator.credentials.get when provided', async () => {
    (isWebAuthPlatformAvailable as jest.Mock).mockResolvedValue(true);
    const mockCredential = {
      id: 'mock-id',
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        authenticatorData: new Uint8Array([7, 8, 9]).buffer,
        signature: new Uint8Array([10, 11, 12]).buffer,
        userHandle: null,
      },
    };
    navigatorGetSpy.mockResolvedValue(mockCredential);

    await getPasskeyCredentials({ challenge: 'mock-challenge', rpId: 'custom.example.com' } as PasskeyRead['public_key']);

    expect(navigatorGetSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        publicKey: expect.objectContaining({ rpId: 'custom.example.com' }),
      })
    );
  });

  it('should omit rpId from navigator.credentials.get when not provided', async () => {
    (isWebAuthPlatformAvailable as jest.Mock).mockResolvedValue(true);
    const mockCredential = {
      id: 'mock-id',
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        authenticatorData: new Uint8Array([7, 8, 9]).buffer,
        signature: new Uint8Array([10, 11, 12]).buffer,
        userHandle: null,
      },
    };
    navigatorGetSpy.mockResolvedValue(mockCredential);

    await getPasskeyCredentials({ challenge: 'mock-challenge' } as PasskeyRead['public_key']);

    const callArg = navigatorGetSpy.mock.calls[0][0];
    expect(callArg.publicKey).not.toHaveProperty('rpId');
  });
});

describe('createPasskeyCredentials', () => {
  let navigatorCreateSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    navigatorCreateSpy = jest.spyOn(navigator.credentials, 'create');
  });

  it('should throw an error if publicKey.challenge is missing', async () => {
    await expect(createPasskeyCredentials({} as PasskeyCreate['public_key'])).rejects.toThrow(
      Errors.PASSKEY_PUBLIC_KEY_UNAVAILABLE
    );
  });

  it('should call navigator.credentials.create and return expected values', async () => {
    const mockCredential = {
      id: 'mock-id',
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        attestationObject: new Uint8Array([7, 8, 9]).buffer,
        getTransports: jest.fn().mockReturnValue(['usb', 'nfc']),
      },
    };
  
    navigatorCreateSpy.mockResolvedValue(mockCredential);
  
    (uint8ArrayToBase64Url as jest.Mock).mockImplementation((buffer) => `mocked-${buffer}`);
  
    const result = await createPasskeyCredentials({
      challenge: 'mock-challenge',
      user: { id: 'user-id-123', name: 'John Doe', displayName: 'John' },
      rp: { id: 'example.com', name: 'Example Inc.' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
      authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
    });
  
    expect(result).toEqual({
      id: 'mock-id',
      rawId: 'mocked-[object ArrayBuffer]',
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: 'mocked-[object ArrayBuffer]',
        attestationObject: 'mocked-[object ArrayBuffer]',
        transports: ['usb', 'nfc'],
      },
    });
  
    expect(navigator.credentials.create).toHaveBeenCalled();
  });
  
  it('should throw an error if credentials.create returns null', async () => {
    navigatorCreateSpy.mockResolvedValue(null);
  
    await expect(
      createPasskeyCredentials({
        challenge: 'mock-challenge',
        user: { id: 'user-id-123', name: 'John Doe', displayName: 'John' },
        rp: { id: 'example.com', name: 'Example Inc.' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' }
      })
    ).rejects.toThrow(Errors.PASSKEY_CREATE_FAILED);
  });

  it('should handle missing getTransports in response', async () => {
    const mockCredential = {
      id: 'mock-id',
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        attestationObject: new Uint8Array([7, 8, 9]).buffer,
      },
    };
  
    navigatorCreateSpy.mockResolvedValue(mockCredential);
  
    const result = await createPasskeyCredentials({
      challenge: 'mock-challenge',
      user: { id: 'user-id-123', name: 'John Doe', displayName: 'John' },
      rp: { id: 'example.com', name: 'Example Inc.' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
      authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
    });
  
    expect(result.response.transports).toBeUndefined();
  });

  it('should handle missing getTransports in createPasskeyCredentials', async () => {
    const mockCredential = {
      id: 'mock-id',
      rawId: new Uint8Array([1, 2, 3]).buffer,
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        attestationObject: new Uint8Array([7, 8, 9]).buffer,
      }
    };
  
    navigatorCreateSpy.mockResolvedValue(mockCredential);
  
    const result = await createPasskeyCredentials({
      challenge: 'mock-challenge',
      user: { id: 'user-id-123', name: 'John Doe', displayName: 'John' },
      rp: { id: 'example.com', name: 'Example Inc.' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
      authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
    });
  
    expect(result.response.transports).toBeUndefined();
  });  
});

describe('registerPasskeyAutofill', () => {
  let mockGet: jest.Mock;
  let originalPublicKeyCredential: unknown;
  let onResolve: jest.Mock;
  let onReject: jest.Mock;

  // Mimics a real PublicKeyCredential: the fields are accessors on the prototype, so the instance
  // has no own enumerable properties and JSON.stringify() gives "{}" (no toJSON()).
  const buildAssertionCredential = (): PublicKeyCredential => {
    const proto = {
      get id() { return 'mock-credential'; },
      get rawId() { return new Uint8Array([1, 2, 3]).buffer; },
      get type() { return 'public-key'; },
      get authenticatorAttachment() { return 'platform'; },
      get response() {
        return {
          clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
          authenticatorData: new Uint8Array([7, 8, 9]).buffer,
          signature: new Uint8Array([10, 11, 12]).buffer,
          userHandle: new Uint8Array([13, 14, 15]).buffer,
        };
      },
    };
    return Object.create(proto) as PublicKeyCredential;
  };
  const flushPromises = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.resetAllMocks();
  
    mockGet = jest.fn().mockResolvedValue(buildAssertionCredential()); // default safe mock
  
    Object.defineProperty(navigator, 'credentials', {
      configurable: true,
      writable: true,
      value: { get: mockGet },
    });
  
    document.body.innerHTML = '';
    onResolve = jest.fn();
    onReject = jest.fn();
  
    originalPublicKeyCredential = (global as any).PublicKeyCredential;
    (global as any).PublicKeyCredential = {
      isConditionalMediationAvailable: jest.fn().mockResolvedValue(true),
    };
  
    (base64UrlToUint8Array as jest.Mock).mockReturnValue(new Uint8Array([1, 2, 3]));
  });

  afterEach(() => {
    (global as any).PublicKeyCredential = originalPublicKeyCredential;
  });

  it('should throw if publicKey.challenge is missing', async () => {
    await expect(
      registerPasskeyAutofill({
        publicKey: {} as any,
        onResolve,
      })
    ).rejects.toThrow(Errors.PASSKEY_PUBLIC_KEY_UNAVAILABLE);
  });

  it('should reject if conditional mediation is not supported', async () => {
    (global as any).PublicKeyCredential.isConditionalMediationAvailable = jest.fn().mockResolvedValue(false);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });

    expect(onReject).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Conditional mediation not supported by this browser.',
      })
    );
  });

  it('should reject if WebAuthn is not supported', async () => {
    delete (navigator as any).credentials; // remove credentials to simulate unsupported
    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });

    expect(onReject).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'WebAuthn is not supported in this environment.',
      })
    );
  });

  it('should update autocomplete attribute on valid input', async () => {
    const input = document.createElement('input');
    input.id = 'login-input';
    document.body.appendChild(input);

    mockGet.mockResolvedValue({ id: 'mock-credential' });

    const controller = await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      inputId: 'login-input',
      onResolve,
      onReject,
    });

    expect(input.getAttribute('autocomplete')).toBe('username webauthn');
    expect(controller).toHaveProperty('abort');
    expect(controller).toHaveProperty('signal');
  });

  it('should set a custom autocomplete value when provided', async () => {
    const input = document.createElement('input');
    input.id = 'password';
    document.body.appendChild(input);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      inputId: 'password',
      autocomplete: 'current-password webauthn',
      onResolve,
      onReject,
    });

    expect(input.getAttribute('autocomplete')).toBe('current-password webauthn');
  });

  it('should warn if element id is invalid or not input', async () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const div = document.createElement('div');
    div.id = 'non-input';
    document.body.appendChild(div);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      inputId: 'non-input',
      onResolve,
    });

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('No valid <input> found with id="non-input"')
    );

    warnSpy.mockRestore();
  });

  it('should call onResolve with the same payload the modal flow sends', async () => {
    (isWebAuthPlatformAvailable as jest.Mock).mockResolvedValue(true);
    (uint8ArrayToBase64Url as jest.Mock).mockImplementation(() => 'b64');
    mockGet.mockResolvedValue(buildAssertionCredential());

    const controller = await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });

    await flushPromises();

    expect(onResolve).toHaveBeenCalledWith({
      id: 'mock-credential',
      rawId: 'b64',
      type: 'public-key',
      authenticatorAttachment: 'platform',
      response: {
        clientDataJSON: 'b64',
        authenticatorData: 'b64',
        signature: 'b64',
        userHandle: 'b64',
      },
      isUserVerifyingPlatformAuthenticatorAvailable: true,
    });
    expect(onReject).not.toHaveBeenCalled();
    expect(controller).toHaveProperty('abort');
    expect(controller).toHaveProperty('signal');
  });

  it('should not hand the raw credential to onResolve, which serializes to {} without toJSON()', async () => {
    (isWebAuthPlatformAvailable as jest.Mock).mockResolvedValue(false);
    (uint8ArrayToBase64Url as jest.Mock).mockImplementation(() => 'b64');
    const credential = buildAssertionCredential();
    expect(JSON.stringify(credential)).toBe('{}'); // what the autofill flow used to submit
    mockGet.mockResolvedValue(credential);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });
    await flushPromises();

    const submitted = JSON.parse(JSON.stringify(onResolve.mock.calls[0][0]));
    expect(submitted).toMatchObject({
      id: 'mock-credential',
      type: 'public-key',
      isUserVerifyingPlatformAuthenticatorAvailable: false,
    });
    expect(Object.keys(submitted.response)).toEqual([
      'clientDataJSON',
      'authenticatorData',
      'signature',
      'userHandle',
    ]);
  });

  it('should call onReject, not onResolve, when the credential is not an assertion response', async () => {
    mockGet.mockResolvedValue({ id: 'mock-credential', response: {} });

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });
    await flushPromises();

    expect(onResolve).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith(
      expect.objectContaining({ message: Errors.PASSKEY_EXPECTED_ASSERTION_RESPONSE })
    );
  });

  it('should call onReject when credentials.get throws an error', async () => {
    const error = new Error('Some WebAuthn failure');
    mockGet.mockRejectedValue(error);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });

    await Promise.resolve(); // allow promise to resolve

    expect(onReject).toHaveBeenCalledWith(error);
  });

  it('should use rpId from publicKey when provided', async () => {
    const mockCredential = { id: 'mock-credential' };
    mockGet.mockResolvedValue(mockCredential);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge', rpId: 'custom.example.com' },
      onResolve,
      onReject,
    });

    await Promise.resolve();

    expect(mockGet).toHaveBeenCalledWith(
      expect.objectContaining({
        publicKey: expect.objectContaining({ rpId: 'custom.example.com' }),
      })
    );
  });

  it('should omit rpId from the request when rpId is not provided', async () => {
    const mockCredential = { id: 'mock-credential' };
    mockGet.mockResolvedValue(mockCredential);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });

    await Promise.resolve();

    const callArg = mockGet.mock.calls[0][0];
    expect(callArg.publicKey).not.toHaveProperty('rpId');
  });

  it('should ignore AbortError exceptions', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    mockGet.mockRejectedValue(abortError);

    await registerPasskeyAutofill({
      publicKey: { challenge: 'mock-challenge' },
      onResolve,
      onReject,
    });

    await Promise.resolve();

    // AbortError should not trigger onReject
    expect(onReject).not.toHaveBeenCalled();
  });
});

describe('createPasskeyCredentials / decodePublicKey', () => {
  let createMock: jest.Mock;
  const originalNavigator = Object.getOwnPropertyDescriptor(global, 'navigator');

  const basePublicKey: PasskeyCreate['public_key'] = {
    user: { id: 'dXNlcklk', name: 'user@example.com', displayName: 'User' },
    rp: { id: 'example.com', name: 'Example' },
    challenge: 'Y2hhbGxlbmdl',
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
    authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
  };

  const credentialResult = {
    id: 'credId',
    rawId: new Uint8Array([1, 2, 3]).buffer,
    type: 'public-key',
    authenticatorAttachment: 'platform',
    response: {
      clientDataJSON: new Uint8Array([4, 5]).buffer,
      attestationObject: new Uint8Array([6, 7]).buffer,
      getTransports: () => ['internal'],
    },
  };

  beforeEach(() => {
    createMock = jest.fn().mockResolvedValue(credentialResult);
    Object.defineProperty(global, 'navigator', {
      value: { credentials: { create: createMock } },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    if (originalNavigator) {
      Object.defineProperty(global, 'navigator', originalNavigator);
    } else {
      delete (global as { navigator?: unknown }).navigator;
    }
  });

  it('decodes excludeCredentials ids and preserves type/transports', async () => {
    const publicKey: PasskeyCreate['public_key'] = {
      ...basePublicKey,
      excludeCredentials: [
        { id: 'ZXhjbHVkZWRJZA', type: 'public-key', transports: ['internal', 'hybrid'] },
        { id: 'c2Vjb25kSWQ', type: 'public-key' },
      ],
    };

    await createPasskeyCredentials(publicKey);

    const passedOptions = createMock.mock.calls[0][0].publicKey as PublicKeyCredentialCreationOptions;
    expect(passedOptions.excludeCredentials).toHaveLength(2);
    expect(passedOptions.excludeCredentials![0].id).toEqual(base64UrlToUint8Array('ZXhjbHVkZWRJZA'));
    expect(passedOptions.excludeCredentials![0].type).toBe('public-key');
    expect(passedOptions.excludeCredentials![0].transports).toEqual(['internal', 'hybrid']);
    expect(passedOptions.excludeCredentials![1].id).toEqual(base64UrlToUint8Array('c2Vjb25kSWQ'));
    expect(passedOptions.excludeCredentials![1].transports).toBeUndefined();
  });

  it('omits excludeCredentials when absent', async () => {
    await createPasskeyCredentials(basePublicKey);

    const passedOptions = createMock.mock.calls[0][0].publicKey as PublicKeyCredentialCreationOptions;
    expect(passedOptions.excludeCredentials).toBeUndefined();
  });

  it('omits excludeCredentials when empty', async () => {
    await createPasskeyCredentials({ ...basePublicKey, excludeCredentials: [] });

    const passedOptions = createMock.mock.calls[0][0].publicKey as PublicKeyCredentialCreationOptions;
    expect(passedOptions.excludeCredentials).toBeUndefined();
  });
});
