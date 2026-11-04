import { cva } from "class-variance-authority";

export const scaleGridStyles = cva("grid grid-cols-1 gap-2.5", {
  variants: {
    columns: {
      5: "sm:grid-cols-5",
      7: "sm:grid-cols-7",
    },
  },
  defaultVariants: { columns: 5},
});
export const numericScaleGridStyles = "flex flex-wrap items-center justify-center gap-2 sm:gap-3";
export const forcedChoiceGridStyles = "grid grid-cols-1 gap-4 sm:grid-cols-2";
export const verticalChoiceGridStyles = "space-y-2.5";
export const answerOptionStyles = cva(
  "rounded-lg border-2 transition-all duration-150 select-none",
  {
    variants: {
      variant: {
        scale: "flex flex-col justify-between p-3 text-left sm:text-center",
        numeric: "flex flex-col items-center justify-between p-3 min-w-[3.5rem]",
        card: "flex flex-col justify-between p-4 text-left",
        vertical: "flex w-full flex-col justify-between p-3.5 text-left",
      },
      isSelected: {
        true: "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold",
        false: "border-border/60 bg-muted/20 text-foreground",
      },
      isInteractive: {
        true: "cursor-pointer focus:outline-none",
        false: "",
      },
    },
    compoundVariants: [
      {
        isSelected: false,
        isInteractive: true,
        className:
          "text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground",
      },
    ],
    defaultVariants: {
      variant: "vertical",
      isSelected: false,
      isInteractive: false,
    },
  }
);

export const scaleBadgeStyles = cva(
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all",
  {
    variants: {
      isSelected: {
        true: "border-primary bg-primary text-primary-foreground",
        false: "border-border bg-background text-muted-foreground",
      },
    },
    defaultVariants: { isSelected: false },
  }
);
export const numericBadgeStyles = cva(
  "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold transition-all",
  {
    variants: {
      isSelected: {
        true: "border-primary bg-primary text-primary-foreground",
        false: "border-border bg-background text-foreground",
      },
    },
    defaultVariants: { isSelected: false},
  }
);

export const letterBadgeStyles = cva(
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all",
  {
    variants: {
      isSelected: {
        true: "border-primary bg-primary text-primary-foreground",
        false: "border-border bg-background text-muted-foreground",
      },
    },
    defaultVariants: {
      isSelected: false,
    },
  }
);

export const checkIndicatorStyles = cva(
  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all",
  {
    variants: {
      isSelected: {
        true: "border-primary bg-primary text-primary-foreground",
        false: "border-muted-foreground/30 bg-transparent",
      },
    },
    defaultVariants: { isSelected: false},
  }
);
export const scaleContentStyles = "flex items-center gap-2.5 sm:flex-col sm:justify-center";
export const scaleTextStyles = "text-xs leading-tight";
export const cardHeaderStyles = "flex items-start justify-between gap-3";
export const cardLeftSectionStyles = "flex items-start gap-3";
export const cardTextStyles = "text-sm leading-relaxed";
export const verticalRowStyles = "flex w-full items-center justify-between gap-3";
export const verticalLeftSectionStyles = "flex items-center gap-3";
export const verticalTextStyles = "text-sm";
export const checkIconStyles = "h-2.5 w-2.5 stroke-[3]";