# Secretfill

Fill your `.env` and generate secrets in one page. Paste a `.env.example`, and the empty secrets get random values. Your comments, order, and quotes stay as they were.

**Use it at [secretfill.helix-code-labs.com](https://secretfill.helix-code-labs.com)**, or download `index.html` from the [latest release](https://github.com/pasaweez/secretfill/releases/latest) and open it on your own computer.

![The .env page with a sample file: made values are in colour, and three lines still need a value](docs/env.png)

## What it does

The **.env** page:

- fills names such as `JWT_SECRET`, `SESSION_SECRET`, and `DB_PASSWORD` when they are empty or hold a placeholder such as `change-me`
- leaves keys that come from a provider, such as `LINE_CHANNEL_SECRET`, and tells you to get them there
- warns when a database URL still has the old password in it
- lets you edit the file as a table or as text, then copy or download it

The **Values** page makes nine kinds at once: hex, Base64, Base64url, password, database password, passphrase, PIN, UUID v4, and UUID v7.

![The Values page with nine kinds of random value, each with a Copy button](docs/values.png)

## Is it safe to paste a secret here?

The page runs in your browser. It stores nothing, and the server only sends the file. Its Content Security Policy sets `connect-src 'none'`, so the browser blocks requests from its scripts.

Random values come from [`crypto.getRandomValues`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues). Letters and words are picked with rejection sampling, so each one has the same chance. The code is in [`src/core.js`](src/core.js).

Copied values go to your system clipboard, where other apps may read them. Nobody outside the project has audited the code.

## Run it

You need Python 3. The page has no packages to install.

```sh
python3 build.py
open dist/index.html
```

`open` is for macOS. On other systems, open `dist/index.html` in a browser.

To test, use Node.js:

```sh
python3 build.py && node test.mjs
```

You can pass your own `.env.example` files to `test.mjs`. It checks that each file comes back unchanged and prints counts, never values.

## The flaps

New values turn over like a split-flap board, about 80 ms a flap. The value is ready before the flaps stop, so you can copy it at once. If your device asks for reduced motion, the flaps do not run. The sound is off until you turn it on.

## Credits

- Passphrase words: [EFF long word list](https://www.eff.org/dice), CC BY
- Fonts: [Martian Mono](https://github.com/evilmartians/mono) and [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), under the SIL Open Font License in [`licenses/`](licenses)

The rest is under the [MIT License](LICENSE).
