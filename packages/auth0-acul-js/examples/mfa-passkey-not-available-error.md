import MfaPasskeyNotAvailableError, {
  type TryAnotherMethodOptions,
} from '@auth0/auth0-acul-js/mfa-passkey-not-available-error';

# MFA Passkey Not Available Error Screen

Auth0 renders this screen, instead of `mfa-passkey-challenge`, when the browser reported (on `mfa-detect-browser-capabilities`)
that it does not support WebAuthn, so a passkey cannot be used. The screen carries no data of its own. The only way forward is
to pick another MFA method.

The SDK provides:
- `tryAnotherMethod()`: lets the user pick another MFA method. Auth0 then renders the MFA factor selection screen (`mfa-login-options`).

Auth0 renders this screen from the passkey challenge endpoint (`/u/mfa-passkey-challenge`), and the SDK posts there. Do not reuse the
endpoint of `mfa-webauthn-not-available-error`: it is a different one.

## React Component Example with TailwindCSS

```tsx
import React, { useMemo } from 'react';
import MfaPasskeyNotAvailableError from '@auth0/auth0-acul-js/mfa-passkey-not-available-error';

const MfaPasskeyNotAvailableErrorScreen: React.FC = () => {
  const sdk = useMemo(() => new MfaPasskeyNotAvailableError(), []);
  const { screen, user } = sdk;
  const texts = screen.texts ?? {};

  // Auth0's standard page only offers "Try another method" when the user has more than one factor type.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-amber-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 space-y-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">{texts.errorTitle ?? 'Passkeys are not available'}</h1>
        <p className="text-gray-600">
          {texts.errorDescription ?? "Your browser or device doesn't support passkeys. Use another method to continue."}
        </p>

        {canTryAnotherMethod && (
          <button
            type="button"
            onClick={() => void sdk.tryAnotherMethod()}
            className="w-full py-3 px-4 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700"
          >
            {texts.pickAuthenticatorText ?? 'Try another method'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MfaPasskeyNotAvailableErrorScreen;
```

## Individual Method Examples

```typescript
import MfaPasskeyNotAvailableError from '@auth0/auth0-acul-js/mfa-passkey-not-available-error';

const sdk = new MfaPasskeyNotAvailableError();

const options: TryAnotherMethodOptions = {};
await sdk.tryAnotherMethod(options);
```
