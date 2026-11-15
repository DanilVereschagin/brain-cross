import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { GameRun } from "@/entities/game/model/types";
import { getCellKey, getWordCells } from "@/features/play-crossword/model/lib";
import { CROSSWORD_LEVELS } from "@/entities/data/crossword";

type Props = {
    run: GameRun | null;
    completeLevel: (score: number) => void;
    levelId: number;
};

type CrosswordCell = {
    row: number;
    col: number;
    letter: string;
    number?: number;
    wordIds: string[];
};

type CellAnswers = Record<string, string>;

export const useCrosswordGame = ({ run, completeLevel, levelId }: Props) => {
    const router = useRouter();

    const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
    const [selectedCell, setSelectedCell] = useState<{
        row: number;
        col: number;
    } | null>(null);

    const [answers, setAnswers] = useState<CellAnswers>({});
    const [started, setStarted] = useState(false);
    const [finished, setFinished] = useState(false);
    const [elapsed, setElapsed] = useState(0);

    const startedAt = useRef<number | null>(null);
    const finishedRef = useRef(false);

    const level = CROSSWORD_LEVELS[levelId];
    const words = useMemo(() => level.words, [level.words]);

    const currentPosition = run?.currentLevel;
    const currentLevelId = currentPosition ? run?.levels[currentPosition - 1] : undefined;

    const grid = useMemo(() => {
        const cells: Record<string, CrosswordCell> = {};

        words.forEach((word) => {
            const letters = Array.from(word.answer);
            const wordCells = getWordCells(word);

            wordCells.forEach(({ row, col }, index) => {
                const key = getCellKey(row, col);
                const existingCell = cells[key];

                if (existingCell) {
                    existingCell.wordIds.push(word.id);

                    if (index === 0) {
                        existingCell.number = word.number;
                    }
                } else {
                    cells[key] = {
                        row,
                        col,
                        letter: letters[index],
                        number: index === 0 ? word.number : undefined,
                        wordIds: [word.id],
                    };
                }
            });
        });

        return cells;
    }, [words]);

    const rows = Object.values(grid).map((cell) => cell.row);
    const cols = Object.values(grid).map((cell) => cell.col);

    const gridHeight = rows.length > 0 ? Math.max(...rows) + 1 : 0;
    const gridWidth = cols.length > 0 ? Math.max(...cols) + 1 : 0;

    const selectedWord = words.find((word) => word.id === selectedWordId);

    const selectedWordCells = selectedWord ? getWordCells(selectedWord) : [];

    const selectedCellIndex = selectedWordCells.findIndex(
        (cell) => cell.row === selectedCell?.row && cell.col === selectedCell?.col,
    );

    const isComplete = Object.entries(grid).every(([key, cell]) => answers[key] === cell.letter);

    const handleStart = () => {
        if (started || words.length === 0) return;

        const firstWord = words[0];
        const firstCell = getWordCells(firstWord)[0];

        setSelectedWordId(firstWord.id);
        setSelectedCell(firstCell);

        startedAt.current = performance.now();
        setStarted(true);
    };

    const selectCell = (row: number, col: number) => {
        const cell = grid[getCellKey(row, col)];

        if (!cell || !started || finished) return;

        const availableWords = words.filter((word) => cell.wordIds.includes(word.id));

        const currentWordIsAvailable = availableWords.some((word) => word.id === selectedWordId);

        const nextWord = currentWordIsAvailable
            ? (availableWords.find((word) => word.id !== selectedWordId) ?? availableWords[0])
            : availableWords[0];

        setSelectedWordId(nextWord.id);
        setSelectedCell({ row, col });
    };

    const selectWord = (wordId: string) => {
        const word = words.find((item) => item.id === wordId);

        if (!word || !started || finished) return;

        const wordCells = getWordCells(word);

        const firstEmptyCell = wordCells.find(({ row, col }) => {
            return !answers[getCellKey(row, col)];
        });

        setSelectedWordId(wordId);
        setSelectedCell(firstEmptyCell ?? wordCells[0]);
    };

    const changeDirection = () => {
        if (!selectedCell) return;

        const cell = grid[getCellKey(selectedCell.row, selectedCell.col)];

        if (!cell) return;

        const nextWord = words.find((word) => cell.wordIds.includes(word.id) && word.id !== selectedWordId);

        if (nextWord) {
            setSelectedWordId(nextWord.id);
        }
    };

    const moveCursor = (direction: -1 | 1) => {
        if (selectedCellIndex === -1 || selectedWordCells.length === 0) return;

        const nextIndex = selectedCellIndex + direction;

        if (nextIndex < 0 || nextIndex >= selectedWordCells.length) return;

        setSelectedCell(selectedWordCells[nextIndex]);
    };

    const finishGame = (nextAnswers: CellAnswers) => {
        if (finishedRef.current) return;

        const allCorrect = Object.entries(grid).every(([key, cell]) => nextAnswers[key] === cell.letter);

        if (!allCorrect || startedAt.current === null) return;

        finishedRef.current = true;
        setFinished(true);

        const finalTime = Math.floor((performance.now() - startedAt.current) / 1000);

        const score = words.length * 100 + Math.max(0, 300 - finalTime);

        completeLevel(score);
        router.push("/levels");
    };

    const handleLetter = (value: string) => {
        if (!started || finished || !selectedCell || !selectedWord) return;

        const letter = value.toLocaleUpperCase("ru-RU");

        if (!/^[А-ЯЁ]$/.test(letter)) return;

        const key = getCellKey(selectedCell.row, selectedCell.col);
        const nextAnswers = {
            ...answers,
            [key]: letter,
        };

        setAnswers(nextAnswers);
        finishGame(nextAnswers);

        moveCursor(1);
    };

    const handleBackspace = () => {
        if (!started || finished || !selectedCell || !selectedWord) return;

        const key = getCellKey(selectedCell.row, selectedCell.col);

        if (answers[key]) {
            const nextAnswers = { ...answers };
            delete nextAnswers[key];
            setAnswers(nextAnswers);
            return;
        }

        moveCursor(-1);
    };

    useEffect(() => {
        if (!started || finished) return;

        const interval = setInterval(() => {
            if (startedAt.current !== null) {
                setElapsed(Math.floor((performance.now() - startedAt.current) / 1000));
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [started, finished]);

    useEffect(() => {
        if (!started || finished) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                moveCursor(1);
            }

            if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                moveCursor(-1);
            }

            if (event.key === "Backspace") {
                event.preventDefault();
                handleBackspace();
            }

            if (/^[а-яё]$/i.test(event.key)) {
                event.preventDefault();
                handleLetter(event.key);
            }

            if (event.key === " " || event.key === "Tab") {
                event.preventDefault();
                changeDirection();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    return {
        level,
        words,
        grid,
        gridHeight,
        gridWidth,
        answers,
        selectedWord,
        selectedWordId,
        selectedCell,
        started,
        finished,
        elapsed,
        isComplete,
        currentLevelId,
        handleStart,
        selectCell,
        selectWord,
        changeDirection,
        handleLetter,
        handleBackspace,
    };
};
