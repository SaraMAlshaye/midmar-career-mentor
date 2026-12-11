# Backend setup

The mentor endpoint is a Vercel serverless function. It keeps the Gemini key, system prompt, and role knowledge base on the server.

## Required environment variables

- `GEMINI_API_KEY`: create a key in Google AI Studio and add it to Vercel Project Settings → Environment Variables.
- `GEMINI_MODEL`: optional; defaults to `gemini-3.8-flash`.

Never commit a real API key. The repository ignores local environment files; use `.env.local` for local development.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Put your own Gemini API key in `.env.local`.
3. Run `npm install`.
4. Run `npx vercel dev` and open the local URL it prints.

## Deployment

Deploy this repository through Vercel and add the environment variables before redeploying. The function is configured with a 30-second maximum duration. The frontend calls the same-origin `POST /api/mentor` endpoint.

## Request contract

```json
{
  "answers": {
    "skills": ["التحليل", "البرمجة"],
    "experience": ["مشاريع"],
    "story": "أحب تحليل بيانات المباريات..."
  }
}
```

The response preserves the existing `MentorResult` contract used by `src/lib/mentor.ts`: `status`, `closest_field`, and `roles`. Errors from Gemini return a safe `no_match` result; the API key and private prompt are never sent to the browser.

## Role knowledge base

The 20 role records in `api/_data/roles.json` are grouped into the five project fields. Source references and the evidence basis are documented in [ROLE_SOURCES.md](ROLE_SOURCES.md).
