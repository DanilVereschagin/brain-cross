"use client";

import { useGameStore } from "@/entities/game/model/store";
import type { CompletedRun } from "@/entities/game/model/types";

function formatDuration(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours} ч. ${minutes} мин. ${seconds} сек.`;
    }

    return `${minutes} мин. ${seconds} сек.`;
}

function formatDate(date: string): string {
    return new Date(date).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function Leaderboard() {
    const leaderboard = useGameStore((state) => state.leaderboard);
    const hasHydrated = useGameStore((state) => state._hasHydrated);

    const sortedLeaderboard: CompletedRun[] = [...leaderboard].sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
            return b.totalScore - a.totalScore;
        }

        return a.totalTime - b.totalTime;
    });

    if (!hasHydrated) {
        return <div>Загрузка...</div>;
    }

    if (sortedLeaderboard.length === 0) {
        return (
            <div className="rounded-xl border border-blue-500 bg-white p-8 text-center">
                <p className="text-lg text-blue-500">Пока здесь нет завершённых прохождений.</p>

                <p className="mt-2 text-sm text-blue-500">Завершите все 20 уровней, чтобы попасть в таблицу лидеров.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-blue-500">
            <table className="w-full border-collapse text-left">
                <thead className="bg-blue-300 ">
                    <tr>
                        <th className="px-4 py-3">Место</th>
                        <th className="px-4 py-3">Очки</th>
                        <th className="px-4 py-3">Время</th>
                        <th className="px-4 py-3">Дата завершения</th>
                    </tr>
                </thead>

                <tbody>
                    {sortedLeaderboard.map((run, index) => (
                        <tr key={run.id} className="border-t border-blue-500 bg-blue-100">
                            <td className="px-4 py-4 font-semibold">{index + 1}</td>

                            <td className="px-4 py-4 font-semibold">{run.totalScore.toLocaleString("ru-RU")}</td>

                            <td className="px-4 py-4">{formatDuration(run.totalTime)}</td>

                            <td className="px-4 py-4">{formatDate(run.finishedAt)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
