# مِضمار | MIDMAR

**لكل مهارةٍ ميدان — Every skill has a place.**

مِضمار هو AI-powered career mentor يساعد المهتمين بدخول قطاع الرياضات الإلكترونية في السعودية على اكتشاف مسارات مهنية تناسب مهاراتهم وخبراتهم، مهما كان تخصصهم.

Developed as a team project for **هاكاثون نمكّن (Namken Hackathon)**، بهدف إبراز الفرص المهنية المتنوعة في esports beyond professional gaming.

## About the Project | عن المشروع

Many people are interested in working in esports, but are not sure what career opportunities exist or how their current skills can help them enter the industry.

مِضمار يقدم تجربة تفاعلية قصيرة تربط مهارات المستخدم واهتماماته بالمسارات المهنية المناسبة في قطاع الرياضات الإلكترونية، مع خطوات عملية تساعده يعرف من وين يبدأ.

## Key Features | المميزات

- Interactive questions to understand the user's skills, interests, and experience.
- Personalized career path recommendations in the esports industry.
- Clear explanations of why each role may fit the user.
- Practical first steps and project ideas to help users get started.
- Discovering career opportunities beyond becoming a professional player.

## Try Midmar | جرّب مِضمار

- **Live Platform:** https://midmar-career-mentor.vercel.app
- **Figma Design:** https://www.figma.com/design/ayDIH0v8vUp2VCF1uxJrrO
- **Needs Survey:** https://forms.gle/wh8xaQDRGfBTyQFu7

## Tech Stack | التقنيات المستخدمة

- React
- TypeScript
- TanStack Start
- Vite
- Tailwind CSS
- Vercel Serverless Functions
- Google Gemini API

## How It Works | آلية العمل

1. The user answers a short set of questions about their skills, experience, and interests.
2. The frontend sends the answers to the backend through `POST /api/mentor`.
3. The backend uses the answers and Midmar's career-role knowledge base to prepare recommendations.
4. Gemini helps generate relevant career suggestions.
5. The platform displays up to three suggested career paths with explanations and practical next steps.

## Project Structure | هيكل المشروع

- `src/` — Frontend interface and user experience.
- `api/` — Backend endpoint for the AI career mentor.
- `api/_data/roles.json` — Career roles knowledge base.
- `docs/` — Project, product, research, and build documentation.
- `assets/` — Brand identity, UI screens, and project visuals.

For more details, check the [Documentation Index](docs/README.md).

## Run Locally | تشغيل المشروع

Make sure Node.js is installed, then run:

```bash
npm install
npm run dev
```

For backend setup and local API testing, see [Backend Setup](docs/BACKEND_SETUP.md).

## Environment Variables | إعداد Gemini

The backend requires the following environment variable in Vercel:

- `GEMINI_API_KEY` — Your Google Gemini API key.

`GEMINI_MODEL` can optionally be used to select the model, if supported by the API configuration.

Keep API keys and environment files private. Never commit secrets to the repository.

## Team | فريق العمل

مِضمار is a collaborative team project developed by:

- **Rahma Rashid Alsharif** — Team Lead & Domain Specialist
- **Sara Mohammed Alshaye**
- **Othman Mohammed Alomairy**

This repository documents the team's work and project outcomes. It does not claim individual ownership of the entire project.

## Project Status | حالة المشروع

The repository includes the frontend, backend endpoint, and project documentation. The live AI experience still depends on configuring the Gemini API key in Vercel and confirming a successful deployment and end-to-end test.

## Privacy | الخصوصية

Only approved project materials and aggregated research findings should be shared publicly. Do not upload raw survey responses, personal contact details, private tester feedback, API keys, or environment files.
