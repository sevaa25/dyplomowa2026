import { cva } from "class-variance-authority";

export const questionIterationStyles = cva(
    "flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs font-semibold transition-all",
    {     
        variants: {
            isCurrent: {
                true: "border-primary bg-primary text-primary-foreground shadow-sm",
                false: "border-border/60 bg-background text-muted-foreground hover:border-border hover:text-foreground"
            },
        },
    }
);