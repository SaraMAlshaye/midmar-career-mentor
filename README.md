# مِضمار | MIDMAR
### لكل مهارةٍ ميدان · Every skill has a place

مرشد مهني ذكي يساعد المهتمين بدخول قطاع الرياضات الإلكترونية في المملكة على اكتشاف مسارات مهنية تناسب مهاراتهم وخبراتهم، مهما كان تخصصهم.

Midmar is a collaborative project exploring how people from different academic and professional backgrounds can find meaningful career paths in Saudi Arabia's esports industry.

---

## Explore the project

| Resource | Link |
| --- | --- |
| **Live prototype** | [midmar-career-mentor.vercel.app](https://midmar-career-mentor.vercel.app) |
| **Figma design** | [Open the Figma file](https://www.figma.com/design/ayDIH0v8vUp2VCF1uxJrrO) |
| **Needs survey** | [Open the survey](https://forms.gle/wh8xaQDRGfBTyQFu7) |

## At a glance

- **Purpose:** Career discovery for Saudi Arabia's esports ecosystem.
- **Experience:** A short guided questionnaire followed by tailored career-role suggestions.
- **Output:** Up to three relevant roles with explanations and practical starting steps.
- **Audience:** Students, graduates, and professionals exploring esports careers beyond professional gameplay.

## How it works

1. The user shares relevant skills, experience, and a short optional background story.
2. The frontend sends the answers to `POST /api/mentor`.
3. The server combines the answers with Midmar's curated role knowledge base and requests recommendations from Gemini.
4. The API validates the response against the role IDs in `api/_data/roles.json`.
5. The interface presents the suggested career directions and practical next steps.

## Repository map

```text
midmar-career-mentor/
├── api/
│   ├── _data/
│   │   ├── roles.json
│   │   └── system-prompt.ts
│   └── mentor.ts
├── assets/
│   ├── 01-brand/
│   ├── 02-ui/
│   ├── 03-demo/
│   ├── 05-testing/
│   └── README.md
├── docs/
│   ├── README.md
│   ├── PROJECT_OVERVIEW.md
│   ├── PRODUCT_MVP.md
│   ├── RESEARCH_AND_VALIDATION.md
│   ├── BRAND_GUIDELINES.md
│   ├── BUILD_NOTES.md
│   ├── TEAM_AND_TESTING.md
│   ├── ASSET_INDEX.md
│   ├── SURVEY_QUESTIONS.md
│   ├── PRESENTATION_OUTLINE.md
│   ├── BACKEND_SETUP.md
│   └── ROLE_SOURCES.md
├── src/
│   └── Application frontend and user experience
├── package.json
├── vercel.json
└── README.md
```

The folders above describe the intended organization; only files actually committed to GitHub are present. See [the documentation index](docs/README.md) and [asset index](docs/ASSET_INDEX.md).

## Documentation

| Document | What it covers |
| --- | --- |
| [Project Overview](docs/PROJECT_OVERVIEW.md) | Idea, problem, audience, solution, and team |
| [Product & MVP](docs/PRODUCT_MVP.md) | Product scope and user journey |
| [Research & Validation](docs/RESEARCH_AND_VALIDATION.md) | Survey findings and early feedback |
| [Brand Guidelines](docs/BRAND_GUIDELINES.md) | Brand identity and visual direction |
| [Build Notes](docs/BUILD_NOTES.md) | Original build brief and implementation handoff |
| [Team & Testing](docs/TEAM_AND_TESTING.md) | Team context and prototype testing |
| [Backend Setup](docs/BACKEND_SETUP.md) | API configuration and local testing |
| [Role Sources](docs/ROLE_SOURCES.md) | References behind the career-role knowledge base |
| [Survey Questions](docs/SURVEY_QUESTIONS.md) | Needs-survey questions |
| [Presentation Outline](docs/PRESENTATION_OUTLINE.md) | Presentation structure |
| [Asset Index](docs/ASSET_INDEX.md) | Visual assets and upload organization |

## Technology

- React and TypeScript
- TanStack Start and Vite
- Tailwind CSS
- Vercel serverless API
- Google Gemini (server-side integration)

## Run locally

```bash
npm install
npm run dev
```

For local API testing, follow [Backend Setup](docs/BACKEND_SETUP.md) and use the documented Vercel development workflow.

## Deployment and configuration

The repository contains the frontend and server-side mentor endpoint. A working live AI flow depends on configuring `GEMINI_API_KEY` in Vercel and confirming a successful deployment and end-to-end test from this repository.

- `GEMINI_API_KEY` — required server-side secret.
- `GEMINI_MODEL` — optional model override, if supported by the API configuration.

Never commit API keys, `.env` files, or other secrets.

## Team & ownership

Midmar is a **team project**. The team identified in the project materials is:

- **Rahma Rashid Alsharif** — Team Lead & Domain Specialist
- **Sara Mohammed Alshaye**
- **Othman Mohammed Alomairy**

This repository is maintained by Sara as a project and portfolio record. It does not claim that the collaborative work was created by one person.

## Research snapshot

The project materials report 20 needs-survey responses and an average usefulness rating of 4.3/5. Early prototype feedback is summarized in [Research & Validation](docs/RESEARCH_AND_VALIDATION.md). These are early validation signals, not evidence of a large-scale evaluation.

## Privacy

Publish only approved project materials and aggregated findings. Do not commit raw survey responses, contact details, private tester messages, API keys, or environment files.
