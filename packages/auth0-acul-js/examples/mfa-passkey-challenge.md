import MfaPasskeyChallenge, {
  type ContinueWithPasskeyOptions,
  type ReportBrowserErrorOptions,
  type TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/mfa-passkey-challenge';

# MFA Passkey Challenge Screen

This screen asks the user to prove possession of a passkey they enrolled, as a second factor. Auth0 renders it after
`mfa-detect-browser-capabilities` reports that the browser supports WebAuthn, or when the user picks `passkey` on
`mfa-login-options`. When the browser does not support WebAuthn, Auth0 renders `mfa-passkey-not-available-error` instead.

The SDK provides:
- `continueWithPasskey()`: asks the browser for a passkey assertion with the challenge in `sdk.screen.publicKey` and submits it.
  Call it from a user gesture, such as a button click, like the standard Universal Login page does.
- `reportBrowserError()`: tells Auth0 that the browser failed (the user cancelled, the prompt timed out, ...), so it shows `mfa-passkey-error`.
- `tryAnotherMethod()`: lets the user pick another MFA method.

If the browser API fails, `continueWithPasskey()` rejects and submits nothing: catch the error and call `reportBrowserError()`.
A wrong or expired passkey is not an exception: Auth0 verifies the assertion and renders `mfa-passkey-error` itself.

## React Component Example with TailwindCSS

```tsx
import React, { useCallback, useMemo, useState } from 'react';
import MfaPasskeyChallenge, {
  type ContinueWithPasskeyOptions,
  type TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/mfa-passkey-challenge';

const MfaPasskeyChallengeScreen: React.FC = () => {
  const sdk = useMemo(() => new MfaPasskeyChallenge(), []);
  const { screen, transaction, user } = sdk;
  const texts = screen.texts ?? {};
  const [rememberDevice, setRememberDevice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Auth0's standard page only offers "Try another method" when the user has more than one factor type.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  const handleContinue = useCallback(async () => {
    setIsLoading(true);
    try {
      const options: ContinueWithPasskeyOptions = {};
      if (screen.data?.showRememberDevice) {
        options.rememberDevice = rememberDevice;
      }
      await sdk.continueWithPasskey(options);
      // Success redirects the page. Do not clear the loading state here: the page is about to navigate away.
    } catch (error) {
      setIsLoading(false);
      if (error instanceof DOMException) {
        // The user cancelled, the prompt timed out, ... Let Auth0 render its error screen.
        await sdk.reportBrowserError({ error: { name: error.name, message: error.message } });
      } else {
        console.error('Passkey verification failed:', error);
      }
    }
  }, [sdk, screen.data?.showRememberDevice, rememberDevice]);

  const handleTryAnotherMethod = useCallback(() => {
    const options: TryAnotherMethodOptions = {};
    void sdk.tryAnotherMethod(options);
  }, [sdk]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 space-y-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">{texts.title ?? 'Verify Your Identity'}</h1>
        <p className="text-gray-600">{texts.description ?? 'Use your passkey to continue.'}</p>

        {transaction.errors?.map((err, index) => (
          <p key={index} className="text-red-600" role="alert">{err.message}</p>
        ))}

        {screen.data?.showRememberDevice && (
          <label className="flex items-center justify-center gap-2 text-gray-700">
            <input type="checkbox" checked={rememberDevice} onChange={(e) => setRememberDevice(e.target.checked)} />
            {texts.rememberMeText ?? 'Remember this device for 30 days'}
          </label>
        )}

        <button
          type="button"
          onClick={handleContinue}
          disabled={isLoading || !screen.publicKey}
          className="w-full py-3 px-4 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? (texts.awaitingConfirmation ?? 'Waiting for your passkey…') : (texts.continueButtonText ?? 'Continue with a passkey')}
        </button>

        {canTryAnotherMethod && (
          <button type="button" onClick={handleTryAnotherMethod} className="text-sm text-blue-600 hover:underline">
            {texts.pickAuthenticatorText ?? 'Try another method'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MfaPasskeyChallengeScreen;
```

## Individual Method Examples

### Continue with a passkey

```typescript
import MfaPasskeyChallenge from '@auth0/auth0-acul-js/mfa-passkey-challenge';

const sdk = new MfaPasskeyChallenge();

// In a click handler. `rememberDevice` is only sent when `sdk.screen.data?.showRememberDevice` is true.
try {
  await sdk.continueWithPasskey({ rememberDevice: true });
} catch (error) {
  if (error instanceof DOMException) {
    await sdk.reportBrowserError({ error: { name: error.name, message: error.message } });
  }
}
```

### Report a browser error

```typescript
const options: ReportBrowserErrorOptions = {
  error: { name: 'NotAllowedError', message: 'The operation either timed out or was not allowed.' },
};
await sdk.reportBrowserError(options);
```

### Try another method

```typescript
await sdk.tryAnotherMethod();
```

## The challenge data

`sdk.screen.publicKey` holds what `navigator.credentials.get()` needs; the SDK decodes it for you:

- `challenge`: new every time the screen is rendered.
- `allowCredentials`: the passkeys the user enrolled. A passkey enrolled without transports has no `transports`.
- `rpId`: only present when the tenant uses a custom-domain relying party ID.
