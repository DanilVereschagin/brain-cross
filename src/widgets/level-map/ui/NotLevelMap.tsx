import { useGameStore } from "@/entities/game/model/store";
import Link from "next/link";

export const NotLevelMap = () => {
    const startNewGame = useGameStore((state) => state.startNewGame);

    return (
        <div className={"h-[90vh] flex justify-center items-center"}>
            <div className="p-4 w-max h-max flex flex-col items-center gap-4 bg-blue-100 border border-blue-300 rounded-xl">
                <h1 className="text-3xl font-bold">BrainCross</h1>

                <p>У тебя пока нет активной игры.</p>

                <button
                    onClick={startNewGame}
                    className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
                >
                    Начать игру
                </button>

                <Link
                    href="/leaderboard"
                    className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
                >
                    Таблица лидеров
                </Link>
            </div>
        </div>
    );
};
