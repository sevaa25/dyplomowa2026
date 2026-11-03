import { FREQ_SCALE, LIKERT_SCALES } from "@/data/tests-data";


export type ResolvedQuestionVariant =
  | { type: "SCALE" }
  | {
      type: "SELF_RATING";
      leftLabel?: string;
      rightLabel?: string;
      steps: string[];
    }
  | { type: "FORCED_CHOICE" }
  | { type: "VERTICAL_CHOICE" };

export const SELF_RATING_EDGE_REGEX = /^\((\d+)\s+(.+)\)$/;

export function resolveQuestionVariant(
  answers: { text: string }[]
): ResolvedQuestionVariant {
  const texts = answers.map((a) => (a.text ?? "").trim());
  const count = texts.length;

  if (count >= 3) {
    const firstMatch = texts[0].match(SELF_RATING_EDGE_REGEX);
    const lastMatch = texts[count - 1].match(SELF_RATING_EDGE_REGEX);
    const middleAreNumbers = texts
      .slice(1, -1)
      .every((t, i) => t === String(i + 2));

    if (middleAreNumbers && (firstMatch || lastMatch)) {
      return {
        type: "SELF_RATING",
        leftLabel: firstMatch?.[2],
        rightLabel: lastMatch?.[2],
        steps: texts.map((_, i) => String(i + 1)),
      };
    }
  }

  const isLikert5 =
    count === 5 && texts.every((t, i) => t === LIKERT_SCALES[5][i]);
  const isLikert7 =
    count === 7 && texts.every((t, i) => t === LIKERT_SCALES[7][i]);
  const isFreq5 = count === 5 && texts.every((t, i) => t === FREQ_SCALE[i]);

  if (isLikert5 || isLikert7 || isFreq5) {
    return { type: "SCALE" };
  }

  if (count === 2 && texts.every((t) => t.length <= 160)) {
    return { type: "FORCED_CHOICE" };
  }

  return { type: "VERTICAL_CHOICE" };
}

export const VARIANT_BADGE_LABELS: Record<ResolvedQuestionVariant["type"], string> = {
  SCALE: "Skala odpowiedzi",
  SELF_RATING: "Skala samooceny",
  FORCED_CHOICE: "Wybór wymuszony",
  VERTICAL_CHOICE: "Wybór opcji",
};