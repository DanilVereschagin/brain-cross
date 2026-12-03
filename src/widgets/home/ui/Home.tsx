import Link from "next/link";

export const Home = () => {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6">
            <h1 className="text-5xl font-bold">BrainCross</h1>

            <p className="text-gray-500">Испытай свою память, логику и скорость.</p>

            <Link
                href="/levels"
                className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
            >
                Продолжить
            </Link>

            <Link
                href="/leaderboard"
                className="rounded-lg bg-blue-500 text-white px-5 py-2 transition border hover:bg-white hover:border-blue-500 hover:text-blue-500"
            >
                Таблица лидеров
            </Link>
        </main>
    );
};
