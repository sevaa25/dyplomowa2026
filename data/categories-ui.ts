import { cva } from "class-variance-authority";

export const dto_categories = [
  {
    name: "Testy Inteligencji",
    slug: "inteligencja",
    description:
      "Mierzenie szeregu funkcji poznawczych: rozumowania, rozwiązywania problemów, pamięci i orientacji przestrzennej.",
    imageSrc: "/iqtests.jfif",
    theme: {
      bg: "bg-iq/95 border-iq-text/30",
      title: "text-iq-text",
      separator: "bg-iq-text/30",
      desc: "text-slate-200",
    },
  },
  {
    name: "Testy Sytuacyjne",
    slug: "sytuacyjne",
    description:
      "Ocena zdolności do podejmowania decyzji i zachowania w dynamicznych scenariuszach.",
    imageSrc: "/situational.jfif",
    theme: {
      bg: "bg-situational/95 border-situational-text/30",
      title: "text-situational-text",
      separator: "bg-situational-text/30",
      desc: "text-slate-200",
    },
  },
  {
    name: "Testy Osobowościowe",
    slug: "osobowosc",
    description:
      "Systematyczne badanie sposobów ludzkiego myślenia, odczuwania emocji i utrwalonych wzorców zachowań.",
    imageSrc: "/personality.jfif",
    theme: {
      bg: "bg-personality/95 border-personality-text/30",
      title: "text-personality-text",
      separator: "bg-personality-text/30",
      desc: "text-slate-200",
    },
  },
  {
    name: "Testy Inteligencji Emocjonalnej",
    slug: "emocjonalne",
    description:
      "Mierzenie zdolności do rozpoznawania, regulacji i konstruktywnego wykorzystywania emocji w relacjach.",
    imageSrc: "/eq.jpg",
    theme: {
      bg: "bg-eq/95 border-eq-text/30",
      title: "text-eq-text",
      separator: "bg-eq-text/30",
      desc: "text-slate-200",
    },
  },
  {
    name: "Testy Motywacyjne",
    slug: "motywacja",
    description:
      "Ocena wewnętrznych sił napędowych, hierarchii wartości oraz czynników wzbudzających zaangażowanie.",
    imageSrc: "/motivational.png",
    theme: {
      bg: "bg-motivation/95 border-motivation-text/30",
      title: "text-motivation-text",
      separator: "bg-motivation-text/30",
      desc: "text-slate-200",
    },
  },
  {
    name: "Testy Diagnostyczne",
    slug: "diagnostyczne",
    description:
      "Kliniczna ocena symptomów i wskaźników psychometrycznych pod kątem rozpoznania lub wykluczenia zaburzeń.",
    imageSrc: "/diagnostic.webp",
    theme: {
      bg: "bg-diagnostic/95 border-diagnostic-text/30",
      title: "text-diagnostic-text",
      separator: "bg-diagnostic-text/30",
      desc: "text-slate-200",
    },
  },
]


export const categoryCardVariants = cva(
  "flex cursor-pointer items-start justify-between rounded-lg border p-3 text-left transition-all",
  {
    variants: {
      isSelected: {
        true: "border-primary bg-primary/10 ring-1 ring-primary",
        false: "border-border bg-background hover:bg-muted/50",
      },
    },
    defaultVariants: {
      isSelected: false,
    },
  }
);


