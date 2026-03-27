export type EvaluateQuizInput = {
  minPassRatePercent: number;
  answers: { questionId: string; isCorrect: boolean; sectionTopic: string }[];
};

export type EvaluateQuizResult = {
  passed: boolean;
  scorePercent: number;
  weakTopics: string[];
};
