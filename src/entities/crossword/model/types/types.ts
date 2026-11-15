export type CrosswordDirection = "across" | "down";

export type CrosswordWord = {
    id: string;
    number: number;
    direction: CrosswordDirection;
    row: number;
    col: number;
    answer: string;
    clue: string;
};

export type CrosswordLevel = {
    levelId: number;
    title: string;
    words: CrosswordWord[];
};
