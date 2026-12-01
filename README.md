<div align="center">

# 🔐 Encoix Password Security Analyzer!

**A privacy-first password analyzer and encryption tool that runs entirely in your browser.**

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2020-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)](test/server.test.mjs)
[![Encryption](https://img.shields.io/badge/encryption-AES--256--GCM-blue)](#-cryptography)
[![Privacy](https://img.shields.io/badge/privacy-client--side%20only-informational)](#-privacy--security)

[Features](#-features) · [Quick Start](#-quick-start) · [Privacy & Security](#-privacy--security) · [Cryptography](#-cryptography) · [Deployment](#-deployment) · [Limitations](#-limitations)

</div>

---

## 📖 Overview

Encoix answers the question *"How guessable is your password?"* It estimates strength, explains the patterns that make a password easier to crack, and lets you encrypt text or files with a passphrase, all without your data ever leaving the page.

The application is a single self-contained HTML file served by a tiny, dependency-free Node.js server. There is no database, no account system, no analytics, and no API that receives passwords.

> [!IMPORTANT]
> Strength scores and crack-time figures are **educational estimates, not guarantees**. Never type a password you currently use into an untrusted device or website.

## ✨ Features

### Password analysis
- **Strength rating** with estimated entropy, length, and character-type breakdown
- **Pattern detection** for common passwords, dictionary words, keyboard walks, sequences, repetitions, and dates or years
- **Plain-language findings** and concrete suggestions for improvement
- **Time-to-crack estimates** across four attack scenarios:

  | Scenario | Assumed guess rate |
  | --- | --- |
  | Online login, throttled | 100 guesses per hour |
  | Online login, no limit | 10 guesses per second |
  | Offline, slow hash (bcrypt, Argon2) | 10,000 per second |
  | Offline, fast hash (MD5, SHA-1) | 10 billion per second |

- **Custom wordlists:** load a local text file (up to 20 MB) to include your own words in the analysis. It is read in the browser and never uploaded.

### Encryption
- **Text encryption:** encrypt and decrypt messages with a passphrase. Output is prefixed with `ENCOIX1.` for easy identification and copying.
- **File encryption:** encrypt and decrypt files up to 50 MB. Encrypted files use the `.encoix` extension.

### Built for privacy
- **Automatic clearing:** sensitive fields are cleared after two minutes of inactivity and when the page is closed
- **Zero third-party code:** no external fonts, scripts, analytics, or runtime packages
- **No account required**

## 🚀 Quick Start

### Requirements

- [Node.js](https://nodejs.org/) 20 or later
- A current browser with JavaScript and Web Crypto API support

There are no packages to install. The project has zero third-party dependencies.

### Run locally

```bash
git clone https://github.com/rushyaayt/Encoix-Password-Security-Analyzer.git
cd Encoix-Password-Security-Analyzer
npm start
```

Then open **http://127.0.0.1:3000** in your browser.

> Web Crypto requires a secure context. Use `localhost` for local development and HTTPS for any deployment.

### Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port to listen on (integer from 1 to 65535) |
| `HOST` | `127.0.0.1` | Interface to bind. The default is reachable only from your machine. |

<details>
<summary><b>Examples for macOS/Linux and Windows</b></summary>

**macOS / Linux**
```bash
PORT=8080 npm start
```

**Windows (PowerShell)**
```powershell
$env:PORT = "8080"
npm start
```

Only set `HOST=0.0.0.0` on a network you trust, since it exposes the server to other devices.

</details>

Stop the server with **Ctrl+C**. It shuts down gracefully on `SIGINT` and `SIGTERM`.

## 🛡️ Privacy & Security

Encoix is designed so that passwords and encryption inputs stay in the browser.

- **Client-side only:** password analysis, wordlist handling, and encryption all run in the page.
- **Minimal server:** it serves the page and a health endpoint. It has no password-analysis API and does not store or log passwords.
- **Strict Content Security Policy:** `connect-src 'none'` blocks all network requests from the page. Script and style hashes are computed from the inline code at startup, so only the shipped code can run.
- **Hardened headers:** the server also sends `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and a restrictive `Permissions-Policy`. Responses use `Cache-Control: no-store`.
- **Tamper detection:** AES-GCM authenticates ciphertext, so modified data fails to decrypt.

**What this does not protect against:** a compromised device, malicious browser extensions, an untrusted server or reverse proxy, or someone with access to your unlocked browser session. Use a trusted device and keep independent backups of important encrypted data. **If you lose the passphrase, the data cannot be recovered.**

## 🔑 Cryptography

| Component | Detail |
| --- | --- |
| Implementation | Browser Web Crypto API (`SubtleCrypto`) |
| Key derivation | PBKDF2-HMAC-SHA-256, 600,000 iterations |
| Cipher | AES-256-GCM |
| Salt | Fresh random 16 bytes per encryption |
| IV / nonce | Fresh random 12 bytes per encryption |
| Passphrase handling | Unicode NFKC normalization |
| Authenticated data | Format identifier `ENCOIX1` bound into the GCM tag |

## 🌐 Routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Serve the Encoix application |
| `GET` | `/encoix.html` | Serve the Encoix application |
| `GET` | `/healthz` | Returns `{"status":"ok"}` when the server is running |

Other paths return `404`. Methods other than `GET` and `HEAD` return `405`. There is intentionally no endpoint that receives passwords or encrypted content.

## 🗂️ Project Structure

```text
.
├── encoix.html          # Self-contained browser application (UI, analyzer, crypto)
├── server.mjs           # Node.js static server with security headers
├── package.json         # Scripts and Node.js engine requirement
└── test/
    └── server.test.mjs  # Server and security-header tests
```

The server reads `encoix.html` at startup and computes CSP hashes from its inline script and style blocks. If you change how assets are loaded, for example by adding external files, update the server's policy to match.

## 🧪 Testing

```bash
npm test
```

Uses the built-in Node.js test runner (no extra tooling). The suite verifies:

- The page is served with the expected security headers
- CSP hashes match the inline scripts and styles in the served page
- The health endpoint works and no password-analysis API exists
- Unknown paths return `404`
- `HEAD` requests return correct headers with no body

## ☁️ Deployment

For a public deployment, run Encoix behind a correctly configured **HTTPS reverse proxy**. The proxy should:

- Forward requests only to the intended server
- Preserve the application's security headers
- Avoid logging sensitive request bodies

The app is deliberately small: no user accounts, no database, and no password-processing endpoints.

## ⚠️ Limitations

- Strength and crack-time results are estimates based on detected patterns and assumed attack scenarios. Real attack costs vary.
- The input field accepts up to 1,024 characters, but only the first 512 are used for detailed pattern analysis.
- Custom wordlists are limited to 20 MB, and files for encryption to 50 MB.
- Encrypted file metadata, including the original filename, is **not** hidden.
- Clipboard access and secure memory clearing are subject to browser behavior and cannot be guaranteed.

## 🤝 Contributing

Contributions, bug reports, and suggestions are welcome. To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Run `npm test` to confirm everything passes
4. Commit your changes and open a pull request

Please report security issues privately to the maintainer rather than in a public issue.

## 📄 License

No license file is currently included in this repository. Add a `LICENSE` file (for example, MIT) to specify how others may use the project.

---

<div align="center">

**Built with privacy in mind. Your passwords never leave your browser.**

</div>
