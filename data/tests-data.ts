import { CategoryDto, TestDto } from "@/lib/validations/test";
import { generateMultipleChoiceQuestion } from "@/lib/services/test-questions-utilities";

export const TEST_CREATION_STEPS = [
  { id: 1, title: "Metadane Testu" },
  { id: 2, title: "Kreator Pytań" },
  { id: 3, title: "Podgląd i Publikacja" },
];

export type DefaultQuestionType = "LIKERT_5" | "LIKERT_7" | "FREQ_5" | "SELF_RATING_7" | "MULTIPLE_CHOICE" | "FORCED_CHOICE" | "SJT";

export const DefaultQuestionLabels: Record<DefaultQuestionType, string> = {
  LIKERT_5: "Pięciopunktowa skala Likerta (1 do 5)",
  LIKERT_7: "Siedmiupunktowa skala Likerta (1 do 7)",
  FREQ_5: "Skala częstotliwości zdarzenia",
  SELF_RATING_7: "Samodiagnoza",
  MULTIPLE_CHOICE: "Pytanie wielokrotnego wyboru",
  FORCED_CHOICE: "Wymuszony wybór",
  SJT: "Wybór najlepszej opcji (SJT)",
};

export type TestCreationStep = 1 | 2 | 3;

export type ResolvedQuestionVariant = { type: "SCALE" } | { type: "NUMERIC_SCALE"; steps: string[] } | { type: "FORCED_CHOICE" } | { type: "VERTICAL_CHOICE" };

export const RESOLVED_BADGE_LABELS: Record<ResolvedQuestionVariant["type"], string> = {
  SCALE: "Skala odpowiedzi",
  NUMERIC_SCALE: "Skala samooceny",
  FORCED_CHOICE: "Wybór wymuszony",
  VERTICAL_CHOICE: "Wybór opcji",
};

export const LIKERT_SCALES = {
  5: ["Zdecydowanie się nie zgadzam", "Nie zgadzam się", "Neutralnie", "Zgadzam się", "Zdecydowanie się zgadzam"],
  7: ["Zdecydowanie się nie zgadzam", "Nie zgadzam się", "Raczej się nie zgadzam", "Neutralnie", "Raczej się zgadzam",
    "Zgadzam się", "Zdecydowanie się zgadzam"],
};

export type LikertPoints = keyof typeof LIKERT_SCALES;
export const FREQ_SCALE = ["Nigdy", "Rzadko", "Czasami", "Często", "Zawsze"];
export const SELF_RATING_SCALE = ["1", "2", "3", "4", "5", "6", "7"];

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

function buildScaleQuestion(text: string, scale: string[], profile: string, options?: { description?: string; reverse?: boolean }) 
{
  const { description = "", reverse = false } = options ?? {};
  return { text, description, 
    answers: scale.map((label, idx) => ({
      text: label, profiles: [{ profile, weight: reverse ? scale.length - idx : idx + 1 }]})),
  };
}

const CRT_PROFILE = "Refleksyjność poznawcza";

const TIPI_PROFILES = {EXTRAVERSION: "Ekstrawersja", AGREEABLENESS: "Ugodowość", CONSCIENTIOUSNESS: "Sumienność",
  STABILITY: "Stabilność emocjonalna", OPENNESS: "Otwartość na doświadczenia"};

const AOT_PROFILES = {REVISION: "Rewizja przekonań", EVIDENCE: "Analiza dowodów", ALTERNATIVES: "Otwartość na alternatywy"};

const SHOWCASE_PROFILES = {ANALYTICAL: "Analityczność i samokontrola", ADAPTIVE: "Elastyczność i odporność"};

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
  {
    name: "Ten-Item Personality Inventory (TIPI)",
    description:
      "Krótki kwestionariusz osobowości (Gosling i in., 2003) oparty na modelu Wielkiej Piątki. Oceń, w jakim stopniu każda para cech opisuje Ciebie na co dzień.",
    categories: [categories[2]],
    profiles: [
      {
        name: TIPI_PROFILES.EXTRAVERSION,
        description: "Towarzyskość, energia, śmiałość i potrzeba stymulacji społecznej.",
      },
      {
        name: TIPI_PROFILES.AGREEABLENESS,
        description: "Życzliwość, zaufanie, skłonność do współpracy i empatia.",
      },
      {
        name: TIPI_PROFILES.CONSCIENTIOUSNESS,
        description: "Zorganizowanie, samodyscyplina, rzetelność i wytrwałość w dążeniu do celów.",
      },
      {
        name: TIPI_PROFILES.STABILITY,
        description: "Odporność na stres, opanowanie i niskie natężenie lęku.",
      },
      {
        name: TIPI_PROFILES.OPENNESS,
        description: "Ciekawość intelektualna, kreatywność i gotowość do eksplorowania nowych idei.",
      },
    ],
    questions: [
      buildScaleQuestion("Postrzegam siebie jako osobę ekstrawertyczną, pełną entuzjazmu.", LIKERT_SCALES[7], TIPI_PROFILES.EXTRAVERSION),
      buildScaleQuestion("Postrzegam siebie jako osobę krytyczną, kłótliwą.", LIKERT_SCALES[7], TIPI_PROFILES.AGREEABLENESS, { reverse: true }),
      buildScaleQuestion("Postrzegam siebie jako osobę godną zaufania, zdyscyplinowaną.", LIKERT_SCALES[7], TIPI_PROFILES.CONSCIENTIOUSNESS),
      buildScaleQuestion("Postrzegam siebie jako osobę zaniepokojoną, łatwo się denerwującą.", LIKERT_SCALES[7], TIPI_PROFILES.STABILITY, { reverse: true }),
      buildScaleQuestion("Postrzegam siebie jako osobę otwartą na nowe doświadczenia, złożoną.", LIKERT_SCALES[7], TIPI_PROFILES.OPENNESS),
      buildScaleQuestion("Postrzegam siebie jako osobę powściągliwą, cichą.", LIKERT_SCALES[7], TIPI_PROFILES.EXTRAVERSION, { reverse: true }),
      buildScaleQuestion("Postrzegam siebie jako osobę sympatyczną, ciepłą.", LIKERT_SCALES[7], TIPI_PROFILES.AGREEABLENESS),
      buildScaleQuestion("Postrzegam siebie jako osobę zdezorganizowaną, niedbałą.", LIKERT_SCALES[7], TIPI_PROFILES.CONSCIENTIOUSNESS, { reverse: true }),
      buildScaleQuestion("Postrzegam siebie jako osobę spokojną, zrównoważoną emocjonalnie.", LIKERT_SCALES[7], TIPI_PROFILES.STABILITY),
      buildScaleQuestion("Postrzegam siebie jako osobę konwencjonalną, mało twórczą.", LIKERT_SCALES[7], TIPI_PROFILES.OPENNESS, { reverse: true }),
    ],
  },
  {
    name: "Test Sytuacyjny Otwartego Myślenia (AOT-SJT)",
    description:
      "Ocena aktywnego otwartego myślenia w realistycznych sytuacjach decyzyjnych — sprawdzająca gotowość do weryfikacji własnych przekonań, analizy danych i uwzględniania sprzecznych perspektyw.",
    categories: [categories[1]],
    profiles: [
      {
        name: AOT_PROFILES.REVISION,
        description: "Gotowość do aktualizacji własnego zdania w obliczu nowych, wiarygodnych informacji.",
      },
      {
        name: AOT_PROFILES.EVIDENCE,
        description: "Rzetelne sprawdzanie faktów i unikanie efektu potwierdzenia.",
      },
      {
        name: AOT_PROFILES.ALTERNATIVES,
        description: "Aktywne rozważanie odmiennych punktów widzenia przed podjęciem decyzji.",
      },
    ],
    questions: [
      {
        text: "Od tygodni rekomendujesz w zespole konkretne narzędzie projektowe. Tuż przed wdrożeniem nowy raport z niezależnych testów wykazuje, że konkurencyjne rozwiązanie jest wyraźnie szybsze i stabilniejsze. Jak reagujesz?",
        description: "Wybierz reakcję najbliższą Twojemu rzeczywistemu zachowaniu.",
        answers: [
          {
            text: "Analizuję metodologię raportu i jeśli wyniki są rzetelne, otwarcie proponuję zespołowi zmianę wyboru.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 3 }, { profile: AOT_PROFILES.EVIDENCE, weight: 2 }],
          },
          {
            text: "Proszę zespół o krótki test porównawczy obu narzędzi, choć nadal wolę zostać przy mojej pierwotnej rekomendacji.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 2 }, { profile: AOT_PROFILES.EVIDENCE, weight: 1 }],
          },
          {
            text: "Szukam przede wszystkim artykułów wskazujących wady konkurencyjnego rozwiązania, aby obronić swój pierwotny plan.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 1 }],
          },
          {
            text: "Ignoruję raport — decyzja została już podjęta i nie warto tracić czasu na podważanie wcześniejszych ustaleń.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 0 }],
          },
        ],
      },
      {
        text: "W trakcie dyskusji ze znajomym trafiasz na statystykę, która całkowicie przeczy Twojej dotychczasowej opinii na ważny temat społeczny. Co robisz w pierwszej kolejności?",
        description: "",
        answers: [
          {
            text: "Sprawdzam pierwotne źródło danych oraz inne badania na ten temat i jestem gotów zmodyfikować swoje stanowisko.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 3 }, { profile: AOT_PROFILES.REVISION, weight: 2 }],
          },
          {
            text: "Zapisuję źródło do sprawdzenia później, ale w rozmowie trzymam się swoich dotychczasowych argumentów.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 2 }],
          },
          {
            text: "Szybko wyszukuję w telefonie pojedynczy przykład, który potwierdza moje zdanie, żeby zbić argument rozmówcy.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 1 }],
          },
          {
            text: "Uznaję z góry, że statystyka musi być zmanipulowana, ponieważ przeczy moim osobistym obserwacjom.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 0 }],
          },
        ],
      },
      {
        text: "Kierujesz małym projektem i masz już jasną wizję jego realizacji. Mniej doświadczony członek zespołu zgłasza poważne zastrzeżenia oraz proponuje inne podejście. Jak postępujesz?",
        description: "",
        answers: [
          {
            text: "Proszę o rozpisanie założeń tej propozycji i wspólnie porównujemy jej ryzyka oraz zalety z obecnym planem.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 3 }, { profile: AOT_PROFILES.REVISION, weight: 1 }],
          },
          {
            text: "Wysłuchuję zastrzeżeń z uprzejmości, ale wdrażam jedynie drobne poprawki bez rozważania zmiany koncepcji.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 2 }],
          },
          {
            text: "Tłumaczę, że moje doświadczenie daje mi lepszy ogląd sytuacji i wracamy do pierwotnego harmonogramu.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 1 }],
          },
          {
            text: "Ucinam dyskusję na spotkaniu, żeby nie wprowadzać zamieszania i nie podważać ustalonego kierunku.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 0 }],
          },
        ],
      },
      {
        text: "Planujesz duży zakup (np. laptopa lub samochodu) i przeczytałeś już kilka recenzji chwalących wybrany przez Ciebie model. Co robisz przed ostateczną decyzją?",
        description: "",
        answers: [
          {
            text: "Celowo szukam krytycznych opinii, raportów awaryjności oraz porównań z dwoma innymi modelami w tym budżecie.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 3 }, { profile: AOT_PROFILES.ALTERNATIVES, weight: 2 }],
          },
          {
            text: "Pytam jednego znajomego o zdanie na temat tego konkretnego modelu, żeby upewnić się w wyborze.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 1 }],
          },
          {
            text: "Oglądam jeszcze kilka recenzji tego samego modelu, które potwierdzają, że to świetny zakup.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 1 }],
          },
          {
            text: "Kupuję od razu — skoro pierwsze recenzje były pozytywne, dalsze szukanie tylko utrudni wybór.",
            profiles: [{ profile: AOT_PROFILES.EVIDENCE, weight: 0 }],
          },
        ],
      },
      {
        text: "Na forum branżowym pojawia się gorący spór między dwiema grupami ekspertów. Masz już wstępną sympatię do jednej ze stron. Jak wyrabiasz sobie ostateczne zdanie?",
        description: "",
        answers: [
          {
            text: "Czytam najsilniejsze argumenty strony przeciwnej i sprawdzam, na które z nich moja faworyzowana strona nie potrafi przekonująco odpowiedzieć.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 3 }, { profile: AOT_PROFILES.EVIDENCE, weight: 2 }],
          },
          {
            text: "Przeglądam komentarze obu stron, ale większą wagę przykładam do wypowiedzi osób, z którymi zgadzałem się wcześniej.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 2 }],
          },
          {
            text: "Czytam wyłącznie podsumowania przygotowane przez stronę, która od początku wydała mi się bliższa.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 1 }],
          },
          {
            text: "Popieram pierwszą stronę, bo w dyskusji używa bardziej zdecydowanego i pewnego tonu.",
            profiles: [{ profile: AOT_PROFILES.ALTERNATIVES, weight: 0 }],
          },
        ],
      },
      {
        text: "Po kilku miesiącach okazuje się, że strategia nauki lub pracy, którą gorąco polecałeś znajomym, w praktyce nie przynosi u Ciebie oczekiwanych rezultatów. Co robisz?",
        description: "",
        answers: [
          {
            text: "Przyznaję przed sobą i znajomymi, że metoda ma istotne ograniczenia, i testuję alternatywne podejście.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 3 }, { profile: AOT_PROFILES.ALTERNATIVES, weight: 2 }],
          },
          {
            text: "Zmieniam metodę po cichu na własny użytek, ale nie wracam do tematu ze znajomymi.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 2 }],
          },
          {
            text: "Uznaję, że to kwestia przejściowego braku szczęścia i stosuję dokładnie tę samą metodę jeszcze przez kilka miesięcy.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 1 }],
          },
          {
            text: "Obwiniam zewnętrzne okoliczności — skoro metoda działała w teorii, problem nie może leżeć w samym podejściu.",
            profiles: [{ profile: AOT_PROFILES.REVISION, weight: 0 }],
          },
        ],
      },
    ],
  },
  {
    name: "Test Demonstracyjny (Wszystkie Formaty)",
    description:
      "Kompaktowy test wielokategoriowy złożony z 6 pytań prezentujących różne formaty psychometryczne: skalę Likerta 5 i 7, skalę częstotliwości, samodiagnozę numeryczną 1–7, wybór wymuszony oraz pytanie sytuacyjne.",
    categories: [categories[0], categories[1], categories[2], categories[3], categories[4], categories[5]],
    profiles: [
      {
        name: SHOWCASE_PROFILES.ANALYTICAL,
        description: "Zdolność do refleksyjnej analizy, poczucia sprawczości i konsekwentnego działania.",
      },
      {
        name: SHOWCASE_PROFILES.ADAPTIVE,
        description: "Elastyczność emocjonalna, otwartość oraz odporność na stres i niepewność.",
      },
    ],
    questions: [
      buildScaleQuestion(
        "Potrafię szybko rozpoznać, kiedy moje emocje zaczynają wpływać na sposób, w jaki oceniam sytuację.",
        LIKERT_SCALES[5], SHOWCASE_PROFILES.ADAPTIVE,
        { description: "Format: 5-punktowa skala Likerta (Inteligencja Emocjonalna)." }
      ),
      buildScaleQuestion(
        "Postrzegam siebie jako osobę otwartą na nowe doświadczenia i chętną do sprawdzania nieznanych rozwiązań.",
        LIKERT_SCALES[7], SHOWCASE_PROFILES.ADAPTIVE,
        { description: "Format: 7-punktowa skala Likerta (Osobowość — TIPI)." }
      ),
      buildScaleQuestion(
        "W ciągu ostatnich dwóch tygodni jak często odczuwałeś trudność z opanowaniem nadmiernego zamartwiania się?",
        FREQ_SCALE, SHOWCASE_PROFILES.ADAPTIVE,
        { description: "Format: Skala częstotliwości (Diagnostyka — odwrócona punktacja).", reverse: true }
      ),
      buildScaleQuestion(
        "Jak wysoko oceniasz swoją aktualną umiejętność utrzymania skupienia podczas rozwiązywania złożonego problemu?",
        SELF_RATING_SCALE, SHOWCASE_PROFILES.ANALYTICAL,
        { description: "Format: Samodiagnoza numeryczna (1 — bardzo nisko, 7 — bardzo wysoko)." }
      ),
      {
        text: "Które z poniższych stwierdzeń jest bliższe Twojemu przekonaniu? (Skala umiejscowienia kontroli)",
        description: "Format: Wymuszony wybór (Motywacja — Rotter I-E).",
        answers: [
          {
            text: "To, co osiągam w życiu, zależy przede wszystkim od moich decyzji, pracy i przygotowania.",
            profiles: [{ profile: SHOWCASE_PROFILES.ANALYTICAL, weight: 2 }],
          },
          {
            text: "Wiele ważnych wydarzeń w moim życiu jest głównie kwestią szczęścia lub zbiegu okoliczności.",
            profiles: [{ profile: SHOWCASE_PROFILES.ANALYTICAL, weight: 0 }],
          },
        ],
      },
      {
        text: "Zespół oddaje projekt za 2 godziny, a Ty wykrywasz błąd w kluczowym module, który wymaga ok. 40 minut naprawy. Co robisz?",
        description: "Format: Wybór opcji / SJT (Test Sytuacyjny).",
        answers: [
          {
            text: "Natychmiast informuję zespół, wprowadzam poprawkę i weryfikuję kluczowy scenariusz przed oddaniem.",
            profiles: [{ profile: SHOWCASE_PROFILES.ANALYTICAL, weight: 3 }, { profile: SHOWCASE_PROFILES.ADAPTIVE, weight: 2 }],
          },
          {
            text: "Próbuję naprawić błąd w ciszy, nie informując nikogo, żeby nie wywoływać stresu w grupie.",
            profiles: [{ profile: SHOWCASE_PROFILES.ANALYTICAL, weight: 1 }, { profile: SHOWCASE_PROFILES.ADAPTIVE, weight: 1 }],
          },
          {
            text: "Zostawiam błąd bez zmian z nadzieją, że podczas prezentacji nikt na niego nie trafi.",
            profiles: [{ profile: SHOWCASE_PROFILES.ANALYTICAL, weight: 0 }, { profile: SHOWCASE_PROFILES.ADAPTIVE, weight: 0 }],
          },
          {
            text: "Proponuję przesunięcie terminu o cały dzień bez sprawdzenia, ile czasu faktycznie zajmie naprawa.",
            profiles: [{ profile: SHOWCASE_PROFILES.ANALYTICAL, weight: 1 }, { profile: SHOWCASE_PROFILES.ADAPTIVE, weight: 0 }],
          },
        ],
      },
    ],
  },
];