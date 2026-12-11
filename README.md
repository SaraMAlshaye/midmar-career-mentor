# مِضمار | Midmar Career Mentor

**لكل مهارةٍ ميدان — Every skill has a place.**

An Arabic AI career mentor that helps people explore career paths in Saudi Arabia's esports industry based on their skills, experience, and interests.

## Live project
- **Live prototype:** https://midmar-career-mentor.vercel.app
- **Figma:** https://www.figma.com/design/ayDIH0v8vUp2VCF1uxJrrO
- **Needs survey:** https://forms.gle/wh8xaQDRGfBTyQFu7

## What it does
Midmar guides users through five short questions about their background, skills, interests, experience, and preferred work context. It then presents up to three relevant esports career directions and practical first steps.

## Technology
- React + TypeScript
- TanStack Start / Vite
- Tailwind CSS
- Vercel serverless API
- Google Gemini (server-side)

## How the mentor works
1. The user selects up to three skills, their experience, and an optional story (maximum 500 characters).
2. The frontend sends the answers to `POST /api/mentor`.
3. The server sends the answers and private role knowledge base to Gemini.
4. The API validates the JSON response and allows only role IDs present in `api/_data/roles.json`.
5. The frontend displays three ranked roles and practical starting steps, or a no-match result.

## Project structure
- `src/` — application interface and user journey.
- `src/lib/mentor.ts` — frontend request contract and response types.
- `api/mentor.ts` — server-side Gemini endpoint.
- `api/_data/roles.json` — 20 esports career roles across five fields.
- `api/_data/system-prompt.ts` — private mentor instructions.
- `docs/` — project, product, research, brand, build, team, testing, and handoff documentation.
- `assets/` — location for approved project visuals and presentation assets.

## Documentation
- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Product scope and MVP](docs/PRODUCT_MVP.md)
- [Research and validation](docs/RESEARCH_AND_VALIDATION.md)
- [Brand guidelines](docs/BRAND_GUIDELINES.md)
- [Build notes](docs/BUILD_NOTES.md)
- [Team and prototype testing](docs/TEAM_AND_TESTING.md)
- [Asset index](docs/ASSET_INDEX.md)
- [Survey questions](docs/SURVEY_QUESTIONS.md)
- [Presentation outline](docs/PRESENTATION_OUTLINE.md)
- [Backend setup](docs/BACKEND_SETUP.md)
- [Role sources](docs/ROLE_SOURCES.md)

## Team
This is a collaborative team project. The team documented in the project materials is:
- **Rahma Rashid Alsharif** — team lead and domain specialist
- **Sara Mohammed Alshaye**
- **Othman Mohammed Alomairy**

This repository is maintained by Sara as a portfolio and project documentation space; it does not imply sole authorship of the team project.

## Research snapshot
The documented needs survey received 20 responses. Its recorded average usefulness rating for the proposed tool was 4.3/5. Two early prototype testers gave role-fit ratings averaging 3.75/5 and both said they would recommend the platform. More detail is available in [Research & Validation](docs/RESEARCH_AND_VALIDATION.md).

## Backend configuration
Set these in Vercel Project Settings → Environment Variables:
- `GEMINI_API_KEY` — required; create your own key in Google AI Studio.
- `GEMINI_MODEL` — optional; defaults to the model configured in the API.

Never commit a real API key. Keep secrets in Vercel or local environment files that are excluded from Git.

## Local development
```sh
npm install
npm run dev
```

For local API testing, follow [Backend setup](docs/BACKEND_SETUP.md) and use `npx vercel dev`.

## Deployment status
The frontend and server-side mentor endpoint are committed in this repository. The live AI service still requires the Gemini environment variable in Vercel and a successful deployment using this repository. The backend has not been described as live until that deployment and an end-to-end test are confirmed.

## Privacy
Raw survey responses, contact details, and private tester messages are not published here. Only aggregated research findings and approved project materials should be shared.
