import { AiLearningPort, GeneratedQuestion, SectionDraft } from '@/lib/ai/ai-port';

export class MockAiLearningService implements AiLearningPort {
  async buildSections(input: { rawText: string; targetLanguage: string }): Promise<SectionDraft[]> {
    const chunks = input.rawText
      .split(/\n\n+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 5);

    return chunks.map((chunk, index) => ({
      sourceTopicKey: `topic-${index + 1}`,
      title: `Abschnitt ${index + 1}`,
      explanation: `[${input.targetLanguage}] ${chunk}`,
    }));
  }

  async buildQuiz(input: { sectionTitle: string; sectionText: string; count: number }): Promise<GeneratedQuestion[]> {
    return Array.from({ length: input.count }).map((_, index) => ({
      prompt: `${input.sectionTitle}: Verständnisfrage ${index + 1}`,
      multiSelect: false,
      difficulty: 1,
      options: [
        { label: `Kernaussage aus: ${input.sectionText.slice(0, 40)}...`, isCorrect: true },
        { label: 'Ablenkende Antwort A', isCorrect: false },
        { label: 'Ablenkende Antwort B', isCorrect: false },
      ],
      explanation: 'Die richtige Antwort referenziert den Kerninhalt des Lernabschnitts.',
    }));
  }

  async buildRemediation(input: { sectionTitle: string; weakTopics: string[] }): Promise<{ text: string; followUpQuestions: GeneratedQuestion[] }> {
    return {
      text: `Nachschulung für ${input.sectionTitle}: Fokus auf ${input.weakTopics.join(', ')}.`,
      followUpQuestions: [
        {
          prompt: `Kontrollfrage zu ${input.weakTopics[0] ?? 'dem Thema'}`,
          multiSelect: false,
          difficulty: 2,
          options: [
            { label: 'Richtige Wiederholungsantwort', isCorrect: true },
            { label: 'Falsche Option', isCorrect: false },
          ],
        },
      ],
    };
  }
}
