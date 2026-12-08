import { test, expect } from '@playwright/test';
import { resolveQuestionVariant } from '@/lib/services/question-layout-generator';

function toAnswers(texts: string[]) {
    return texts.map((text) => ({ text }));
}

test.describe('Testing resolveQuestionVariant layout selection', () => {
    test('Returns VERTICAL_CHOICE when fewer than 2 answers', () => {
        expect(resolveQuestionVariant(toAnswers([]))).toEqual({ type: "VERTICAL_CHOICE" });
        expect(resolveQuestionVariant(toAnswers(["1"]))).toEqual({ type: "VERTICAL_CHOICE" });
    });

    test('Returns NUMERIC_SCALE for pure numeric answers (trims whitespace)', () => {
        const result = resolveQuestionVariant(toAnswers([" 1 ", "2", "3", "4", "5", "6", "7"]));
        expect(result).toEqual({
            type: "NUMERIC_SCALE",
            steps: ["1", "2", "3", "4", "5", "6", "7"],
        });
    });

    test('Prefers NUMERIC_SCALE over FORCED_CHOICE for 2 numeric options', () => {
        const result = resolveQuestionVariant(toAnswers(["0", "1"]));
        expect(result).toEqual({ type: "NUMERIC_SCALE", steps: ["0", "1"] });
    });

    test('Returns SCALE for 5 or 7 short text labels (<= 36 chars)', () => {
        const label36 = "a".repeat(36);
        expect(resolveQuestionVariant(toAnswers([label36, "B", "C", "D", "E"]))).toEqual({ type: "SCALE" });
        expect(resolveQuestionVariant(toAnswers(["1a", "2a", "3a", "4a", "5a", "6a", "7a"]))).toEqual({
            type: "SCALE",
        });
    });

    test('Falls back to VERTICAL_CHOICE when a 5-option label exceeds 36 chars', () => {
        const label37 = "a".repeat(37);
        expect(resolveQuestionVariant(toAnswers([label37, "B", "C", "D", "E"]))).toEqual({
            type: "VERTICAL_CHOICE",
        });
    });

    test('Returns FORCED_CHOICE for exactly 2 text options', () => {
        const result = resolveQuestionVariant(
            toAnswers(["Wolę pracę zespołową", "Wolę pracę samodzielną"])
        );
        expect(result).toEqual({ type: "FORCED_CHOICE" });
    });

    test('Returns VERTICAL_CHOICE for standard multi-option text questions (e.g. SJT / 4 options)', () => {
        const result = resolveQuestionVariant(
            toAnswers(["Opcja pierwsza", "Opcja druga", "Opcja trzecia", "Opcja czwarta"])
        );
        expect(result).toEqual({ type: "VERTICAL_CHOICE" });
    });
});