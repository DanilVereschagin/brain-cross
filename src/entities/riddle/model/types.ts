export type RiddleQuestion = {
    id: string;
    question: string;
    answers: string[];
    correctAnswer: number;
    explanation: string;
};

export type RiddleLevel = {
    levelId: number;
    questions: RiddleQuestion[];
};
