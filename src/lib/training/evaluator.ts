import { EvaluateQuizInput, EvaluateQuizResult } from '@/lib/training/types';

export function evaluateQuiz(input: EvaluateQuizInput): EvaluateQuizResult {
  const total = input.answers.length;
  const correct = input.answers.filter((a) => a.isCorrect).length;
  const scorePercent = total === 0 ? 0 : Math.round((correct / total) * 100);

  const weakTopics = Object.entries(
    input.answers.reduce<Record<string, { total: number; correct: number }>>((acc, answer) => {
      const current = acc[answer.sectionTopic] ?? { total: 0, correct: 0 };
      current.total += 1;
      if (answer.isCorrect) current.correct += 1;
      acc[answer.sectionTopic] = current;
      return acc;
    }, {}),
  )
    .filter(([, bucket]) => bucket.correct / bucket.total < 0.7)
    .map(([topic]) => topic);

  return {
    passed: scorePercent >= input.minPassRatePercent,
    scorePercent,
    weakTopics,
  };
}
