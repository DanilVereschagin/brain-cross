"use client";

import { useGameStore } from "@/entities/game/model/store";
import { NotLevelMap } from "@/widgets/level-map";
import { Home } from "@/widgets/home";

export const HomePage = () => {
    const currentRun = useGameStore((state) => state.currentRun);
    const hasHydrated = useGameStore((state) => state._hasHydrated);

    if (!hasHydrated) {
        return <div>Загрузка...</div>;
    }

    if (!currentRun) {
        return <NotLevelMap />;
    }

    return <Home />;
};
