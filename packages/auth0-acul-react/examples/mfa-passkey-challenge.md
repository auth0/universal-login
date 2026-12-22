# `mfa-passkey-challenge`

The `mfa-passkey-challenge` screen asks a user who enrolled a passkey to prove possession of it as a second factor. Auth0 renders it after `mfa-detect-browser-capabilities` reports that the browser supports WebAuthn, or when the user picks `passkey` on `mfa-login-options`. When the browser does not support WebAuthn, Auth0 renders `mfa-passkey-not-available-error` instead.

## ⚛️ React Example

This example demonstrates how to build a React component for the `mfa-passkey-challenge` screen.

### 1. Create the Component

Create a component file (e.g., `MfaPasskeyChallenge.tsx`) and add the following code:

```tsx
import React, { useState } from 'react';
import {
  useScreen,
  useUser,
  useClient,
  useErrors,
  continueWithPasskey,
  reportBrowserError,
  tryAnotherMethod,
} from '@auth0/auth0-acul-react/mfa-passkey-challenge';

const MfaPasskeyChallengeScreen: React.FC = () => {
  const screen = useScreen();
  const user = useUser();
  const client = useClient();
  const { hasError, errors } = useErrors();

  const texts = screen.texts ?? {};
  const [rememberDevice, setRememberDevice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Auth0's standard page offers "Try another method" only when the user has more than one type of factor.
  const canTryAnotherMethod = (user.enrolledFactors?.length ?? 0) > 1;

  const handleContinue = async () => {
    setIsLoading(true);
    try {
      // `rememberDevice` is only sent when Auth0 asks for the "Remember this device" checkbox.
      await continueWithPasskey(screen.data?.showRememberDevice ? { rememberDevice } : undefined);
      // A successful verification redirects the page, so the loading state is left on.
    } catch (error) {
      if (error instanceof DOMException) {
        // The user cancelled the prompt, it timed out, ... Let Auth0 render its error screen.
        await reportBrowserError({ error: { name: error.name, message: error.message } });
      } else {
        console.error('Passkey verification failed:', error);
        setIsLoading(false);
      }
    }
  };

  const handleTryAnotherMethod = async () => {
    try {
      await tryAnotherMethod();
    } catch (error) {
      console.error('Try another method failed:', error);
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

        {/* Title */}
        <h1 className="text-2xl font-bold text-center text-gray-800">
          {texts.title ?? 'Verify Your Identity'}
        </h1>
        <p className="mt-2 text-sm text-center text-gray-600">
          {texts.description ?? 'Use your passkey to continue.'}
        </p>

        {/* Errors */}
        {hasError && (
          <div className="mt-4 text-red-600 text-center text-sm space-y-1" role="alert">
            {errors.map((err) => (
              <p key={err.id}>{err.message}</p>
            ))}
          </div>
        )}

        {/* Remember device checkbox */}
        {screen.data?.showRememberDevice && (
          <div className="mt-4 flex items-center justify-center">
            <input
              id="rememberDevice"
              name="rememberDevice"
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="rememberDevice" className="ml-2 text-sm text-gray-700">
              {texts.rememberMeText ?? 'Remember this device for 30 days'}
            </label>
          </div>
        )}

        {/* Buttons */}
        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={handleContinue}
            disabled={isLoading || !screen.publicKey}
            className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {isLoading
              ? (texts.awaitingConfirmation ?? 'Waiting for your passkey…')
              : (texts.continueButtonText ?? 'Continue with a passkey')}
          </button>

          {canTryAnotherMethod && (
            <button
              type="button"
              onClick={handleTryAnotherMethod}
              className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {texts.pickAuthenticatorText ?? 'Try another method'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MfaPasskeyChallengeScreen;
```

### 2. How It Works

1.  **Imports**: We import the context hooks (`useScreen`, `useUser`, `useClient`, `useErrors`) and the screen actions (`continueWithPasskey`, `reportBrowserError`, `tryAnotherMethod`) from the dedicated `@auth0/auth0-acul-react/mfa-passkey-challenge` entry point. Importing it registers the screen, so no setup call is needed.
2.  **Hooks**:
    *   `useScreen()`: `screen.publicKey` holds the WebAuthn challenge that `continueWithPasskey()` uses, `screen.data?.showRememberDevice` says whether to offer the "Remember this device" checkbox, and `screen.texts` holds the localized texts.
    *   `useUser()`: `user.enrolledFactors` lists the factor types the user enrolled. The example offers "Try another method" only when there is more than one, like Auth0's standard page.
    *   `useClient()`: provides the name and logo of the application.
    *   `useErrors()`: returns the errors Auth0 sent for this screen, plus the errors the SDK raised while submitting. Render it instead of `transaction.errors`: it already includes them.
3.  **Starting the prompt**: `continueWithPasskey()` runs from a click handler, because some browsers require a user gesture before they show a passkey prompt. It asks the browser for a passkey assertion with the challenge in `screen.publicKey` and submits the result to Auth0. A successful verification redirects the page, so the loading state is not reset.
4.  **Remember this device**: `rememberDevice` is only sent when `screen.data.showRememberDevice` is `true`.
5.  **Browser failures**: if the browser API fails (the user cancels the prompt, it times out, ...), `continueWithPasskey()` rejects with a `DOMException` and nothing is submitted. The handler passes the `name` and `message` of the error to `reportBrowserError()`, so Auth0 renders the `mfa-passkey-error` screen, where the user can try again or pick another method. The React SDK writes an `Unhandled error` line to the console before it rethrows a `DOMException`: that is expected.
6.  **Verification failures**: if Auth0 cannot verify the passkey, it renders `mfa-passkey-error` itself, so there is nothing to catch for that case.
7.  **Try another method**: `tryAnotherMethod()` lets the user pick a different MFA method. Auth0 renders `mfa-login-options`.
