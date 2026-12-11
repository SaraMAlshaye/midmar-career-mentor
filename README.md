# مِضمار | Midmar Career Mentor

An Arabic AI career mentor that helps people explore career paths in Saudi Arabia's esports industry based on their skills and experience.

**Tagline:** لكل مهارةٍ ميدان

## Live prototype
https://midmar-career-mentor.vercel.app

## Stack
- React + TypeScript
- TanStack Start / Vite
- Tailwind CSS
- Vercel serverless API
- Google Gemini Flash (server-side)

## How the mentor works
1. The user selects up to three skills, their experience, and an optional story (maximum 500 characters).
2. The frontend sends the answers to `POST /api/mentor`.
3. The server sends the answers and private role knowledge base to Gemini.
4. The API validates the JSON response and allows only role IDs present in `api/_data/roles.json`.
5. The frontend displays three ranked roles and practical starting steps, or a no-match result.

## Project structure
- `src/lib/mentor.ts` — frontend request contract and response types.
- `src/components/midmar/mentor-journey.tsx` — user journey and result presentation.
- `api/mentor.ts` — server-only Gemini endpoint.
- `api/_data/roles.json` — 20 esports career roles across five fields.
- `api/_data/system-prompt.ts` — private mentor instructions bundled with the server function.
- `api/_data/system-prompt.md` — readable copy of the private prompt for maintainers.
- `docs/ROLE_SOURCES.md` — evidence and references for the role taxonomy.
- `docs/BACKEND_SETUP.md` — local setup and deployment instructions.

## Environment variables
Set these in Vercel Project Settings → Environment Variables. For local development, use `.env.local`.

- `GEMINI_API_KEY` — required; create your own key in Google AI Studio.
- `GEMINI_MODEL` — optional; defaults to `gemini-3.8-flash`.

Never commit a real API key. `.env.local` and other local environment files are ignored by Git.

## Local development
```sh
npm install
npm run dev
```

For the Vercel function locally, follow [Backend setup](docs/BACKEND_SETUP.md) and run `npx vercel dev`.

## Important
The backend source is committed, but the live deployment still needs the Gemini environment variable and a Vercel deployment that uses this repository. The API key, system prompt, and role knowledge base must remain server-side.
