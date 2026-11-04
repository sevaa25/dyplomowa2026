import { ResolvedQuestionVariant } from "@/data/tests-data";

export function resolveQuestionVariant( answers: { text: string }[]): ResolvedQuestionVariant {
  const texts = answers.map((a) => (a.text ?? "").trim());
  const count = texts.length;
  const arePureNumbers = texts.every((t) => /^\d+$/.test(t));
  const isScale = count === 5 || count === 7;
  const hasShortAnswers = texts.every((t) => t.length <= 36);

  if (count < 2) return {type: "VERTICAL_CHOICE"}
  if (arePureNumbers) return {type: "NUMERIC_SCALE", steps: texts}
  if (isScale && hasShortAnswers) return { type: "SCALE" }
  if (count === 2) return {type: "FORCED_CHOICE"}

  return { type: "VERTICAL_CHOICE"}
}

