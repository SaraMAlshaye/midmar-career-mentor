import roles from "./_data/roles.json";
import { SYSTEM_PROMPT } from "./_data/system-prompt";

type Answers = { skills: string[]; experience: string[]; story: string };
type ApiRole = {
  id: string;
  name_ar: string;
  match: number;
  skills: string[];
  why: string;
  plan: { title: string; detail: string; time: string }[];
};
type MentorResult = { status: "ok" | "no_match"; closest_field: string | null; roles: ApiRole[] };
type VercelRequest = { method?: string; body?: unknown };
type VercelResponse = {
  status(code: number): VercelResponse;
  json(payload: unknown): void;
  setHeader(name: string, value: string): void;
};

const ROLE_LIST = roles as Array<{
  id: string; name_ar: string; field: string; summary: string;
  suitable_majors: string[]; core_skills: string[]; fits_backgrounds: string[];
  signals: string[]; first_steps: { title: string; detail: string; time: string }[];
}>;
const FIELDS = [...new Set(ROLE_LIST.map((role) => role.field))];
const ALLOWED_SKILLS = ["التنظيم والتخطيط", "التواصل", "الكتابة", "التحليل", "التصميم", "البرمجة", "التفاوض", "أخرى"];
const ALLOWED_EXPERIENCE = ["مشاريع", "ما عندي خبرة للحين", "أخرى", "تطوع", "تدريب"];
const NO_MATCH: MentorResult = { status: "no_match", roles: [], closest_field: null };

const responseSchema = {
  type: "OBJECT",
  properties: {
    status: { type: "STRING", enum: ["ok", "no_match"] },
    closest_field: { type: "STRING", nullable: true, enum: FIELDS },
    roles: {
      type: "ARRAY",
      maxItems: 3,
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING", enum: ROLE_LIST.map((role) => role.id) },
          name_ar: { type: "STRING" },
          match: { type: "NUMBER", minimum: 0, maximum: 100 },
          skills: { type: "ARRAY", items: { type: "STRING" }, maxItems: 4 },
          why: { type: "STRING" },
          plan: {
            type: "ARRAY",
            minItems: 3,
            maxItems: 5,
            items: {
              type: "OBJECT",
              properties: {
                title: { type: "STRING" },
                detail: { type: "STRING" },
                time: { type: "STRING" }
              },
              required: ["title", "detail", "time"]
            }
          }
        },
        required: ["id", "name_ar", "match", "skills", "why", "plan"]
      }
    }
  },
  required: ["status", "closest_field", "roles"]
};

function noMatch(closestField: string | null = null): MentorResult {
  return { status: "no_match", roles: [], closest_field: FIELDS.includes(closestField ?? "") ? closestField : null };
}

function validateAnswers(value: unknown): Answers | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (!Array.isArray(input.skills) || !Array.isArray(input.experience) || typeof input.story !== "string") return null;
  if (input.skills.length > 3 || input.experience.length > 5 || input.story.length > 500) return null;
  if (!input.skills.every((item) => typeof item === "string" && ALLOWED_SKILLS.includes(item))) return null;
  if (!input.experience.every((item) => typeof item === "string" && ALLOWED_EXPERIENCE.includes(item))) return null;
  if (input.experience.includes("ما عندي خبرة للحين") && input.experience.length > 1) return null;
  return { skills: input.skills as string[], experience: input.experience as string[], story: input.story.trim() };
}

function validateModelResult(value: unknown): MentorResult | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const closest = typeof data.closest_field === "string" && FIELDS.includes(data.closest_field) ? data.closest_field : null;
  if (data.status === "no_match") return noMatch(closest);
  if (data.status !== "ok" || !Array.isArray(data.roles) || data.roles.length !== 3) return null;

  const seen = new Set<string>();
  const cleanRoles: ApiRole[] = [];
  for (const item of data.roles) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const role = item as Record<string, unknown>;
    const source = ROLE_LIST.find((entry) => entry.id === role.id);
    if (!source || seen.has(source.id)) return null;
    if (typeof role.match !== "number" || !Number.isFinite(role.match) || role.match < 0 || role.match > 100) return null;
    if (!Array.isArray(role.skills) || !role.skills.every((skill) => typeof skill === "string")) return null;
    if (typeof role.why !== "string" || !role.why.trim()) return null;
    if (!Array.isArray(role.plan) || role.plan.length < 3 || role.plan.length > 5) return null;
    const plan = role.plan.map((step) => {
      if (!step || typeof step !== "object" || Array.isArray(step)) throw new Error("Invalid plan step");
      const current = step as Record<string, unknown>;
      if (typeof current.title !== "string" || typeof current.detail !== "string" || typeof current.time !== "string") throw new Error("Invalid plan fields");
      return { title: current.title, detail: current.detail, time: current.time };
    });
    seen.add(source.id);
    cleanRoles.push({
      id: source.id,
      name_ar: source.name_ar,
      match: Math.round(role.match),
      skills: (role.skills as string[]).slice(0, 4),
      why: role.why.trim(),
      plan
    });
  }
  if (cleanRoles[0].match < 50) return noMatch(closest);
  return { status: "ok", closest_field: null, roles: cleanRoles };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const answers = validateAnswers((req.body as Record<string, unknown> | undefined)?.answers);
  if (!answers) return res.status(200).json(NO_MATCH);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured");
    return res.status(200).json(NO_MATCH);
  }

  try {
    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{
          role: "user",
          parts: [{ text: JSON.stringify({ knowledge_base: ROLE_LIST, answers }) }]
        }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: "application/json",
          responseSchema
        }
      })
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini request failed", response.status, detail.slice(0, 500));
      return res.status(200).json(NO_MATCH);
    }

    const payload = await response.json() as {
      candidates?: { content?: { parts?: { text?: string }[] }[] }[];
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
    if (!text) return res.status(200).json(NO_MATCH);

    const parsed = JSON.parse(text) as unknown;
    const result = validateModelResult(parsed);
    return res.status(200).json(result ?? NO_MATCH);
  } catch (error) {
    console.error("Mentor API error", error);
    return res.status(200).json(NO_MATCH);
  }
}
