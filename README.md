# Secretfill

Paste a `.env.example`, and Secretfill puts random values in the empty secrets.

It is a free web page. It needs no account, and your file never leaves the browser.

**[Open Secretfill](https://secretfill.helix-code-labs.com)**

<p align="center">
  <a href="https://secretfill.helix-code-labs.com"><img src="docs/showcase/phone.gif" width="300" alt="On a phone: paste a .env file, watch two secrets fill in, and copy the file. Then open the Values page, generate new values, and copy a password."></a>
</p>

## Fill a `.env` file

- Secretfill fills names such as `JWT_SECRET` and `DB_PASSWORD` when they are empty or hold a placeholder such as `change-me`.
- It leaves a key such as `LINE_CHANNEL_SECRET` empty, because the provider gives you that one. A note on the line says so.
- It warns you when a database URL still has the old password.
- You can edit the file as a table or as text. Your comments, line order, and quotes stay the same.

The clip above shows it on a phone. This is the same page on a computer.

<a href="https://secretfill.helix-code-labs.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/env-dark.png">
    <img src="docs/showcase/env-light.png" alt="A sample .env file in Secretfill. Three passwords and two keys have new random values. A note under MONGO_URL says that its password must match the new one.">
  </picture>
</a>

## Make one secret

The Values page makes nine kinds of value at once. You can change the length of every kind except the UUIDs.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/values-dark.png">
  <img src="docs/showcase/values-light.png" alt="The Values page: hex, passphrase, password, Base64url, PIN, database password, Base64, UUID v4, and UUID v7, each with a Copy button.">
</picture>

New values turn over like the letters on a split-flap board. You can copy a value before its letters stop. If your device asks for reduced motion, they do not turn. The sound is off until you press the speaker button.

## Is it safe to paste a secret here?

- The server only sends the page. The page makes every value in your browser and saves nothing.
- Its Content Security Policy has `connect-src 'none'`, so the browser blocks network requests from its scripts.
- Random values come from [`crypto.getRandomValues`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues). [`src/core.js`](src/core.js) uses rejection sampling, so every letter and word has the same chance.
- A copied value goes to your clipboard, where other apps may read it.
- Nobody outside the project has audited the code.

To use it offline, download `index.html` from the [latest release](https://github.com/pasaweez/secretfill/releases/latest) and open it in a browser.

## Build it

You need Python 3 to build the page and Node.js to test it. Neither step installs a package.

```sh
python3 build.py
node test.mjs
```

The build writes one file, `dist/index.html`. To test your own example files, add their paths after `test.mjs`. The test checks that each file comes back unchanged. It prints counts and never values.

| Path | What |
|---|---|
| `src/core.js` | Reads and writes `.env` files, picks the kind of each secret, and makes the values |
| `src/page.html` | The page, its styles, and the motion |
| `build.py` | Joins the files and stops if a text color is hard to read |
| `docs/showcase/record.mjs` | Makes the pictures and the clip on this page |

## License

[MIT](LICENSE). The passphrase words are the [EFF long word list](https://www.eff.org/dice), CC BY. The fonts are [Martian Mono](https://github.com/evilmartians/mono) and [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), under the [SIL Open Font License](licenses).
