import { cva } from "class-variance-authority";

export const scaleGridStyles = cva(
  "grid grid-cols-1 items-center justify-items-center gap-4 sm:items-start sm:gap-2",
  {
    variants: {
      columns: {
        5: [
          "sm:grid-cols-5",
          "[&>*:nth-child(1)_span:first-child]:h-11 [&>*:nth-child(1)_span:first-child]:w-11 [&>*:nth-child(1)_span:first-child]:sm:my-0 [&>*:nth-child(1)_span:first-child]:border-red-500",
          "[&>*:nth-child(1)_span:first-child.scale-badge-selected]:bg-red-500 [&>*:nth-child(1)_span:first-child.scale-badge-selected]:ring-red-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-red-500/15",

          "[&>*:nth-child(2)_span:first-child]:h-8 [&>*:nth-child(2)_span:first-child]:w-8 [&>*:nth-child(2)_span:first-child]:sm:my-1.5 [&>*:nth-child(2)_span:first-child]:border-red-500",
          "[&>*:nth-child(2)_span:first-child.scale-badge-selected]:bg-red-500 [&>*:nth-child(2)_span:first-child.scale-badge-selected]:ring-red-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-red-500/15",

          "[&>*:nth-child(3)_span:first-child]:h-6 [&>*:nth-child(3)_span:first-child]:w-6 [&>*:nth-child(3)_span:first-child]:sm:my-2.5 [&>*:nth-child(3)_span:first-child]:border-slate-400",
          "[&>*:nth-child(3)_span:first-child.scale-badge-selected]:bg-slate-400 [&>*:nth-child(3)_span:first-child.scale-badge-selected]:ring-slate-400/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-slate-400/15",

          "[&>*:nth-child(4)_span:first-child]:h-8 [&>*:nth-child(4)_span:first-child]:w-8 [&>*:nth-child(4)_span:first-child]:sm:my-1.5 [&>*:nth-child(4)_span:first-child]:border-emerald-500",
          "[&>*:nth-child(4)_span:first-child.scale-badge-selected]:bg-emerald-500 [&>*:nth-child(4)_span:first-child.scale-badge-selected]:ring-emerald-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-emerald-500/15",

          "[&>*:nth-child(5)_span:first-child]:h-11 [&>*:nth-child(5)_span:first-child]:w-11 [&>*:nth-child(5)_span:first-child]:sm:my-0 [&>*:nth-child(5)_span:first-child]:border-emerald-500",
          "[&>*:nth-child(5)_span:first-child.scale-badge-selected]:bg-emerald-500 [&>*:nth-child(5)_span:first-child.scale-badge-selected]:ring-emerald-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-emerald-500/15",
        ],
        7: [
          "sm:grid-cols-7",
          "[&>*:nth-child(1)_span:first-child]:h-11 [&>*:nth-child(1)_span:first-child]:w-11 [&>*:nth-child(1)_span:first-child]:sm:my-0 [&>*:nth-child(1)_span:first-child]:border-red-500",
          "[&>*:nth-child(1)_span:first-child.scale-badge-selected]:bg-red-500 [&>*:nth-child(1)_span:first-child.scale-badge-selected]:ring-red-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-red-500/15",

          "[&>*:nth-child(2)_span:first-child]:h-9 [&>*:nth-child(2)_span:first-child]:w-9 [&>*:nth-child(2)_span:first-child]:sm:my-1 [&>*:nth-child(2)_span:first-child]:border-red-500",
          "[&>*:nth-child(2)_span:first-child.scale-badge-selected]:bg-red-500 [&>*:nth-child(2)_span:first-child.scale-badge-selected]:ring-red-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-red-500/15",

          "[&>*:nth-child(3)_span:first-child]:h-7 [&>*:nth-child(3)_span:first-child]:w-7 [&>*:nth-child(3)_span:first-child]:sm:my-2 [&>*:nth-child(3)_span:first-child]:border-red-500",
          "[&>*:nth-child(3)_span:first-child.scale-badge-selected]:bg-red-500 [&>*:nth-child(3)_span:first-child.scale-badge-selected]:ring-red-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-red-500/15",

          "[&>*:nth-child(4)_span:first-child]:h-6 [&>*:nth-child(4)_span:first-child]:w-6 [&>*:nth-child(4)_span:first-child]:sm:my-2.5 [&>*:nth-child(4)_span:first-child]:border-slate-400",
          "[&>*:nth-child(4)_span:first-child.scale-badge-selected]:bg-slate-400 [&>*:nth-child(4)_span:first-child.scale-badge-selected]:ring-slate-400/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-slate-400/15",

          "[&>*:nth-child(5)_span:first-child]:h-7 [&>*:nth-child(5)_span:first-child]:w-7 [&>*:nth-child(5)_span:first-child]:sm:my-2 [&>*:nth-child(5)_span:first-child]:border-emerald-500",
          "[&>*:nth-child(5)_span:first-child.scale-badge-selected]:bg-emerald-500 [&>*:nth-child(5)_span:first-child.scale-badge-selected]:ring-emerald-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-emerald-500/15",

          "[&>*:nth-child(6)_span:first-child]:h-9 [&>*:nth-child(6)_span:first-child]:w-9 [&>*:nth-child(6)_span:first-child]:sm:my-1 [&>*:nth-child(6)_span:first-child]:border-emerald-500",
          "[&>*:nth-child(6)_span:first-child.scale-badge-selected]:bg-emerald-500 [&>*:nth-child(6)_span:first-child.scale-badge-selected]:ring-emerald-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-emerald-500/15",

          "[&>*:nth-child(7)_span:first-child]:h-11 [&>*:nth-child(7)_span:first-child]:w-11 [&>*:nth-child(7)_span:first-child]:sm:my-0 [&>*:nth-child(7)_span:first-child]:border-emerald-500",
          "[&>*:nth-child(7)_span:first-child.scale-badge-selected]:bg-emerald-500 [&>*:nth-child(7)_span:first-child.scale-badge-selected]:ring-emerald-500/30",
          "[&>*.group:hover_span:first-child.scale-badge-unselected]:bg-emerald-500/15",
        ],
      },
    },
    defaultVariants: { columns: 5},
  }
);

export const numericScaleGridStyles = "flex flex-wrap items-center justify-center gap-3 sm:gap-4";
export const forcedChoiceGridStyles = "grid grid-cols-1 gap-4 sm:grid-cols-2";
export const verticalChoiceGridStyles = "space-y-2.5";
export const answerOptionStyles = cva(
  "transition-all duration-150 select-none",
  {
    variants: {
      variant: {
        scale:
          "flex flex-col items-center justify-start p-2 text-center border-0 bg-transparent shadow-none ring-0 w-full",
        numeric:
          "flex flex-col items-center justify-between p-2 min-w-[3.25rem] border-0 bg-transparent shadow-none ring-0",
        card: "flex flex-col justify-between p-4 text-left rounded-lg border-2",
        vertical:
          "flex w-full flex-col justify-between p-3.5 text-left rounded-lg border-2",
      },
      isSelected: { true: "", false: ""},
      isInteractive: { true: "cursor-pointer focus:outline-none group", false: ""},
    },
    compoundVariants: [
      {
        variant: ["card", "vertical"],
        isSelected: true,
        className:
          "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold",
      },
      {
        variant: ["card", "vertical"],
        isSelected: false,
        className: "border-border/60 bg-muted/20 text-foreground",
      },
      {
        variant: ["card", "vertical"],
        isSelected: false,
        isInteractive: true,
        className:
          "text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground",
      },
      {
        variant: ["scale", "numeric"],
        isSelected: true,
        className: "border-0 bg-transparent shadow-none ring-0 text-foreground font-semibold",
      },
      {
        variant: ["scale", "numeric"],
        isSelected: false, 
        className: "border-0 bg-transparent shadow-none ring-0 text-muted-foreground",
      },
      {
        variant: ["scale", "numeric"],
        isSelected: false,
        isInteractive: true,
        className: "hover:text-foreground",
      },
    ],
    defaultVariants: { variant: "vertical", isSelected: false, isInteractive: false},
  }
);

export const scaleBadgeStyles = cva(
  "flex shrink-0 items-center justify-center rounded-full border-2 text-[0px] select-none text-transparent transition-all duration-200",
  {
    variants: {
      isSelected: {
        true: "scale-badge-selected shadow-sm ring-4 ring-offset-2 ring-offset-background",
        false: "scale-badge-unselected bg-transparent group-hover:scale-110",
      },
    },
    defaultVariants: { isSelected: false },
  }
);

export const numericBadgeStyles = cva(
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-all duration-150",
  {
    variants: {
      isSelected: {
        true: "border-primary bg-primary text-primary-foreground shadow-sm",
        false:
          "border-border/60 bg-muted/20 text-foreground group-hover:border-primary/60 group-hover:bg-primary/10 group-hover:text-primary",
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
    defaultVariants: { isSelected: false},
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

export const scaleContentStyles = "flex items-center gap-2.5 sm:flex-col sm:items-center sm:justify-start sm:gap-2.5 w-full";
export const scaleTextStyles = "text-xs leading-snug transition-colors text-center";
export const cardHeaderStyles = "flex items-start justify-between gap-3";
export const cardLeftSectionStyles = "flex items-start gap-3";
export const cardTextStyles = "text-sm leading-relaxed";
export const verticalRowStyles = "flex w-full items-center justify-between gap-3";
export const verticalLeftSectionStyles = "flex items-center gap-3";
export const verticalTextStyles = "text-sm";
export const checkIconStyles = "h-2.5 w-2.5 stroke-[3]";