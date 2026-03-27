import { prisma } from '@/lib/db/prisma';
import { AiLearningPort } from '@/lib/ai/ai-port';
import { evaluateQuiz } from '@/lib/training/evaluator';

export class TrainingRuntimeService {
  constructor(private readonly aiService: AiLearningPort) {}

  async evaluateAttempt(input: {
    assignmentId: string;
    sectionId: string;
    attemptId: string;
    minPassRatePercent: number;
  }) {
    const attempt = await prisma.quizAttempt.findUniqueOrThrow({ where: { id: input.attemptId } });

    const answers = await prisma.quizAttemptAnswer.findMany({
      where: { attemptId: input.attemptId },
      include: { question: { include: { section: true } } },
    });

    const result = evaluateQuiz({
      minPassRatePercent: input.minPassRatePercent,
      answers: answers.map((a) => ({
        questionId: a.questionId,
        isCorrect: a.isCorrect,
        sectionTopic: a.question.section.sourceTopicKey,
      })),
    });

    await prisma.quizAttempt.update({
      where: { id: input.attemptId },
      data: {
        scorePercent: result.scorePercent,
        status: result.passed ? 'PASSED' : 'FAILED',
        completedAt: new Date(),
      },
    });

    if (result.passed) {
      await prisma.learningProgress.upsert({
        where: { assignmentId_sectionId: { assignmentId: input.assignmentId, sectionId: input.sectionId } },
        create: {
          assignmentId: input.assignmentId,
          sectionId: input.sectionId,
          userId: attempt.userId,
          status: 'PASSED',
          completedAt: new Date(),
        },
        update: { status: 'PASSED', completedAt: new Date(), weakTopicCount: 0 },
      });
      return { passed: true, remediation: null };
    }

    const section = await prisma.learningSection.findUniqueOrThrow({ where: { id: input.sectionId } });
    const assignment = await prisma.trainingAssignment.findUniqueOrThrow({ where: { id: input.assignmentId } });
    const rounds = await prisma.remediationSession.count({ where: { assignmentId: input.assignmentId, sectionId: input.sectionId } });

    const remediation = await this.aiService.buildRemediation({
      sectionTitle: section.title,
      weakTopics: result.weakTopics,
      targetLanguage: (assignment.selectedLanguage ?? 'de') as any,
    });

    await prisma.remediationSession.create({
      data: {
        assignmentId: input.assignmentId,
        sectionId: input.sectionId,
        roundNumber: rounds + 1,
        weakTopics: result.weakTopics,
        remediationText: remediation.text,
      },
    });

    await prisma.learningProgress.upsert({
      where: { assignmentId_sectionId: { assignmentId: input.assignmentId, sectionId: input.sectionId } },
      create: {
        assignmentId: input.assignmentId,
        sectionId: input.sectionId,
        userId: attempt.userId,
        status: 'IN_PROGRESS',
        weakTopicCount: result.weakTopics.length,
      },
      update: {
        status: 'IN_PROGRESS',
        weakTopicCount: result.weakTopics.length,
      },
    });

    return { passed: false, remediation };
  }
}
