# Nilesh Kowe · Portfolio

An AI/ML engineering portfolio with a project archive, case studies, and a browser-based engineering lab. The project illustrations and lab inputs are synthetic. They contain no customer captures or production data.

## Development

From the repository root:

```sh
npm ci
npm run dev
```

Use the development URL printed by Next.js. For a production-mode smoke check:

```sh
npm run lint
npm exec -- tsc --noEmit
npm run build
npm start -- --hostname 0.0.0.0 --port 3000
```

Geist and Geist Mono are served from `public/fonts` under the SIL Open Font License. Building does not require Google Fonts access.

## Contact configuration

The site links directly to the email address published in the résumé. The optional `POST /api/contact` integration accepts JSON with `name`, `email`, and `message`. Without `RESEND_API_KEY`, a valid request returns HTTP 503 and supplies the direct email address. A provider failure returns HTTP 502. The build does not require a key.

For production delivery, set `RESEND_API_KEY` through deployment secrets and set `RESEND_FROM_EMAIL` to a sender authorized by your Resend account. Use `RESEND_TO_EMAIL` to configure a different inbox if needed. Restrict API usage through your hosting platform if exposing a public form.
