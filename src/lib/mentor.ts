export type Answers = { skills: string[]; experience: string[]; story: string };
export type Role = {
  id: string;
  name_ar: string;
  match: number;
  skills: string[];
  why: string;
  plan: { title: string; detail: string; time: string }[];
};
export type MentorResult = {
  status: "ok" | "no_match";
  closest_field: string | null;
  roles: Role[];
};

export const SKILLS = ["التنظيم والتخطيط", "التواصل", "الكتابة", "التحليل", "التصميم", "البرمجة", "التفاوض", "أخرى"];
export const EXPERIENCES = ["مشاريع", "ما عندي خبرة للحين", "أخرى", "تطوع", "تدريب"];
export const MAX_STORY_LENGTH = 500;
export const ANALYSIS_TIMEOUT = 25_000;

export function emptyAnswers(): Answers {
  return { skills: [], experience: [], story: "" };
}

export function toggleSkill(selected: string[], skill: string): string[] {
  if (selected.includes(skill)) return selected.filter((item) => item !== skill);
  return selected.length < 3 ? [...selected, skill] : selected;
}

export function toggleExperience(selected: string[], experience: string): string[] {
  if (selected.includes(experience)) return selected.filter((item) => item !== experience);
  if (experience === "ما عندي خبرة للحين") return [experience];
  return [...selected.filter((item) => item !== "ما عندي خبرة للحين"), experience];
}

export async function getResult(answers: Answers): Promise<MentorResult> {
  if (answers.story.length > MAX_STORY_LENGTH) {
    throw new Error("Story exceeds the 500 character limit");
  }

  const response = await fetch("/api/mentor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers })
  });

  if (!response.ok) {
    throw new Error(`Mentor API returned ${response.status}`);
  }

  const result = await response.json() as MentorResult;
  if (
    !result ||
    (result.status !== "ok" && result.status !== "no_match") ||
    !Array.isArray(result.roles) ||
    (result.status === "ok" && result.roles.length !== 3)
  ) {
    throw new Error("Mentor API returned an invalid response");
  }
  return result;
}
