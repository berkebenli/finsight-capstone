export type TransactionType = 'income' | 'expense';
export type SpendingNature = 'essential' | 'impulsive' | 'goal_oriented' | 'unknown';
export type MoodSuggestion =
    | 'happy'
    | 'sad'
    | 'anxious'
    | 'neutral'
    | 'reward'
    | 'obligatory'
    | 'motivated';

export type TransactionAnalysis = {
    sentimentScore: number;
    spendingNature: SpendingNature;
    moodSuggestion: MoodSuggestion;
    analysisSource: 'gemini' | 'bert_rules';
    suggestedTitle?: string;
    suggestedAmount?: number;
    suggestedCategory?: string;
    suggestedMoodTag?: string;
};

export type Transaction = {
    id: string;
    title: string;
    amount: number;
    type: TransactionType;
    date: string; // ISO
    description?: string;
    categoryId?: string;
    moodTagId?: string;
    sentimentScore?: number;
    spendingNature?: SpendingNature;
};
