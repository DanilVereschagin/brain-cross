"use client";

import { useGameStore } from "@/entities/game/model/store";
import { useCrosswordGame } from "@/features/play-crossword/model/hooks";

type Props = {
    levelId: number;
};

export const CrosswordGame = ({ levelId }: Props) => {
    const run = useGameStore((state) => state.currentRun);
    const completeLevel = useGameStore((state) => state.completeLevel);
    const hasHydrated = useGameStore((state) => state._hasHydrated);

    const {
        level,
        words,
        grid,
        gridHeight,
        gridWidth,
        answers,
        selectedWord,
        selectedCell,
        started,
        elapsed,
        currentLevelId,
        handleStart,
        selectCell,
        selectWord,
        changeDirection,
    } = useCrosswordGame({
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

    if (!level || words.length === 0) {
        return <div>Кроссворд для этого уровня не найден.</div>;
    }

    const isSelectedCell = (row: number, col: number) => selectedCell?.row === row && selectedCell?.col === col;

    const isSelectedWordCell = (row: number, col: number) => {
        if (!selectedWord) return false;

        return Array.from(selectedWord.answer).some((_, index) => {
            const cellRow = selectedWord.row + (selectedWord.direction === "down" ? index : 0);
            const cellCol = selectedWord.col + (selectedWord.direction === "across" ? index : 0);

            return cellRow === row && cellCol === col;
        });
    };

    return (
        <main className="w-full h-[90vh] flex flex-col justify-center items-center p-6 overflow-auto">
            <div className={"w-[50%] flex flex-col gap-4"}>
                <header className="w-full flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{level.title}</h1>
                        <p className="text-sm text-gray-500">Заполни все клетки правильно</p>
                    </div>

                    <div className="p-2 text-sm font-medium border border-blue-500 text-blue-500 rounded-lg">
                        Время: {elapsed} сек.
                    </div>
                </header>

                {!started ? (
                    <section className="flex flex-col items-center gap-4 rounded-xl border p-8 text-center">
                        <h2 className="text-xl font-semibold">Готов решить кроссворд?</h2>

                        <p className="text-gray-500">
                            Выбирай клетки и вводи буквы с клавиатуры. Для переключения направления используй пробел.
                        </p>

                        <button
                            onClick={handleStart}
                            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                        >
                            Начать
                        </button>
                    </section>
                ) : (
                    <>
                        <div className="flex flex-col items-center gap-3">
                            <div
                                className="grid gap-1"
                                style={{
                                    gridTemplateColumns: `repeat(${gridWidth}, minmax(0, 1fr))`,
                                    width: "min(100%, 520px)",
                                }}
                            >
                                {Array.from({ length: gridHeight }, (_, row) =>
                                    Array.from({ length: gridWidth }, (_, col) => {
                                        const key = `${row}-${col}`;
                                        const cell = grid[key];

                                        if (!cell) {
                                            return <div key={key} className="aspect-square" />;
                                        }

                                        const selected = isSelectedCell(row, col);
                                        const inSelectedWord = isSelectedWordCell(row, col);
                                        const value = answers[key] ?? "";

                                        return (
                                            <button
                                                key={key}
                                                onClick={() => selectCell(row, col)}
                                                className={
                                                    `relative flex aspect-square items-center justify-center border text-lg font-bold uppercase transition-colors text-gray-900` +
                                                    `${
                                                        selected
                                                            ? "border-blue-600 bg-blue-200"
                                                            : inSelectedWord
                                                              ? "border-blue-300 bg-blue-50"
                                                              : "border-gray-400 bg-white"
                                                    }`
                                                }
                                            >
                                                {cell.number && (
                                                    <span className="absolute left-1 top-0.5 text-[9px] font-normal">
                                                        {cell.number}
                                                    </span>
                                                )}

                                                {value}
                                            </button>
                                        );
                                    }),
                                )}
                            </div>

                            <p className="text-center text-sm text-gray-500">
                                Выбери клетку и вводи буквы на клавиатуре. Нажми пробел, чтобы переключить направление.
                            </p>

                            <button
                                onClick={changeDirection}
                                className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
                            >
                                Переключить направление
                            </button>
                        </div>

                        <section className="rounded-xl border p-5">
                            <h2 className="mb-3 font-semibold">
                                {selectedWord
                                    ? `Слово №${selectedWord.number} — ${
                                          selectedWord.direction === "across" ? "по горизонтали" : "по вертикали"
                                      }`
                                    : "Выбери слово"}
                            </h2>

                            {selectedWord && <p className="mb-4 text-gray-600">{selectedWord.clue}</p>}

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <h3 className="mb-2 font-semibold">По горизонтали</h3>

                                    <div className="flex flex-col gap-2">
                                        {words
                                            .filter((word) => word.direction === "across")
                                            .map((word) => (
                                                <button
                                                    key={word.id}
                                                    onClick={() => selectWord(word.id)}
                                                    className={`rounded-lg p-2 text-left text-sm ${
                                                        selectedWord?.id === word.id
                                                            ? "bg-blue-100 text-blue-800"
                                                            : "hover:bg-gray-100"
                                                    }`}
                                                >
                                                    <span className="mr-2 font-semibold">{word.number}.</span>
                                                    {word.clue}
                                                </button>
                                            ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="mb-2 font-semibold">По вертикали</h3>

                                    <div className="flex flex-col gap-2">
                                        {words
                                            .filter((word) => word.direction === "down")
                                            .map((word) => (
                                                <button
                                                    key={word.id}
                                                    onClick={() => selectWord(word.id)}
                                                    className={`rounded-lg p-2 text-left text-sm ${
                                                        selectedWord?.id === word.id
                                                            ? "bg-blue-100 text-blue-800"
                                                            : "hover:bg-gray-100"
                                                    }`}
                                                >
                                                    <span className="mr-2 font-semibold">{word.number}.</span>
                                                    {word.clue}
                                                </button>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </div>
        </main>
    );
};
