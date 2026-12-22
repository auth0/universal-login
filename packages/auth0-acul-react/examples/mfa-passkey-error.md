# `mfa-passkey-error`

The `mfa-passkey-error` screen is shown when the passkey challenge did not succeed: the browser failed or the user cancelled (reported with `reportBrowserError()` on the challenge screen), or Auth0 could not verify the passkey. The screen never says why, so `screen.data` carries no error type. From here the user can start a new passkey challenge or pick another MFA method.

## ⚛️ React Example

This example demonstrates how to build a React component for the `mfa-passkey-error` screen.

### 1. Create the Component

Create a component file (e.g., `MfaPasskeyError.tsx`) and add the following code:

```tsx
import React, { useState } from 'react';
import {
  useScreen,
  useUser,
  useClient,
  useErrors,
  tryAgain,
  tryAnotherMethod,
} from '@auth0/auth0-acul-react/mfa-passkey-error';

const MfaPasskeyErrorScreen: React.FC = () => {
  const screen = useScreen();
  const user = useUser();
  const client = useClient();
  const { hasError, errors } = useErrors();

  const texts = screen.texts ?? {};
  const [isLoading, setIsLoading] = useState(false);

  // Auth0's standard page offers "Try another method" only when the user has more than one type of factor.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  const handleTryAgain = async () => {
    setIsLoading(true);
    try {
      await tryAgain();
      // Auth0 creates a new challenge and renders the passkey challenge screen again.
    } catch (error) {
      console.error('Try again failed:', error);
      setIsLoading(false);
    }
  };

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
          <svg className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="mt-4 text-2xl font-bold text-center text-gray-800">
          {texts.errorTitle ?? "We couldn't verify your passkey"}
        </h1>
        <p className="mt-2 text-sm text-center text-gray-600">
          {canTryAnotherMethod
            ? (texts.description ?? 'Try again, or use another method.')
            : (texts.descriptionNoOtherMethod ?? 'Try again.')}
        </p>

        {/* Errors */}
        {hasError && (
          <div className="mt-4 text-red-600 text-center text-sm space-y-1" role="alert">
            {errors.map((err) => (
              <p key={err.id}>{err.message}</p>
            ))}
          </div>
        )}

        {/* Buttons */}
        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={handleTryAgain}
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {texts.tryAgainLinkText ?? 'Try again'}
          </button>

          {canTryAnotherMethod && (
            <button
              type="button"
              onClick={handleTryAnotherMethod}
              disabled={isLoading}
              className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {texts.pickAuthenticatorText ?? 'Try another method'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MfaPasskeyErrorScreen;
```

### 2. How It Works

1.  **Imports**: We import the context hooks (`useScreen`, `useUser`, `useClient`, `useErrors`) and the screen actions (`tryAgain`, `tryAnotherMethod`) from the dedicated `@auth0/auth0-acul-react/mfa-passkey-error` entry point. Importing it registers the screen, so no setup call is needed.
2.  **Hooks**:
    *   `useScreen()`: `screen.texts` holds the localized texts. The screen has no data of its own, so there is nothing to read from `screen.data`.
    *   `useUser()`: `user.enrolledFactors` lists the factor types the user enrolled. The example offers "Try another method" only when there is more than one, like Auth0's standard page.
    *   `useClient()`: provides the name and logo of the application.
    *   `useErrors()`: returns the errors Auth0 sent for this screen, plus the errors the SDK raised while submitting.
3.  **Try again**: `tryAgain()` asks Auth0 for a new passkey challenge. Auth0 renders the passkey challenge screen again, where the user can use the passkey once more. The screen posts to its own Auth0 endpoint, which the SDK handles.
4.  **Try another method**: `tryAnotherMethod()` lets the user pick a different MFA method. Auth0 renders `mfa-login-options`.
5.  **Loading state**: both actions submit a form and the page navigates away on success, so the buttons stay disabled until the navigation happens, and are enabled again only if the submission fails.
