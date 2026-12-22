import ResetPasswordMfaPasskeyChallenge, {
  type ContinueWithPasskeyOptions,
  type ReportBrowserErrorOptions,
  type TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/reset-password-mfa-passkey-challenge';

# Reset Password - MFA Passkey Challenge Screen

This screen asks the user to prove possession of a passkey as a second factor during a password reset. It is the
password-reset counterpart of `mfa-passkey-challenge` and works the same way: both post to the same Auth0 endpoint.

The SDK provides:
- `continueWithPasskey()`: asks the browser for a passkey assertion with the challenge in `sdk.screen.publicKey` and submits it.
  Call it from a user gesture, such as a button click.
- `reportBrowserError()`: tells Auth0 that the browser failed (the user cancelled, the prompt timed out, ...), so it shows `mfa-passkey-error`.
- `tryAnotherMethod()`: lets the user pick another MFA method.

If the browser API fails, `continueWithPasskey()` rejects and submits nothing: catch the error and call `reportBrowserError()`.

## React Component Example with TailwindCSS

```tsx
import React, { useCallback, useMemo, useState } from 'react';
import ResetPasswordMfaPasskeyChallenge from '@auth0/auth0-acul-js/reset-password-mfa-passkey-challenge';

const ResetPasswordMfaPasskeyChallengeScreen: React.FC = () => {
  const sdk = useMemo(() => new ResetPasswordMfaPasskeyChallenge(), []);
  const { screen, transaction, user } = sdk;
  const texts = screen.texts ?? {};
  const [rememberDevice, setRememberDevice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Auth0's standard page only offers "Try another method" when the user has more than one factor type.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  const handleContinue = useCallback(async () => {
    setIsLoading(true);
    try {
      await sdk.continueWithPasskey(screen.data?.showRememberDevice ? { rememberDevice } : undefined);
    } catch (error) {
      setIsLoading(false);
      if (error instanceof DOMException) {
        await sdk.reportBrowserError({ error: { name: error.name, message: error.message } });
      } else {
        console.error('Passkey verification failed:', error);
      }
    }
  }, [sdk, screen.data?.showRememberDevice, rememberDevice]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 space-y-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">{texts.title ?? 'Verify Your Identity'}</h1>
        <p className="text-gray-600">{texts.description ?? 'Use your passkey to continue resetting your password.'}</p>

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
          {texts.continueButtonText ?? 'Continue with a passkey'}
        </button>

        {canTryAnotherMethod && (
          <button type="button" onClick={() => void sdk.tryAnotherMethod()} className="text-sm text-blue-600 hover:underline">
            {texts.pickAuthenticatorText ?? 'Try another method'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordMfaPasskeyChallengeScreen;
```

## Individual Method Examples

```typescript
import ResetPasswordMfaPasskeyChallenge from '@auth0/auth0-acul-js/reset-password-mfa-passkey-challenge';

const sdk = new ResetPasswordMfaPasskeyChallenge();

// In a click handler. `rememberDevice` is only sent when `sdk.screen.data?.showRememberDevice` is true.
try {
  const options: ContinueWithPasskeyOptions = { rememberDevice: true };
  await sdk.continueWithPasskey(options);
} catch (error) {
  if (error instanceof DOMException) {
    const report: ReportBrowserErrorOptions = { error: { name: error.name, message: error.message } };
    await sdk.reportBrowserError(report);
  }
}

// Let the user pick another MFA method
const another: TryAnotherMethodOptions = {};
await sdk.tryAnotherMethod(another);
```
