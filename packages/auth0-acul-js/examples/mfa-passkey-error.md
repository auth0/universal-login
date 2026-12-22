import MfaPasskeyError, {
  type TryAgainOptions,
  type TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/mfa-passkey-error';

# MFA Passkey Error Screen

Auth0 shows this screen when the passkey challenge did not succeed: the browser failed or the user cancelled (reported with
`reportBrowserError()` on `mfa-passkey-challenge`), or Auth0 could not verify the passkey. The screen never says why, so it carries
no error type in `sdk.screen.data`.

The SDK provides:
- `tryAgain()`: starts a new passkey challenge. Auth0 renders `mfa-passkey-challenge` again, with a new challenge.
- `tryAnotherMethod()`: lets the user pick another MFA method.

This screen has its own Auth0 endpoint (`/u/mfa-passkey-error-challenge`), different from the passkey challenge endpoint; the SDK handles it.

## React Component Example with TailwindCSS

```tsx
import React, { useMemo } from 'react';
import MfaPasskeyError from '@auth0/auth0-acul-js/mfa-passkey-error';

const MfaPasskeyErrorScreen: React.FC = () => {
  const sdk = useMemo(() => new MfaPasskeyError(), []);
  const { screen, user } = sdk;
  const texts = screen.texts ?? {};

  // Auth0's standard page only offers "Try another method" when the user has more than one factor type.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 space-y-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">{texts.errorTitle ?? "We couldn't verify your passkey"}</h1>
        <p className="text-gray-600">
          {canTryAnotherMethod
            ? (texts.description ?? 'Try again, or use another method.')
            : (texts.descriptionNoOtherMethod ?? 'Try again.')}
        </p>

        <button
          type="button"
          onClick={() => void sdk.tryAgain()}
          className="w-full py-3 px-4 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700"
        >
          {texts.tryAgainLinkText ?? 'Try again'}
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

export default MfaPasskeyErrorScreen;
```

## Individual Method Examples

```typescript
import MfaPasskeyError from '@auth0/auth0-acul-js/mfa-passkey-error';

const sdk = new MfaPasskeyError();

// Start a new passkey challenge
const again: TryAgainOptions = {};
await sdk.tryAgain(again);

// Pick another MFA method
const another: TryAnotherMethodOptions = {};
await sdk.tryAnotherMethod(another);
```
