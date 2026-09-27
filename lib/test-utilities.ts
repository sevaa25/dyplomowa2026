import { FREQ_SCALE, LIKERT_SCALES, LikertPoints } from "@/data/tests-data";
import { AnswerProfileDto, QuestionDto } from "./validations/test";

export interface ProfileConfig {
  profileName: string;
  isReversed?: boolean;
}

export interface QuestionData {
  question: string;
  profileName: string | ProfileConfig[];
}

export interface LikertConfig {
  points?: LikertPoints;
  isReversed?: boolean;
}

export interface MultipleChoiceConfig {
  correctAnswerIndex: number;
  correctAnswerWeight?: number;
}

export interface FrequencyConfig {
  isReversed?: boolean;
}

export interface ForcedChoiceOption {
  text: string;
  profiles: AnswerProfileDto[];
}

export interface SelfRatedConfig {
  isReversed?: boolean;
  points?: number;
  leftLabel?: string;
  rightLabel?: string;
}

export interface SJTChoiceOption {
  text: string;
  profiles: AnswerProfileDto[];
}

interface LinearScaleConfig {
  isReversed?: boolean;
  startValue?: number;
}

export type ForcedChoicePair = [ForcedChoiceOption, ForcedChoiceOption];

function normalizeProfiles(input: string | ProfileConfig[], defaultIsReversed = false): ProfileConfig[] {
  if (typeof input === "string") {
    return [{ profileName: input, isReversed: defaultIsReversed }];
  }

  return input.map((target) => ({
    ...target,
    isReversed: target.isReversed ?? defaultIsReversed,
  }));
}

function generateLinearQuestion(questionData: QuestionData, labels: string[], options: LinearScaleConfig): QuestionDto {
  const { question, profileName } = questionData;
  const { isReversed = false, startValue = 1 } = options;
  const count = labels.length;
  const pickedProfiles = normalizeProfiles(profileName, isReversed);

  return {
    text: question,
    answers: labels.map((label, index) => ({
      text: label,
      profiles: pickedProfiles.map((target) => ({
        profile: target.profileName,
        weight: target.isReversed
          ? startValue + (count - 1 - index)
          : startValue + index,
      })),
    })),
  };
}

export function generateForcedChoiceQuestion(question: string, pair: ForcedChoicePair): QuestionDto {
    const defaultQuestion = "To stwierdzenie opisuje mnie najlepiej...";
    return {
        text: question ?? defaultQuestion,
        answers: pair.map((choice) => {
            return {
                text: choice.text,
                profiles: choice.profiles,
            };
        }),
    };
}

export function generateMultipleChoiceQuestion(questionData: QuestionData, answerOptions: string[], options: MultipleChoiceConfig): QuestionDto {
  const { correctAnswerIndex, correctAnswerWeight = 1 } = options;

  if (!answerOptions || answerOptions.length < 2) {
    throw new Error(
      `[generateMultipleChoiceQuestion] Question "${questionData.question}" must contain at least two options.`
    );
  }

  if (correctAnswerIndex < 0 || correctAnswerIndex >= answerOptions.length) {
    throw new Error(
      `[generateMultipleChoiceQuestion] Invalid correctAnswerIndex (${correctAnswerIndex}) for question "${questionData.question}".`
    );
  }

  const pickedProfiles = normalizeProfiles(questionData.profileName);

  return {
    text: questionData.question,
    answers: answerOptions.map((label, index) => ({
      text: label,
      profiles: pickedProfiles.map((target) => ({
        profile: target.profileName,
        weight: index === correctAnswerIndex ? correctAnswerWeight : 0,
      })),
    })),
  };
}

export function generateLikertQuestion(questionData: QuestionData, options: LikertConfig = {}): QuestionDto {
  const { points = 5, isReversed = false } = options;

  return generateLinearQuestion(questionData, LIKERT_SCALES[points], {
    isReversed,
    startValue: 1,
  });
}

export function generateFrequencyDiagnosticsQuestion(questionData: QuestionData, options: FrequencyConfig = {}): QuestionDto {
  const { isReversed = false } = options;

  return generateLinearQuestion(questionData, FREQ_SCALE, {
    isReversed,
    startValue: 0,
  });
}

export function generateSelfRatingQuestion(questionData: QuestionData, options: SelfRatedConfig = {}): QuestionDto {
  const { isReversed = false, points = 7, leftLabel, rightLabel } = options;

  if (points < 3) {
    throw new Error(
      `[generateSelfRatingQuestion] Question "${questionData.question}" must contain at least three options.`
    );
  }

  const labels = Array.from({ length: points }, (_, index) => {
    const step = index + 1;
    if (step === 1 && leftLabel) return `(${step} ${leftLabel})`;
    if (step === points && rightLabel) return `(${step} ${rightLabel})`;
    return step.toString();
  });

  return generateLinearQuestion(questionData, labels, {
    isReversed,
    startValue: 1,
  });
}

export function generateOptimalChoiceSJTQuestion(question: string, answerOptions: SJTChoiceOption[]): QuestionDto {
  if (!answerOptions || answerOptions.length < 2) {
    throw new Error(
      `[generateOptimalChoiceSJTQuestion] Question "${question}" must contain at least two options.`
    );
  }

  return {
    text: question,
    answers: answerOptions.map((option) => {
      if (!option.profiles || option.profiles.length === 0) {
        throw new Error(
          `[generateOptimalChoiceSJTQuestion] Option "${option.text}" must define at least one profile.`
        );
      }

      return {
        text: option.text,
        profiles: option.profiles,
      };
    }),
  };
}