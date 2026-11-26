# Encoix Password Security Analyzer

Encoix is a privacy-first password analysis and encryption tool. It estimates password strength, explains patterns that may make a password easier to guess, and encrypts text or files with a passphrase. Analysis and encryption run in your browser; the server only delivers the application.

> **Important:** Password strength scores and crack-time estimates are educational estimates, not guarantees. Never enter a password you currently use on an untrusted device or website.

## Features

- **Password analysis:** View an estimated strength rating, entropy, character composition, detected patterns, findings, and improvement suggestions.
- **Pattern explanations:** Identify common passwords, dictionary words, keyboard patterns, sequences, repetitions, and other recognizable structures.
- **Custom wordlists:** Load a local text file to include additional words in analysis. The file is read in the browser and is not uploaded.
- **Text encryption:** Encrypt and decrypt text with a passphrase. Encrypted text uses the `ENCOIX1.` prefix for easy identification and copying.
- **File encryption:** Encrypt and decrypt files up to 50 MB. Encrypted files use the `.encoix` extension; the original filename is not concealed.
- **Automatic clearing:** The page clears sensitive input fields after two minutes without activity and when it is closed. Browsers cannot guarantee secure erasure from memory.
- **No account or external service:** No registration, analytics, external fonts, or third-party runtime packages are required.

## Privacy and security

Encoix is designed so that passwords and encryption inputs remain in the browser:

- The password analyzer, custom wordlist handling, and encryption run client-side.
- The server provides only the page and a health endpoint. It has no password-analysis API and does not store or log passwords.
- The page's Content Security Policy blocks network connections. The server also sends restrictive security headers and does not cache page responses.
- Text and file encryption use the browser Web Crypto API: PBKDF2-HMAC-SHA-256 with 600,000 iterations to derive an AES-256-GCM key, with a fresh 16-byte salt and 12-byte IV for each encryption.
- AES-GCM detects modified ciphertext. If you lose the passphrase, the encrypted data cannot be recovered.

These safeguards do not protect against a compromised device, malicious browser extensions, an untrusted server or reverse proxy, or someone who can access your unlocked browser session. Use a trusted device and keep independent backups of important encrypted data.

## Requirements

- Node.js 20 or later
- A current browser with JavaScript and Web Crypto API support
- No third-party Node.js dependencies

Web Crypto requires a secure context: use `localhost` for local development and HTTPS for deployment.

## Run locally

From the project directory:

```powershell
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

The server binds to `127.0.0.1` by default, making it available only on the local machine. To change the port, set `PORT`:

```powershell
$env:PORT = "8080"
npm start
```

To listen on another network interface, set `HOST` explicitly. Only do this on a network you trust:

```powershell
$env:HOST = "0.0.0.0"
npm start
```

The server prints its listening address at startup. Stop it with **Ctrl+C**.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Serve the Encoix application |
| `GET` | `/encoix.html` | Serve the Encoix application |
| `GET` | `/healthz` | Return `{"status":"ok"}` when the server is running |

Other paths return `404`. Methods other than `GET` and `HEAD` are rejected. There is intentionally no API that receives passwords or encrypted content.

## Project layout

```text
.
├── encoix.html       # Self-contained browser application
├── server.mjs        # Node.js HTTP server
├── package.json      # Run scripts and Node.js requirement
└── test/
    └── server.test.mjs
```

The server reads `encoix.html` from the project root and calculates Content Security Policy hashes from its inline script and styles at startup. Keep the page self-contained, or update the server policy if you intentionally change how assets are loaded.

## Run tests

```powershell
npm test
```

The built-in Node.js test runner checks the page response, security headers, allowed routes, health endpoint, and `HEAD` behavior.

## Deployment

For a public deployment, place the application behind a correctly configured HTTPS reverse proxy. Configure the proxy to forward requests only to the intended server, preserve the security headers, and avoid logging sensitive request bodies. The app itself is deliberately small and does not include user accounts, a database, or password-processing endpoints.

## Limitations

- Strength and crack-time results are estimates based on detected patterns and assumed attack scenarios; actual attack costs vary.
- Only the first 512 characters are used for detailed pattern analysis. The input field accepts up to 1,024 characters.
- Custom wordlists are limited to 20 MB.
- Files larger than 50 MB are not accepted by the file encryption interface.
- Encrypted file metadata, including the original filename, is not hidden.
- Clipboard access and secure clearing are subject to browser behavior.
# Encoix-Password-Security-Analyzer
