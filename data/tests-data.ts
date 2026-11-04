import { CategoryDto, TestDto } from "@/lib/validations/test";
import { generateMultipleChoiceQuestion } from "@/lib/services/test-questions-utilities";

export const TEST_CREATION_STEPS = [
  { id: 1, title: "Metadane Testu" },
  { id: 2, title: "Kreator Pytań" },
  { id: 3, title: "Podgląd i Publikacja" },
];

export type DefaultQuestionType = "LIKERT_5" | "LIKERT_7" | "FREQ_5" | "SELF_RATING_7" | "MULTIPLE_CHOICE" | "FORCED_CHOICE" | "SJT";

export const DefaultQuestionLabels: Record<DefaultQuestionType,string> = {
  LIKERT_5: "Pięciopunktowa skala Likerta (1 do 5)",
  LIKERT_7: "Siedmiupunktowa skala Likerta (1 do 7)",
  FREQ_5: "Skala częstotliwości zdarzenia",
  SELF_RATING_7: "Samodiagnoza",
  MULTIPLE_CHOICE: "Pytanie wielokrotnego wyboru",
  FORCED_CHOICE: "Wymuszony wybór",
  SJT: "Wybór najlepszej opcji (SJT)",
}

export type TestCreationStep = 1 | 2 | 3;

export type ResolvedQuestionVariant = { type: "SCALE" } | {type: "NUMERIC_SCALE"; steps: string[]} | { type: "FORCED_CHOICE" } | { type: "VERTICAL_CHOICE" };

export const RESOLVED_BADGE_LABELS: Record<ResolvedQuestionVariant["type"], string> = {
  SCALE: "Skala odpowiedzi",
  NUMERIC_SCALE: "Skala samooceny",
  FORCED_CHOICE: "Wybór wymuszony",
  VERTICAL_CHOICE: "Wybór opcji",
};

export const LIKERT_SCALES = {
  5: [
    "Zdecydowanie się nie zgadzam",
    "Nie zgadzam się",
    "Neutralnie",
    "Zgadzam się",
    "Zdecydowanie się zgadzam",
  ],
  7: [
    "Zdecydowanie się nie zgadzam",
    "Nie zgadzam się",
    "Raczej się nie zgadzam",
    "Neutralnie",
    "Raczej się zgadzam",
    "Zgadzam się",
    "Zdecydowanie się zgadzam",
  ],
} 
export type LikertPoints = keyof typeof LIKERT_SCALES;
export const FREQ_SCALE = ["Nigdy", "Rzadko", "Czasami", "Często", "Zawsze"];
export const categories: CategoryDto[] = [
  {
    name: "Testy Inteligencji",
    description:
      "Mierzenie szeregu funkcji poznawczych: rozumowania, rozwiązywania problemów, pamięci i orientacji przestrzennej",
  },
  {
    name: "Testy Sytuacyjne",
    description:
      "Ocena zdolności do rozwiązywania problemów i zachowania na podstawie wymyślonego scenariusza",
  },
  {
    name: "Testy Osobowościowe",
    description:
      "Systematyczne badanie sposobów ludzkiego myślenia, pokazywania uczuć i zachowania",
  },
  {
    name: "Testy Inteligencji Emocjonalnej",
    description:
      "Mierzenie zdolności do postrzegania, rozumienia, radzenia z emocjami oraz skutecznego ich wykorzystywania w środowisku",
  },
  {
    name: "Testy Motywacyjne",
    description:
      "Ocena wartości osobistych oraz wewnętrznych motywatorów, skłaniających do podjęcia działania",
  },
  {
    name: "Testy Diagnostyczne",
    description:
      "Systematyczne badanie celem rozpoznania, potwierdzenia lub wykluczenia choroby na podstawie objawów klinicznych",
  },
];
const CRT_PROFILE = "Refleksyjność poznawcza";
export const testsForSeed: TestDto[] = [
  {
    name: "Cognitive Reflection Test (CRT-3)",
    description:
      "Pomiar jednego rodzaju zdolności poznawczej — zdolności lub skłonności do refleksji nad pytaniem i powstrzymania się od podania pierwszej odpowiedzi, która przychodzi do głowy.",
    categories: [categories[0]],
    profiles: [
      {
        name: CRT_PROFILE,
        description:
          "Przewaga myślenia analitycznego (System 2 wg Kahnemana) nad intuicyjnym (System 1)",
      },
    ],
    questions: [
      generateMultipleChoiceQuestion(
        {
          question:
            "Kij i piłka kosztują łącznie 1.10 zł. Kij kosztuje o 1 zł więcej niż piłka. Ile kosztuje piłka?",
          profileName: CRT_PROFILE,
        },
        ["0.05 zł", "0.10 zł", "0.15 zł", "Inna kwota"],
        { correctAnswerIndex: 0 }
      ),
      generateMultipleChoiceQuestion(
        {
          question:
            "Jeśli 5 maszyn w 5 minut produkuje 5 widżetów, ile czasu zajmie 100 maszynom wyprodukowanie 100 widżetów?",
          profileName: CRT_PROFILE,
        },
        ["20 minut", "50 minut", "5 minut", "100 minut"],
        { correctAnswerIndex: 2 }
      ),
      generateMultipleChoiceQuestion(
        {
          question:
            "Na stawie rośnie kępa lilii wodnych, która podwaja swoją powierzchnię każdego dnia. Jeśli pokrycie całego stawu zajmuje 48 dni, ile dni zajmie pokrycie połowy?",
          profileName: CRT_PROFILE,
        },
        ["24 dni", "47 dni", "48 dni", "12 dni"],
        { correctAnswerIndex: 1 }
      ),
    ],
  },
];