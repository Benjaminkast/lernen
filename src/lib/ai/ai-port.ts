import { SupportedLanguageCode } from '@/lib/i18n/languages';

export type SectionDraft = {
  sourceTopicKey: string;
  title: string;
  explanation: string;
};

export type GeneratedQuestion = {
  prompt: string;
  multiSelect: boolean;
  difficulty: number;
  options: { label: string; isCorrect: boolean }[];
  explanation?: string;
};

export interface AiLearningPort {
  buildSections(input: {
    rawText: string;
    sourceLanguage: string;
    targetLanguage: SupportedLanguageCode;
  }): Promise<SectionDraft[]>;

  buildQuiz(input: {
    sectionTitle: string;
    sectionText: string;
    targetLanguage: SupportedLanguageCode;
    count: number;
  }): Promise<GeneratedQuestion[]>;

  buildRemediation(input: {
    sectionTitle: string;
    weakTopics: string[];
    targetLanguage: SupportedLanguageCode;
  }): Promise<{ text: string; followUpQuestions: GeneratedQuestion[] }>;
}
