import { test, expect } from '@playwright/test';
import { TestDto, TestSchema } from '@/lib/validations/test';

function createBaseTest(): TestDto {
    return {
        name: "Test Osobowości",
        description: "Opis testu",
        categories: [{ name: "Testy osobowościowe", description: null }],
        profiles: [
            { name: "Analityczność", description: "Opis profilu 1" },
            { name: "Elastyczność", description: "Opis profilu 2" },
        ],
        questions: [
            {
                text: "Lubię rozwiązywać złożone problemy",
                description: null,
                answers: [
                    { text: "Nie zgadzam się", profiles: [{ profile: "Analityczność", weight: 1 }] },
                    { text: "Zgadzam się", profiles: [{ profile: "Analityczność", weight: 5 }] },
                ],
            },
        ],
    };
}

test.describe('Testing TestSchema validation', () => {
    test('Accepts valid TestDto', () => {
        const result = TestSchema.safeParse(createBaseTest());
        expect(result.success).toBe(true);
    });

    test('Rejects duplicate profile names (case-insensitive and trimmed)', () => {
        const data = createBaseTest();
        data.profiles.push({ name: "  analityczność ", description: null });

        const result = TestSchema.safeParse(data);
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe("Profile nie mogą się powtarzać.");
        }
    });

    test('Rejects answer linked to non-existent profile', () => {
        const data = createBaseTest();
        data.questions[0].answers[0].profiles[0].profile = "Nieistniejący";

        const result = TestSchema.safeParse(data);
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe(
                'Wskazany profil "Nieistniejący" nie istnieje na liście profili testu.'
            );
        }
    });

    test('Rejects duplicate profile assignment within the same answer', () => {
        const data = createBaseTest();
        data.questions[0].answers[0].profiles.push({ profile: "analityczność", weight: 2 });

        const result = TestSchema.safeParse(data);
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe(
                'Profil "analityczność" został już przypisany do tej odpowiedzi.'
            );
        }
    });

    const invalidWeightCases = [
        { label: 'non-integer weight', weight: 2.5, expected: "Waga musi być liczbą całkowitą" },
        { label: 'weight below -100', weight: -101, expected: "Minimalna waga to -100" },
        { label: 'weight above 100', weight: 101, expected: "Maksymalna waga to 100" },
    ];

    for (const tc of invalidWeightCases) {
        test(`Rejects ${tc.label}`, () => {
            const data = createBaseTest();
            data.questions[0].answers[0].profiles[0].weight = tc.weight;

            const result = TestSchema.safeParse(data);
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe(tc.expected);
            }
        });
    }

    const structuralInvalidCases: { label: string; mutate: (d: TestDto) => void; expected: string }[] = [
        {
            label: 'test name shorter than 3 chars',
            mutate: (d) => { d.name = "AB"; },
            expected: "Podaj nazwę testu, przynajmniej 3 litery",
        },
        {
            label: 'empty categories list',
            mutate: (d) => { d.categories = []; },
            expected: "Test musi zawierać przynajmniej jedną kategorię",
        },
        {
            label: 'empty questions list',
            mutate: (d) => { d.questions = []; },
            expected: "Test musi zawierać przynajmniej jedno pytanie",
        },
        {
            label: 'question with fewer than 2 answers',
            mutate: (d) => { d.questions[0].answers = [d.questions[0].answers[0]]; },
            expected: "Pytanie musi zawierać przynajmniej dwie odpowiedzi",
        },
        {
            label: 'answer without assigned profiles',
            mutate: (d) => { d.questions[0].answers[0].profiles = []; },
            expected: "Odpowiedź musi być przypisana do przynajmniej jednego profilu",
        },
    ];

    for (const tc of structuralInvalidCases) {
        test(`Rejects ${tc.label}`, () => {
            const data = createBaseTest();
            tc.mutate(data);

            const result = TestSchema.safeParse(data);
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].message).toBe(tc.expected);
            }
        });
    }
});