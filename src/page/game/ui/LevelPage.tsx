import { QuizGame } from "@/features/play-quiz";
import { notFound } from "next/navigation";
import { LEVELS } from "@/entities/data/levels";
import { MemoryGame } from "@/features/play-memory";
import { RiddleGame } from "@/features/play-riddle";
import { CrosswordGame } from "@/features/play-crossword";

interface Props {
    params: Promise<{
        levelId: string;
    }>;
}

export const LevelPage = async ({ params }: Props) => {
    const { levelId } = await params;

    if (!levelId) {
        notFound();
    }

    const level = LEVELS.find((item) => item.id === Number(levelId));

    if (!level) {
        notFound();
    }

    switch (level.mode) {
        case "quiz":
            return <QuizGame levelId={Number(levelId)} />;
        case "crossword":
            return <CrosswordGame levelId={Number(levelId)} />;
        case "memory":
            return <MemoryGame levelId={Number(levelId)} />;
        case "riddle":
            return <RiddleGame levelId={Number(levelId)} />;
        default:
            return <div>Неизвестный режим.</div>;
    }
};
