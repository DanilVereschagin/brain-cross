import type { GameRun } from "./types";
import { LEVELS } from "@/entities/data/levels";
import { QUESTION_BANK } from "@/entities/data/questions";
import { shuffleArray } from "@/shared/lib/array";

export type LevelStatus = "completed" | "current" | "locked";

export function getLevelStatus(run: GameRun, levelPosition: number): LevelStatus {
    const levelId = run.levels[levelPosition - 1];

    if (run.progress[levelId]?.completed) {
        return "completed";
    }

    if (levelPosition === run.currentLevel) {
        return "current";
    }

    return "locked";
}

export function generateQuizQuestions() {
    const quizLevels = LEVELS.filter((level) => level.mode === "quiz");

    const questionsByDifficulty = {
        1: shuffleArray(QUESTION_BANK.filter((q) => q.difficulty === 1)),
        2: shuffleArray(QUESTION_BANK.filter((q) => q.difficulty === 2)),
        3: shuffleArray(QUESTION_BANK.filter((q) => q.difficulty === 3)),
    };

    // Количество вопросов каждой сложности для каждого квиза.
    const distribution = [
        { 1: 8, 2: 2, 3: 0 },
        { 1: 6, 2: 4, 3: 0 },
        { 1: 4, 2: 5, 3: 1 },
        { 1: 2, 2: 5, 3: 3 },
        { 1: 0, 2: 4, 3: 6 },
        { 1: 0, 2: 2, 3: 8 },
    ];

    if (quizLevels.length !== distribution.length) {
        throw new Error("Количество квизов не соответствует настройкам сложности");
    }

    const result: Record<number, string[]> = {};

    const usedIndexes = {
        1: 0,
        2: 0,
        3: 0,
    };

    quizLevels.forEach((level, index) => {
        const questions = distribution[index];

        const selectedQuestions = [
            ...questionsByDifficulty[1].slice(usedIndexes[1], usedIndexes[1] + questions[1]),
            ...questionsByDifficulty[2].slice(usedIndexes[2], usedIndexes[2] + questions[2]),
            ...questionsByDifficulty[3].slice(usedIndexes[3], usedIndexes[3] + questions[3]),
        ];

        usedIndexes[1] += questions[1];
        usedIndexes[2] += questions[2];
        usedIndexes[3] += questions[3];

        if (selectedQuestions.length !== 10) {
            throw new Error(`Недостаточно вопросов для квиза ${level.id}`);
        }

        result[level.id] = shuffleArray(selectedQuestions).map((question) => question.id);
    });

    return result;
}

export function getRequiredCorrectAnswers(levelId: number): number {
    const quizLevels = LEVELS.filter((level) => level.mode === "quiz");

    const quizIndex = quizLevels.findIndex((level) => level.id === levelId);

    if (quizIndex === -1) {
        return 5;
    }

    return Math.min(10, 5 + quizIndex);
}
