# `mfa-passkey-not-available-error`

The `mfa-passkey-not-available-error` screen is shown, instead of `mfa-passkey-challenge`, when the browser reported (on `mfa-detect-browser-capabilities`) that it does not support WebAuthn, so a passkey cannot be used. The screen carries no data of its own. The way forward is to pick another MFA method.

## ⚛️ React Example

This example demonstrates how to build a React component for the `mfa-passkey-not-available-error` screen.

### 1. Create the Component

Create a component file (e.g., `MfaPasskeyNotAvailableError.tsx`) and add the following code:

```tsx
import React, { useState } from 'react';
import {
  useScreen,
  useUser,
  useClient,
  useErrors,
  tryAnotherMethod,
} from '@auth0/auth0-acul-react/mfa-passkey-not-available-error';

const MfaPasskeyNotAvailableErrorScreen: React.FC = () => {
  const screen = useScreen();
  const user = useUser();
  const client = useClient();
  const { hasError, errors } = useErrors();

  const texts = screen.texts ?? {};
  const [isLoading, setIsLoading] = useState(false);

  // Auth0's standard page offers "Try another method" only when the user has more than one type of factor.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  const handleTryAnotherMethod = async () => {
    setIsLoading(true);
    try {
      await tryAnotherMethod();
    } catch (error) {
      console.error('Try another method failed:', error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg shadow-md w-full max-w-sm p-8">
        {/* Client logo (if available) */}
        {client.logoUrl && (
          <div className="flex justify-center mb-6">
            <img src={client.logoUrl} alt={client.name ?? 'Logo'} className="h-12" />
          </div>
        )}

        {/* Error icon */}
        <div className="flex justify-center">
          <svg className="h-12 w-12 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="mt-4 text-2xl font-bold text-center text-gray-800">
          {texts.errorTitle ?? 'Passkeys are not available'}
        </h1>
        <p className="mt-2 text-sm text-center text-gray-600">
          {texts.errorDescription ?? "Your browser or device doesn't support passkeys. Use another method to continue."}
        </p>

        {/* Errors */}
        {hasError && (
          <div className="mt-4 text-red-600 text-center text-sm space-y-1" role="alert">
            {errors.map((err) => (
              <p key={err.id}>{err.message}</p>
            ))}
          </div>
        )}

        {/* Button */}
        {canTryAnotherMethod && (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleTryAnotherMethod}
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {texts.pickAuthenticatorText ?? 'Try another method'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MfaPasskeyNotAvailableErrorScreen;
```

### 2. How It Works

1.  **Imports**: We import the context hooks (`useScreen`, `useUser`, `useClient`, `useErrors`) and the screen action (`tryAnotherMethod`) from the dedicated `@auth0/auth0-acul-react/mfa-passkey-not-available-error` entry point. Importing it registers the screen, so no setup call is needed.
2.  **Hooks**:
    *   `useScreen()`: `screen.texts` holds the localized texts. The screen has no data of its own.
    *   `useUser()`: `user.enrolledFactors` lists the factor types the user enrolled. The example offers "Try another method" only when there is more than one, like Auth0's standard page.
    *   `useClient()`: provides the name and logo of the application.
    *   `useErrors()`: returns the errors Auth0 sent for this screen, plus the errors the SDK raised while submitting.
3.  **Try another method**: `tryAnotherMethod()` lets the user pick a different MFA method. Auth0 renders `mfa-login-options`. The action submits a form and the page navigates away on success, so the button stays disabled until the navigation happens, and is enabled again only if the submission fails.
