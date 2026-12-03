"use client";

import { useRouter } from "next/navigation";
import cn from "classnames";
import { LEVELS } from "@/entities/data/levels";
import { useGameStore } from "@/entities/game/model/store";
import { getLevelStatus } from "@/entities/game/model/game-utils";
import { LockKeyhole, Check, Play, X } from "lucide-react";
import Link from "next/link";

export const LevelMap = () => {
    const router = useRouter();

    const currentRun = useGameStore((state) => state.currentRun);
    const startNewGame = useGameStore((state) => state.startNewGame);
    const finishGame = useGameStore((state) => state.finishGame);

    const allLevelsCompleted =
        currentRun !== null && currentRun.levels.every((levelId) => currentRun.progress[levelId]?.completed === true);

    if (!currentRun) return null;

    return (
        <div className="mx-auto max-w-[80%]">
            <div className="p-2 mb-8 flex justify-between items-center bg-blue-100 border border-blue-300 rounded-xl">
                <h1 className="p-2 text-3xl font-bold bg-white border border-blue-300 rounded-xl">BrainCross</h1>
                <Link
                    href="/leaderboard"
                    className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
                >
                    Таблица лидеров
                </Link>
                <p className="p-2 text-lg w-fit bg-white border border-blue-300 rounded-xl">
                    Очки: {currentRun.totalScore}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                {currentRun.levels.map((levelId, index) => {
                    const level = LEVELS.find((item) => item.id === levelId);

                    if (!level) return null;

                    const position = index + 1;

                    const status = getLevelStatus(currentRun, position);

                    const isCurrent = status === "current";
                    const isCompleted = status === "completed";
                    const isFail = currentRun.progress[levelId]?.score === 0;

                    const additionalStyles = isCurrent
                        ? "border-blue-500 bg-blue-50 hover:bg-blue-100"
                        : !isCompleted
                          ? "border-gray-200 bg-gray-100 opacity-60"
                          : isFail
                            ? "border-red-500 bg-red-50"
                            : "border-green-300 bg-green-50";

                    const message = isCompleted
                        ? `Пройдено: ${currentRun.progress[levelId]?.score} очков`
                        : isCurrent
                          ? "Доступен"
                          : "Заблокирован";

                    return (
                        <button
                            key={levelId}
                            disabled={!isCurrent}
                            onClick={() => {
                                router.push(`/game/${levelId}`);
                            }}
                            className={cn(
                                "flex flex-col items-center gap-3 rounded-xl border p-5 transition",
                                additionalStyles,
                            )}
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                                {isCompleted ? (
                                    isFail ? (
                                        <X className={"text-red-500"} />
                                    ) : (
                                        <Check className="text-green-600" />
                                    )
                                ) : isCurrent ? (
                                    <Play className="text-blue-600" />
                                ) : (
                                    <LockKeyhole className="text-gray-400" />
                                )}
                            </div>

                            <span className="font-bold">Уровень {position}</span>
                            <span className="text-center text-sm">{level.title}</span>
                            <span className="text-xs text-gray-500">{message}</span>
                        </button>
                    );
                })}
            </div>

            <div className="mt-8 flex justify-between">
                <button
                    onClick={startNewGame}
                    className="rounded-lg bg-red-500 px-8 py-3 font-semibold text-white transition hover:bg-red-700"
                >
                    Сбросить процесс
                </button>
                {allLevelsCompleted && (
                    <button
                        onClick={finishGame}
                        className="rounded-lg bg-green-600 px-8 py-3 font-semibold text-white transition hover:bg-green-700"
                    >
                        Завершить кампанию
                    </button>
                )}
            </div>
        </div>
    );
};
