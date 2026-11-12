import { ReactNode } from "react";
import { ResolvedQuestionVariant } from "@/data/tests-data";
import { Check } from "lucide-react";
import { scaleGridStyles, numericScaleGridStyles, forcedChoiceGridStyles, verticalChoiceGridStyles, answerOptionStyles,
  scaleBadgeStyles, numericBadgeStyles, letterBadgeStyles, checkIndicatorStyles, scaleContentStyles, scaleTextStyles,
  cardHeaderStyles, cardLeftSectionStyles, cardTextStyles, verticalRowStyles, verticalLeftSectionStyles, 
  verticalTextStyles, checkIconStyles} from "@/styles/question-card"
import { QuestionCardAnswer } from "./test-question-card";

interface AnswerLayoutProps {
  answers: QuestionCardAnswer[];
  selectedAnswerIndex?: number | null;
  onSelectAnswer: (index: number) => void;
  renderWeights: (answer: QuestionCardAnswer) => ReactNode;
  steps?: string[]
}

export function ScaleLayout({ answers, selectedAnswerIndex, onSelectAnswer, renderWeights}: AnswerLayoutProps) {
  const isInteractive = Boolean(onSelectAnswer);
  const is7Point = answers.length === 7;

  return (
    <div className={scaleGridStyles({ columns: is7Point ? 7 : 5 })}>
      {answers.map((ans, idx) => {
        const isSelected = selectedAnswerIndex === idx;

        return (
          <div key={idx} role={isInteractive ? "button" : undefined} tabIndex={isInteractive ? 0 : undefined}
            onClick={() => onSelectAnswer?.(idx)}
            className={answerOptionStyles({ variant: "scale", isSelected, isInteractive})}>
            <div className={scaleContentStyles}>
              <span className={scaleBadgeStyles({ isSelected })}>{idx + 1}</span>
              <span className={scaleTextStyles}>{ans.text}</span>
            </div>
            {renderWeights?.(ans)}
          </div>
        );
      })}
    </div>
  );
}

export function NumericScaleLayout({ answers, steps, selectedAnswerIndex, onSelectAnswer, renderWeights}: AnswerLayoutProps) {
  const isInteractive = Boolean(onSelectAnswer);

  return (
    <div className={numericScaleGridStyles}>
      {answers.map((ans, idx) => {
        const isSelected = selectedAnswerIndex === idx;

        return (
          <div key={idx} role={isInteractive ? "button" : undefined} tabIndex={isInteractive ? 0 : undefined}
            onClick={() => onSelectAnswer?.(idx)}
            className={answerOptionStyles({ variant: "numeric", isSelected, isInteractive})}>
            <span className={numericBadgeStyles({ isSelected })}>{steps?.[idx]}</span>
            {renderWeights?.(ans)}
          </div>
        );
      })}
    </div>
  );
}

export function ForcedChoiceLayout({ answers, selectedAnswerIndex, onSelectAnswer, renderWeights}: AnswerLayoutProps) {
  const isInteractive = Boolean(onSelectAnswer);

  return (
    <div className={forcedChoiceGridStyles}>
      {answers.map((ans, idx) => {
        const isSelected = selectedAnswerIndex === idx;

        return (
          <div key={idx} role={isInteractive ? "button" : undefined} tabIndex={isInteractive ? 0 : undefined}
            onClick={() => onSelectAnswer?.(idx)}
            className={answerOptionStyles({ variant: "card", isSelected, isInteractive})}>
            <div className={cardHeaderStyles}>
              <div className={cardLeftSectionStyles}>
                <span className={letterBadgeStyles({ isSelected })}>{String.fromCharCode(65 + idx)}</span>
                <span className={cardTextStyles}>{ans.text}</span>
              </div>

              {isInteractive && (
                <div className={checkIndicatorStyles({ isSelected })}>{isSelected && <Check className={checkIconStyles} />}</div>
              )}
            </div>
            {renderWeights?.(ans)}
          </div>
        );
      })}
    </div>
  );
}

export function VerticalChoiceLayout({ answers, selectedAnswerIndex, onSelectAnswer, renderWeights}: AnswerLayoutProps) {
  const isInteractive = Boolean(onSelectAnswer);

  return (
    <div className={verticalChoiceGridStyles}>
      {answers.map((ans, idx) => {
        const isSelected = selectedAnswerIndex === idx;

        return (
          <div key={idx} role={isInteractive ? "button" : undefined} tabIndex={isInteractive ? 0 : undefined}
            onClick={() => onSelectAnswer?.(idx)}
            className={answerOptionStyles({ variant: "vertical", isSelected, isInteractive})}>
            <div className={verticalRowStyles}>
              <div className={verticalLeftSectionStyles}>
                <span className={letterBadgeStyles({ isSelected })}>{String.fromCharCode(65 + idx)}</span>
                <span className={verticalTextStyles}>{ans.text}</span>
              </div>

              {isInteractive && (
                <div className={checkIndicatorStyles({ isSelected })}>{isSelected && <Check className={checkIconStyles} />}</div>
              )}
            </div>
            {renderWeights?.(ans)}
          </div>
        );
      })}
    </div>
  );
}

export function TestQuestionLayout({ variant, ...props}: AnswerLayoutProps & { variant: ResolvedQuestionVariant }) {
  switch (variant.type) {
    case "NUMERIC_SCALE":
      return <NumericScaleLayout steps={variant.steps} {...props} />;
    case "SCALE":
      return <ScaleLayout {...props} />;
    case "FORCED_CHOICE":
      return <ForcedChoiceLayout {...props} />;
    case "VERTICAL_CHOICE":
    default:
      return <VerticalChoiceLayout {...props} />;
  }
}