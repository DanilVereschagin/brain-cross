"use client";

import { useGameStore } from "@/entities/game/model/store";
import { useRiddleGame } from "@/features/play-riddle/model/hooks";

type Props = {
    levelId: number;
};

export const RiddleGame = ({ levelId }: Props) => {
    const run = useGameStore((state) => state.currentRun);
    const completeLevel = useGameStore((state) => state.completeLevel);
    const hasHydrated = useGameStore((state) => state._hasHydrated);

    const {
        questions,
        question,
        questionIndex,
        correctAnswers,
        selectedAnswer,
        elapsed,
        started,
        currentLevelId,
        handleStart,
        handleAnswer,
        handleNext,
    } = useRiddleGame({
        run,
        completeLevel,
        levelId,
    });

    if (!hasHydrated) {
        return <div>Загрузка...</div>;
    }

    if (!run) {
        return <div>Сначала начни новую игру.</div>;
    }

    if (currentLevelId !== levelId) {
        return <div>Этот уровень сейчас недоступен.</div>;
    }

    if (questions.length === 0 || !question) {
        return <div>Задачи для этого уровня не найдены.</div>;
    }

    const isCorrect = selectedAnswer === question.correctAnswer;
    const isLastQuestion = questionIndex === questions.length - 1;

    if (!started) {
        return (
            <div className="w-full h-[90vh] flex justify-center items-center">
                <div
                    className={
                        "p-4 w-fit flex flex-col items-center gap-2 rounded-xl bg-blue-100 border border-blue-300"
                    }
                >
                    <h2 className="text-xl font-semibold">Готов проверить свою логику?</h2>

                    <p className="text-gray-500">
                        Тебя ждут {questions.length} задач. Чем быстрее справишься, тем больше дополнительных очков
                        получишь.
                    </p>

                    <button
                        onClick={handleStart}
                        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        Начать
                    </button>
                </div>
            </div>
        );
    }

    return (
        <main className="w-full h-[90vh] flex justify-center items-center">
            <div className={"w-[50%] flex flex-col gap-4"}>
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Задачи на логику</h1>

                    <span className="p-2 border border-blue-300 rounded-lg bg-blue-100 text-sm text-gray-700">
                        {started ? `${elapsed} сек.` : "Не начато"}
                    </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                    <span>
                        Задача {questionIndex + 1} из {questions.length}
                    </span>

                    <span>Правильных ответов: {correctAnswers}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                    <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{
                            width: `${((questionIndex + (selectedAnswer !== null ? 1 : 0)) / questions.length) * 100}%`,
                        }}
                    />
                </div>
                <section className="rounded-xl border border-blue-300 p-6">
                    <h2 className="mb-6 text-lg font-semibold">{question.question}</h2>

                    <div className="flex flex-col gap-3">
                        {question.answers.map((answer, index) => {
                            const isSelected = selectedAnswer === index;
                            const isRight = question.correctAnswer === index;

                            let answerStyle = "border-gray-200 hover:border-blue-500";

                            if (selectedAnswer !== null && isRight) {
                                answerStyle = "border-green-500 bg-green-50";
                            } else if (isSelected && !isCorrect) {
                                answerStyle = "border-red-500 bg-red-50";
                            }

                            return (
                                <button
                                    key={index}
                                    onClick={() => handleAnswer(index)}
                                    disabled={selectedAnswer !== null}
                                    className={`rounded-lg border p-4 text-left transition-colors disabled:cursor-default ${answerStyle}`}
                                >
                                    <span className="mr-3 font-semibold">{String.fromCharCode(65 + index)}.</span>
                                    {answer}
                                </button>
                            );
                        })}
                    </div>
                </section>
                {selectedAnswer !== null && (
                    <section className="flex flex-col gap-3 rounded-xl bg-blue-100 border border-blue-300 p-5">
                        <h3 className={`font-semibold ${isCorrect ? "text-green-600" : "text-red-600"}`}>
                            {isCorrect ? "Правильно!" : "Неправильно!"}
                        </h3>

                        <p className="text-sm text-gray-600">{question.explanation}</p>

                        <button
                            onClick={handleNext}
                            className="mt-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                        >
                            {isLastQuestion ? "Завершить уровень" : "Следующая задача"}
                        </button>
                    </section>
                )}
            </div>
        </main>
    );
};
