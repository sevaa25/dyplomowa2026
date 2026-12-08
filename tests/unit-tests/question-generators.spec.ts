import { test, expect } from '@playwright/test';
import { DefaultQuestionType } from '@/data/tests-data';
import { QuestionSchema } from '@/lib/validations/test';
import { createQuestionFromTemplate, generateFrequencyDiagnosticsQuestion, generateLikertQuestion, generateMultipleChoiceQuestion,
    generateSelfRatingQuestion} from '@/lib/services/test-questions-utilities';

test.describe('Testing Question Generators & Templates', () => {
    test('Generates standard 5-point Likert scale with ascending weights', () => {
        const question = generateLikertQuestion({ question: "Twierdzenie testowe", profileName: "Profil A" });
        const weights = question.answers.map((a) => a.profiles[0].weight);

        expect(question.answers).toHaveLength(5);
        expect(weights).toEqual([1, 2, 3, 4, 5]);
    });

    test('Reverses weights when isReversed is true', () => {
        const question = generateLikertQuestion(
            { question: "Twierdzenie odwrócone", profileName: "Profil A" },
            { points: 5, isReversed: true }
        );
        const weights = question.answers.map((a) => a.profiles[0].weight);

        expect(weights).toEqual([5, 4, 3, 2, 1]);
    });

    test('Generates frequency diagnostics scale starting from 0 and supports reversal', () => {
        const normal = generateFrequencyDiagnosticsQuestion({ question: "Jak często?", profileName: "Profil A" });
        const reversed = generateFrequencyDiagnosticsQuestion(
            { question: "Jak często?", profileName: "Profil A" },
            { isReversed: true }
        );

        const normalWeights = normal.answers.map((a) => a.profiles[0].weight);
        const reversedWeights = reversed.answers.map((a) => a.profiles[0].weight);

        expect(normalWeights[0]).toBe(0);
        expect(reversedWeights).toEqual([...normalWeights].reverse());
    });

    test('Assigns positive weight only to correctAnswerIndex in multiple choice', () => {
        const question = generateMultipleChoiceQuestion(
            { question: "2 + 2 =", profileName: "Logika" },
            ["3", "4", "5"],
            { correctAnswerIndex: 1, correctAnswerWeight: 3 }
        );
        const weights = question.answers.map((a) => a.profiles[0].weight);

        expect(weights).toEqual([0, 3, 0]);
    });

    test('Throws when multiple choice has invalid options or out-of-range index', () => {
        expect(() =>
            generateMultipleChoiceQuestion({ question: "Pytanie", profileName: "Logika" }, ["Tylko jedna"], {
                correctAnswerIndex: 0,
            })
        ).toThrow();

        expect(() =>
            generateMultipleChoiceQuestion({ question: "Pytanie", profileName: "Logika" }, ["A", "B"], {
                correctAnswerIndex: 5,
            })
        ).toThrow();
    });

    test('Throws when self-rating scale has fewer than 3 points', () => {
        expect(() =>
            generateSelfRatingQuestion({ question: "Samoocena", profileName: "Profil A" }, { points: 2 })
        ).toThrow();
    });

    const templateCases: { template: DefaultQuestionType; expectedCount: number }[] = [
        { template: "LIKERT_5", expectedCount: 5 },
        { template: "LIKERT_7", expectedCount: 7 },
        { template: "FREQ_5", expectedCount: 5 },
        { template: "SELF_RATING_7", expectedCount: 7 },
        { template: "MULTIPLE_CHOICE", expectedCount: 4 },
        { template: "FORCED_CHOICE", expectedCount: 2 },
        { template: "SJT", expectedCount: 3 },
    ];

    for (const tc of templateCases) {
        test(`Creates valid QuestionDto from template: ${tc.template}`, () => {
            const generated = createQuestionFromTemplate(tc.template, "Profil Domyślny");

            expect(generated.answers).toHaveLength(tc.expectedCount);
            expect(QuestionSchema.safeParse(generated).success).toBe(true);
        });
    }
});