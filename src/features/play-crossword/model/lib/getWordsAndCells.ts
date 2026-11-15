import { CrosswordWord } from "@/entities/crossword";

export const getCellKey = (row: number, col: number) => `${row}-${col}`;

export const getWordCells = (word: CrosswordWord) => {
    return Array.from(word.answer).map((_, index) => ({
        row: word.row + (word.direction === "down" ? index : 0),
        col: word.col + (word.direction === "across" ? index : 0),
    }));
};
