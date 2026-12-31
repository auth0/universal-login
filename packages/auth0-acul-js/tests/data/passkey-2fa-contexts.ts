/**
 * Real `window.universal_login_context` payloads for the passkey (second factor) screens, as Universal Login sends
 * them to a custom page: generated from the server's ACUL context for each screen, with the screen's schema
 * validated in strict mode. The 43-character challenge is a fixed value, not a real challenge.
 * Keep these in sync with the server rather than editing them by hand.
 */
export const passkey2faContexts = {
  "challenge": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa-passkey"
    },
    "screen": {
      "data": {
        "passkey": {
          "public_key": {
            "challenge": "AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA",
            "allowCredentials": [
              {
                "type": "public-key",
                "id": "Y3JlZC0x",
                "transports": [
                  "internal",
                  "hybrid"
                ]
              },
              {
                "type": "public-key",
                "id": "Y3JlZC0y"
              }
            ]
          }
        },
        "show_remember_device": true
      },
      "name": "mfa-passkey-challenge"
    },
    "tenant": {
      "enabled_factors": [
        "passkey",
        "otp"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": true
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey",
        "otp"
      ]
    }
  },
  "challengeWithRpId": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa-passkey"
    },
    "screen": {
      "data": {
        "passkey": {
          "public_key": {
            "challenge": "AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA",
            "rpId": "login.example.com",
            "allowCredentials": [
              {
                "type": "public-key",
                "id": "Y3JlZC0x",
                "transports": [
                  "internal",
                  "hybrid"
                ]
              },
              {
                "type": "public-key",
                "id": "Y3JlZC0y"
              }
            ]
          }
        },
        "show_remember_device": false
      },
      "name": "mfa-passkey-challenge"
    },
    "tenant": {
      "enabled_factors": [
        "passkey"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": false
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey"
      ]
    }
  },
  "resetPasswordChallenge": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "reset-password"
    },
    "screen": {
      "data": {
        "passkey": {
          "public_key": {
            "challenge": "AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA",
            "allowCredentials": [
              {
                "type": "public-key",
                "id": "Y3JlZC0x",
                "transports": [
                  "internal",
                  "hybrid"
                ]
              },
              {
                "type": "public-key",
                "id": "Y3JlZC0y"
              }
            ]
          }
        },
        "show_remember_device": true
      },
      "name": "reset-password-mfa-passkey-challenge"
    },
    "tenant": {
      "enabled_factors": [
        "passkey",
        "otp"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": true
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey",
        "otp"
      ]
    }
  },
  "error": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa-passkey"
    },
    "screen": {
      "data": {
        "show_remember_device": true
      },
      "name": "mfa-passkey-error"
    },
    "tenant": {
      "enabled_factors": [
        "passkey",
        "otp"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": true
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey",
        "otp"
      ]
    }
  },
  "errorSingleFactor": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa-passkey"
    },
    "screen": {
      "data": {
        "show_remember_device": false
      },
      "name": "mfa-passkey-error"
    },
    "tenant": {
      "enabled_factors": [
        "passkey"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": false
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey"
      ]
    }
  },
  "notAvailable": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa-passkey"
    },
    "screen": {
      "data": {
        "show_remember_device": true
      },
      "name": "mfa-passkey-not-available-error"
    },
    "tenant": {
      "enabled_factors": [
        "passkey",
        "otp"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": true
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey",
        "otp"
      ]
    }
  },
  "notAvailableSingleFactor": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa-passkey"
    },
    "screen": {
      "data": {
        "show_remember_device": false
      },
      "name": "mfa-passkey-not-available-error"
    },
    "tenant": {
      "enabled_factors": [
        "passkey"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": false
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey"
      ]
    }
  },
  "loginOptions": {
    "client": {
      "id": "client123",
      "name": "My App"
    },
    "prompt": {
      "name": "mfa"
    },
    "screen": {
      "name": "mfa-login-options"
    },
    "tenant": {
      "enabled_factors": [
        "passkey",
        "otp"
      ],
      "mfa_options": {
        "pick_authenticator_enabled": true
      },
      "name": "tenant1"
    },
    "transaction": {
      "locale": "en",
      "locale_dir": "ltr",
      "state": "STATE_ABC"
    },
    "user": {
      "id": "auth0|abc123",
      "email": "a@example.com",
      "picture": "https://x/p.png",
      "enrolled_factors": [
        "passkey",
        "otp"
      ]
    }
  }
};
