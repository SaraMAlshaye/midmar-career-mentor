import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Circle, Download, Info, Moon, Share2, Sun } from "lucide-react";
import { toBlob } from "html-to-image";
import { Button } from "@/components/ui/button";
import { FEEDBACK_URL } from "@/config";
import {
  ANALYSIS_TIMEOUT, EXPERIENCES, MAX_STORY_LENGTH, SKILLS,
  emptyAnswers, getResult, toggleExperience, toggleSkill,
  type MentorResult, type Role,
} from "@/lib/mentor";
import { Brand, BrandMark } from "./brand";

type Screen = "splash" | "welcome" | "skills" | "experience" | "analysis" | "result" | "plan" | "no-match" | "share";
type Theme = "system" | "light" | "dark";
const arabicNumber = (number: number) => number.toLocaleString("ar-SA");

const ROLE_METADATA: Record<string, { field: string; summary: string }> = {
  "graphic-designer": { field: "الإبداع والمحتوى", summary: "يصمم هويات الفرق والبطولات والمواد البصرية مثل بوسترات المباريات وبطاقات النتائج." },
  "video-editor": { field: "الإبداع والمحتوى", summary: "يحوّل لقطات المباريات والمقابلات والفعاليات إلى مقاطع قصيرة ومحتوى مرئي." },
  "content-creator": { field: "الإبداع والمحتوى", summary: "يبتكر أفكاراً وسيناريوهات ومحتوى يعرّف الجمهور بالفرق والألعاب والبطولات." },
  "motion-designer": { field: "الإبداع والمحتوى", summary: "يصمم الرسوم المتحركة والعناوين والانتقالات المستخدمة في البث ومقاطع الفرق." },
  "shoutcaster": { field: "البث والتعليق", summary: "يصف مجريات المباراة مباشرة ويشرح اللحظات الحاسمة للجمهور بأسلوب واضح وحيوي." },
  "esports-host": { field: "البث والتعليق", summary: "يقدم فقرات البطولات والمقابلات والإعلانات المباشرة ويربط بين الجمهور والضيوف." },
  "broadcast-producer": { field: "البث والتعليق", summary: "ينسق عناصر البث من الجدول والفقرات والطاقم إلى جودة تنفيذ العرض المباشر." },
  "observer": { field: "البث والتعليق", summary: "يتابع منظور اللعب ويختار اللقطات والزوايا التي تساعد الجمهور على فهم مجريات المنافسة." },
  "esports-coach": { field: "الأداء والفرق", summary: "يساعد اللاعبين على تطوير الأداء والتواصل والانضباط والاستعداد للمنافسات." },
  "team-analyst": { field: "الأداء والفرق", summary: "يدرس بيانات المباريات واللقطات لاستخراج الأنماط ونقاط القوة والضعف التي تدعم قرارات الفريق." },
  "team-manager": { field: "الأداء والفرق", summary: "ينظم شؤون الفريق اليومية ويتابع الجداول والتواصل والاحتياجات اللوجستية للاعبين." },
  "player-experience-coordinator": { field: "الأداء والفرق", summary: "ينظم رحلة اللاعبين في الفعاليات من التسجيل والاستقبال إلى الدعم والتواصل بعد انتهاء المنافسة." },
  "tournament-coordinator": { field: "الأعمال والتشغيل", summary: "ينظم جداول المباريات والتسجيل والتواصل مع الفرق والحكام لضمان سير البطولة." },
  "event-manager": { field: "الأعمال والتشغيل", summary: "يدير تخطيط وتنفيذ الفعاليات والبطولات بما يشمل الموقع والميزانية والموردين وتجربة الجمهور." },
  "partnerships-coordinator": { field: "الأعمال والتشغيل", summary: "يبني علاقات مع الشركاء والعلامات التجارية ويجهز عروض التعاون والرعاية للفرق والبطولات." },
  "esports-marketing-specialist": { field: "الأعمال والتشغيل", summary: "يخطط حملات تسويقية تزيد الوعي والتفاعل والحضور للفرق والبطولات والمنتجات." },
  "esports-data-analyst": { field: "التقنية والمجتمع", summary: "يحلل بيانات البطولات والجمهور والأداء لاستخراج رؤى تساعد الفرق والمنظمين على اتخاذ قرارات أفضل." },
  "esports-software-developer": { field: "التقنية والمجتمع", summary: "يبني أدوات ومنصات تدعم البطولات والفرق والمجتمعات مثل التسجيل والجداول ولوحات النتائج." },
  "community-manager": { field: "التقنية والمجتمع", summary: "يبني مجتمع اللاعبين والجمهور ويحافظ على تفاعله وينظم النقاشات والأنشطة الرقمية." },
  "broadcast-technical-operator": { field: "التقنية والمجتمع", summary: "يشغل التجهيزات والبرامج التقنية للصوت والصورة والبث المباشر ويتابع جودة الإشارة." }
};
const FIELD_DESCRIPTIONS: Record<string, string> = {
  "الإبداع والمحتوى": "تصميم الهويات وصناعة المحتوى المرئي والتحريري للفرق والبطولات.",
  "البث والتعليق": "التقديم والتعليق وإنتاج البث ومتابعة مجريات المنافسات.",
  "الأداء والفرق": "تطوير أداء اللاعبين وتنظيم عمل الفرق وتجربة المشاركين.",
  "الأعمال والتشغيل": "تنظيم البطولات والفعاليات والتسويق والشراكات.",
  "التقنية والمجتمع": "بناء الأدوات التقنية وتحليل البيانات وتنمية مجتمعات الإيسبورت."
};

function Stripes({ top = false }: { top?: boolean }) {
  return <div className={`corner-stripes ${top ? "corner-top" : "corner-bottom"}`} aria-hidden="true"><span /><span /><span /></div>;
}

function RoleCard({ role, index, open, onToggle }: { role: Role; index: number; open: boolean; onToggle: () => void }) {
  const description = ROLE_METADATA[role.id]?.summary ?? "دور مهني في قطاع الرياضات الإلكترونية.";
  return (
    <article className={`role-card ${open ? "is-open" : ""}`}>
      <Button variant="ghost" className="role-title-button" onClick={onToggle} aria-expanded={open} aria-controls={`role-${role.id}`}>
        <span className="role-title"><span className="number-label">{arabicNumber(index + 1)}</span>{role.name_ar}</span>
        <span className="match-label">{arabicNumber(role.match)}٪</span>
      </Button>
      <p className="role-description">{description}</p>
      {open ? <div id={`role-${role.id}`}>
        <p className="role-label">ليش يناسبك</p>
        <p className="role-why text-highlight">{role.why}</p>
        <div className="skill-tags">{role.skills.map((skill) => <span className="skill-tag" key={skill}>{skill}</span>)}</div>
      </div> : <Button variant="link" className="why-link text-highlight" onClick={onToggle}>ليش يناسبني؟</Button>}
    </article>
  );
}

export function MentorJourney() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [answers, setAnswers] = useState(emptyAnswers);
  const [result, setResult] = useState<MentorResult | null>(null);
  const [openRole, setOpenRole] = useState(0);
  const [theme, setTheme] = useState<Theme>("system");
  const [dark, setDark] = useState(false);
  const [analysisError, setAnalysisError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const shareCard = useRef<HTMLDivElement>(null);
  const selectedRole = result?.roles[openRole] ?? result?.roles[0];

  useEffect(() => {
    const timer = window.setTimeout(() => setScreen("welcome"), 1500);
    setShareUrl(window.location.origin);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const nextDark = theme === "dark" || (theme === "system" && query.matches);
      document.documentElement.classList.toggle("dark", nextDark);
      setDark(nextDark);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  useEffect(() => {
    if (screen !== "analysis") return;
    let active = true;
    setAnalysisError(false);
    const timeout = window.setTimeout(() => {
      active = false;
      setAnalysisError(true);
    }, ANALYSIS_TIMEOUT);
    getResult(answers).then((response) => {
      if (!active) return;
      window.clearTimeout(timeout);
      setResult(response);
      setOpenRole(0);
      setScreen(response.status === "no_match" ? "no-match" : "result");
    }).catch(() => {
      if (!active) return;
      window.clearTimeout(timeout);
      setAnalysisError(true);
    });
    return () => { active = false; window.clearTimeout(timeout); };
  }, [screen, attempt, answers]);

  function restart() {
    setAnswers(emptyAnswers());
    setResult(null);
    setOpenRole(0);
    setShareNotice("");
    setScreen("welcome");
  }

  function back() {
    const previous: Record<Screen, Screen> = {
      splash: "welcome", welcome: "welcome", skills: "welcome", experience: "skills",
      analysis: "experience", result: "experience", plan: "result", "no-match": "experience", share: "plan",
    };
    setScreen(previous[screen]);
  }

  async function saveOrShare(native: boolean) {
    if (!shareCard.current || busy) return;
    setBusy(true);
    setShareNotice("");
    try {
      // File generation completes before opening the native share sheet.
      const blob = await toBlob(shareCard.current, { pixelRatio: 3, cacheBust: true });
      if (!blob) throw new Error("Image generation failed");
      const file = new File([blob], "midmar-my-field.png", { type: "image/png" });
      if (native && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "اكتشفت ميداني مع مِضمار", text: "لكل مهارةٍ ميدان" });
        setShareNotice("تمت مشاركة ميدانك");
      } else if (native && navigator.share) {
        await navigator.share({ title: "اكتشفت ميداني مع مِضمار", text: `ميداني: ${selectedRole?.name_ar ?? ""} — لكل مهارةٍ ميدان`, url: shareUrl });
        setShareNotice("تمت مشاركة ميدانك");
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setShareNotice(native ? "المشاركة غير متاحة هنا، حفظنا بطاقتك كصورة" : "تم حفظ بطاقتك كصورة");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") setShareNotice("");
      else setShareNotice("ما قدرنا نجهز الصورة. حاول مرة ثانية");
    } finally { setBusy(false); }
  }

  if (screen === "splash") return <main className="journey splash"><Stripes top /><Brand /><p className="splash-tagline">لكل مهارةٍ ميدان.</p><Stripes /></main>;

  const question = screen === "skills" || screen === "experience";
  const headerLabel = screen === "skills" ? "السؤال ٢ من ٥" : screen === "experience" ? "السؤال ٤ من ٥" : screen === "plan" ? "دورك الأنسب" : "نتيجتك";
  return (
    <main className="journey">
      <header className={`journey-header ${screen === "welcome" ? "welcome-header" : ""}`}>
        <div className="header-back">
          <Button variant="quiet" size="icon" onClick={back} aria-label="رجوع" disabled={screen === "welcome"}><ChevronRight /></Button>
          {screen !== "welcome" && screen !== "analysis" && <span>{headerLabel}</span>}
        </div>
        <div className="header-tools">
          <Button variant="ghost" size="icon" onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} title={dark ? "الوضع الفاتح" : "الوضع الداكن"}>{dark ? <Sun /> : <Moon />}</Button>
          {screen !== "welcome" && <Brand compact />}
        </div>
      </header>

      {question && <div className="progress-track" aria-label={headerLabel}>{[1, 2, 3, 4, 5].map((step) => <span key={step} className={step <= (screen === "skills" ? 2 : 4) ? "complete" : ""} />)}</div>}

      {screen === "welcome" && <>
        <Stripes top />
        <section className="welcome-content">
          <Brand />
          <div className="welcome-copy"><h1>لكل مهارةٍ ميدان.</h1><p>جاوب على ٥ أسئلة قصيرة، ونحوّل اللي تعرف تسويه إلى<br />ميدانك في الإيسبورت وكيف تبدأ فيه.</p></div>
          <div className="welcome-steps">
            {["جاوب على ٥ أسئلة", "المرشد يحلل إجاباتك", "استلم دورك وخطتك"].map((label, index) => <div className="welcome-step" key={label}><span className="step-circle">{arabicNumber(index + 1)}</span><span>{label}</span></div>)}
          </div>
        </section>
        <footer className="journey-footer welcome-footer"><Button variant="action" size="journey" onClick={() => setScreen("skills")}>ابدأ</Button><p className="disclaimer">بدون تسجيل · من أي تخصص · مضمار مشروع مستقل وغير تابع لأي جهة رسمية</p></footer>
      </>}

      {screen === "skills" && <>
        <section className="screen-content"><h1 className="screen-heading">وش أقوى مهاراتك؟</h1><p className="screen-subtitle">اختر إلى ٣ مهارات</p>
          <div className="choices">{SKILLS.map((skill) => <Button key={skill} variant="choice" className="skill-choice" data-selected={answers.skills.includes(skill)} aria-pressed={answers.skills.includes(skill)} disabled={!answers.skills.includes(skill) && answers.skills.length >= 3} onClick={() => setAnswers((prev) => ({ ...prev, skills: toggleSkill(prev.skills, skill) }))}><span>{skill}</span>{answers.skills.includes(skill) && <Check className="text-highlight" />}</Button>)}</div>
        </section>
        <footer className="journey-footer"><Button variant="action" size="journey" disabled={answers.skills.length === 0} onClick={() => setScreen("experience")}>التالي</Button></footer>
      </>}

      {screen === "experience" && <>
        <section className="screen-content"><h1 className="screen-heading">وش خبرتك السابقة؟</h1><p className="screen-subtitle">اختر كل اللي ينطبق عليك</p>
          <div className="experience-choices">{EXPERIENCES.map((experience) => <Button variant="choice" className="experience-choice" key={experience} data-selected={answers.experience.includes(experience)} aria-pressed={answers.experience.includes(experience)} onClick={() => setAnswers((prev) => ({ ...prev, experience: toggleExperience(prev.experience, experience) }))}>{experience}{answers.experience.includes(experience) && <Check className="text-highlight" />}</Button>)}</div>
          <div className="story-section"><label className="story-label" htmlFor="story">احك لنا عن تجربة وحدة فخور فيها <span className="story-optional">(اختياري)</span></label><p className="screen-subtitle">المرشد يقرأ قصتك ويستخدمها عشان يشرح لك ليش الدور يناسبك.</p>
            <textarea id="story" className="story-field" maxLength={MAX_STORY_LENGTH} value={answers.story} onChange={(event) => setAnswers((prev) => ({ ...prev, story: event.target.value.slice(0, MAX_STORY_LENGTH) }))} placeholder="مثلاً: نظمت مع نادي الكلية بطولة ألعاب داخلية لـ٣٢ لاعب، ومسكت الجدول والتواصل مع المشاركين." aria-describedby="story-privacy" />
            <div className="story-meta"><span id="story-privacy">لا تكتب بيانات شخصية</span><span>{arabicNumber(answers.story.length)} من ٥٠٠ حرف</span></div>
          </div>
        </section>
        <footer className="journey-footer"><Button variant="action" size="journey" disabled={answers.experience.length === 0} onClick={() => setScreen("analysis")}>التالي</Button></footer>
      </>}

      {screen === "analysis" && <>
        <section className="analysis-content" aria-live="polite">
          {analysisError ? <><Info className="text-highlight" size={36} /><h1>أخذنا وقت أطول من المتوقع</h1><p>ما قدرنا نكمل تحليل إجاباتك. إجاباتك محفوظة، خلّنا نحاول مرة ثانية.</p><Button variant="action" size="journey" onClick={() => setAttempt((value) => value + 1)}>حاول مرة ثانية</Button></> : <><div className="spinner" /><h1>المرشد يحلل إجاباتك...</h1><p>ويطابقها مع أدوار حقيقية في قطاع الإيسبورت السعودي.</p><ul className="analysis-list"><li><Check />قرأ خبراتك وقصتك</li><li><Check />طابق مهاراتك مع الأدوار</li><li><Circle />يجهز لك خطة البداية</li></ul><p className="text-highlight">اصبر شويّة</p></>}
        </section><Stripes />
      </>}

      {screen === "result" && result && <>
        <section className="screen-content"><p className="result-eyebrow">مجالك المناسب</p><h1 className="screen-heading">{ROLE_METADATA[result.roles[0]?.id]?.field ?? "مجالك الأقرب"}</h1><p className="screen-subtitle">هذي ٣ أدوار تناسبك، مرتبة من الأنسب لك.</p>
          {result.roles.map((role, index) => <div key={role.id}>{index === 1 && <p className="other-roles-label">أدوار ثانية تناسبك</p>}<RoleCard role={role} index={index} open={openRole === index} onToggle={() => setOpenRole(index)} /></div>)}
        </section><footer className="journey-footer"><Button variant="action" size="journey" onClick={() => setScreen("plan")}>كيف أبدأ {selectedRole?.name_ar}؟</Button><Button variant="quiet" size="journey" onClick={restart}>ابدأ من جديد</Button></footer>
      </>}

      {screen === "plan" && selectedRole && <>
        <section className="screen-content"><p className="result-eyebrow">دورك الأنسب</p><h1 className="screen-heading plan-title">{selectedRole.name_ar}</h1>
          <div className="first-step"><strong className="text-highlight">أول خطوة لك</strong><p>ابدأ مشروعك الصغير هذا الأسبوع، وشاركه في أول مكان من القائمة تحت.</p></div>
          <h2 className="section-title"><span className="number-label">١</span>مشروعك العملي</h2>
          <ol className="plan-tasks">{selectedRole.plan.map((step, index) => <li key={step.title}><span className="number-label">{arabicNumber(index + 1)}</span><div><strong>{step.title}</strong><p>{step.detail}</p><span className="text-highlight">المدة: {step.time}</span></div></li>)}</ol>
          <h2 className="section-title"><span className="number-label">٢</span>وين تلقى أهل هذا الدور</h2>
          <div className="place-item"><h3>مجتمعات الإيسبورت على لينكدإن</h3><p>تابع صناع الفرق السعودية، وشارك شغلك عشان يشوفونك.</p></div>
          <div className="place-item"><h3>الفعاليات والبطولات المحلية في جدة</h3><p>احضر كمتطوع في التنظيم، وتعرّف على فرق العمل.</p></div>
          <div className="place-item"><h3>سيرفرات ديسكورد للفرق المحلية</h3><p>ادخل كمساعد إداري للفريق، وتابع احتياج الفريق.</p></div>
        </section>
        <footer className="journey-footer"><p className="plan-done"><Check size={15} className="text-highlight" />خلصت رحلتك. هذي خطتك للبداية.</p><Button variant="action" size="journey" onClick={() => { setShareNotice(""); setScreen("share"); }}>شارك نتيجتك</Button><Button variant="quiet" size="journey" onClick={restart}>ابدأ من جديد</Button>{FEEDBACK_URL ? <Button variant="link" asChild className="text-highlight"><a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer">قيّم التجربة</a></Button> : <Button variant="link" className="text-highlight" disabled title="رابط التقييم غير متاح بعد">قيّم التجربة</Button>}<p className="disclaimer">مضمار مشروع مستقل وغير تابع لأي جهة رسمية</p></footer>
      </>}

      {screen === "no-match" && <>
        <section className="screen-content"><div className="no-match-icon"><Info size={23} /></div><h1 className="screen-heading no-match-heading">ما عندي معلومات كافية عن هذا الدور</h1><p className="screen-subtitle">ما عندي عنه معلومات موثوقة، فما راح أخمّن لك.</p><p className="other-roles-label">أقرب مجال أقدر أساعدك فيه بثقة</p><div className="closest-field"><h2>{result?.closest_field ?? "ما تحدد مجال أقرب"}</h2><p>{result?.closest_field ? FIELD_DESCRIPTIONS[result.closest_field] ?? "هذا مجال قريب من المهارات والخبرات التي شاركتها." : "جرّب تعديل إجاباتك وإضافة تفاصيل أكثر عن خبراتك واهتماماتك."}</p></div></section>
        <footer className="journey-footer"><Button variant="action" size="journey" onClick={() => { setResult(null); setScreen("skills"); }}>اعرض أقرب مجال</Button><Button variant="quiet" size="journey" onClick={() => setScreen("skills")}>عدّل إجاباتك</Button></footer>
      </>}

      {screen === "share" && selectedRole && <>
        <section className="screen-content share-content"><div className="share-card" ref={shareCard}><div className="share-card-top"><Brand /><span className="share-tagline">لكل مهارةٍ ميدان.</span></div><div className="share-card-main"><p className="share-intro">اكتشفت ميداني في الإيسبورت السعودي</p><h1 className="share-role">{selectedRole.name_ar}</h1><div className="share-other">{result?.roles.filter((role) => role.id !== selectedRole.id).map((role) => <span key={role.id}>{role.name_ar}</span>)}</div></div><p className="share-address">اكتشف ميدانك: <span className="text-highlight" dir="ltr">{shareUrl}</span></p><Stripes /></div><p className="share-notice" role="status">{shareNotice}</p></section>
        <footer className="journey-footer"><Button variant="action" size="journey" disabled={busy} onClick={() => void saveOrShare(false)}><Download />{busy ? "نجهّز بطاقتك..." : "احفظ كصورة"}</Button><Button variant="quiet" size="journey" disabled={busy} onClick={() => void saveOrShare(true)}><Share2 />شارك ميدانك</Button><Button variant="link" className="text-highlight" onClick={restart}>ابدأ من جديد</Button></footer>
      </>}
    </main>
  );
}