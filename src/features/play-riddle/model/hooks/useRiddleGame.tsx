import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { GameRun } from "@/entities/game/model/types";
import { RIDDLE_LEVELS } from "@/entities/data/riddles";

type Props = {
    run: GameRun | null;
    completeLevel: (score: number) => void;
    levelId: number;
};

export const useRiddleGame = ({ run, completeLevel, levelId }: Props) => {
    const router = useRouter();

    const [questionIndex, setQuestionIndex] = useState(0);
    const [correctAnswers, setCorrectAnswers] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [elapsed, setElapsed] = useState(0);
    const [started, setStarted] = useState(false);
    const [finished, setFinished] = useState(false);

    const startedAt = useRef<number | null>(null);

    const level = RIDDLE_LEVELS[levelId];
    const questions = level?.questions ?? [];
    const question = questions[questionIndex];

    const currentPosition = run?.currentLevel;
    const currentLevelId = currentPosition ? run?.levels[currentPosition - 1] : undefined;

    useEffect(() => {
        if (!started || finished) return;

        const interval = setInterval(() => {
            if (startedAt.current !== null) {
                setElapsed(Math.floor((performance.now() - startedAt.current) / 1000));
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [started, finished]);

    const handleStart = () => {
        if (started || questions.length === 0) return;

        startedAt.current = performance.now();
        setStarted(true);
    };

    const handleAnswer = (answerIndex: number) => {
        if (!started || selectedAnswer !== null || !question || finished) return;

        setSelectedAnswer(answerIndex);

        if (answerIndex === question.correctAnswer) {
            setCorrectAnswers((count) => count + 1);
        }
    };

    const handleNext = () => {
        if (selectedAnswer === null || finished) return;

        if (questionIndex + 1 < questions.length) {
            setQuestionIndex((index) => index + 1);
            setSelectedAnswer(null);
            return;
        }

        setFinished(true);

        const passed = correctAnswers >= 3;
        const score = passed ? correctAnswers * 100 + Math.max(0, 200 - elapsed) : 0;

        completeLevel(score);
        router.push("/levels");
    };

    return {
        questions,
        question,
        questionIndex,
        correctAnswers,
        selectedAnswer,
        elapsed,
        started,
        finished,
        currentLevelId,
        handleStart,
        handleAnswer,
        handleNext,
    };
};
