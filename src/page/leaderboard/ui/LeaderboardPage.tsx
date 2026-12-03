import Link from "next/link";
import { Leaderboard } from "@/widgets/leaderboard";

export const LeaderboardPage = () => {
    return (
        <main className="mx-auto max-w-5xl px-4 py-10">
            <div className="mb-8 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Таблица лидеров</h1>

                <div className={"flex gap-4"}>
                    <Link
                        href="/levels"
                        className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
                    >
                        К уровням
                    </Link>
                    <Link
                        href="/"
                        className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
                    >
                        В меню
                    </Link>
                </div>
            </div>

            <Leaderboard />
        </main>
    );
};
