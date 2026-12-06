/**
 * Bot-asked questions ("forms"): the harness can pause a bot and ask the
 * user structured questions with options - the Cursor-style card in App.tsx.
 * Display/reply logic lives here so the chat component stays presentational.
 *
 * Shapes come from the harness client (`session.form.*`): a form has a title
 * and fields (string / number / integer / boolean / multiselect / external),
 * each with a key, optional title/description, `required`, options, and
 * optional `when` conditions against earlier answers.
 */
import type { FormField, FormInfo } from "@opencode/client";

export type BotForm = FormInfo;
export type FormValue = string | number | boolean | string[];
export type FormAnswers = Record<string, FormValue>;

/** Answers pre-filled from field defaults (only fields that declare one). */
export function formDefaults(form: BotForm): FormAnswers {
  const out: FormAnswers = {};
  for (const f of form.fields) {
    if (f.type === "string" && f.default !== undefined) out[f.key] = f.default;
    else if ((f.type === "number" || f.type === "integer") && f.default !== undefined) out[f.key] = f.default;
    else if (f.type === "boolean" && f.default !== undefined) out[f.key] = f.default;
    else if (f.type === "multiselect" && f.default !== undefined) out[f.key] = [...f.default];
  }
  return out;
}

/** External step fields carry no required/hidden/when in the harness schema. */
export function fieldRequired(f: FormField): boolean {
  return f.type === "external" ? false : !!f.required;
}

function whenMet(f: FormField, answers: FormAnswers): boolean {
  const when = f.type === "external" ? undefined : f.when;
  if (!when?.length) return true;
  return when.every((w) => {
    const v = answers[w.key];
    const actual = Array.isArray(v) ? v.join(",") : String(v ?? "");
    return w.op === "neq" ? actual !== String(w.value) : actual === String(w.value);
  });
}

/** Fields to show right now: not hidden, and their `when` conditions hold. */
export function visibleFields(form: BotForm, answers: FormAnswers): FormField[] {
  return form.fields.filter((f) => !(f.type !== "external" && f.hidden) && whenMet(f, answers));
}

export function fieldAnswered(f: FormField, answers: FormAnswers): boolean {
  const v = answers[f.key];
  if (v === undefined) return false;
  if (f.type === "multiselect") {
    const n = Array.isArray(v) ? v.length : 0;
    return n >= (f.minItems ?? 1);
  }
  if (f.type === "boolean") return true; // an explicit Yes/No tap sets the key
  if (typeof v === "string") return v.trim().length > 0;
  return true;
}

/** True when every visible required field has an answer within its limits. */
export function formReady(form: BotForm, answers: FormAnswers): boolean {
  for (const f of visibleFields(form, answers)) {
    if (f.type === "multiselect") {
      const n = Array.isArray(answers[f.key]) ? (answers[f.key] as string[]).length : 0;
      if (f.required && n < (f.minItems ?? 1)) return false;
      if (f.maxItems !== undefined && n > f.maxItems) return false;
    } else if (fieldRequired(f) && !fieldAnswered(f, answers)) {
      return false;
    }
  }
  return true;
}

/** Reply payload: only visible, answered fields; numbers coerced. */
export function formPayload(form: BotForm, answers: FormAnswers): Record<string, FormValue> {
  const out: Record<string, FormValue> = {};
  for (const f of visibleFields(form, answers)) {
    const v = answers[f.key];
    if (v === undefined) continue;
    if ((f.type === "number" || f.type === "integer") && typeof v === "string") {
      const n = Number(v);
      if (Number.isFinite(n)) out[f.key] = n;
    } else if (f.type === "multiselect") {
      out[f.key] = Array.isArray(v) ? [...v] : [String(v)];
    } else {
      out[f.key] = v;
    }
  }
  return out;
}
