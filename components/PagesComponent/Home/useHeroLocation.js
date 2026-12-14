'use client';

import { useState } from 'react';

export default function useHeroLocation(scope = 'default') {
    const [selections, setSelections] = useState({});

    const current = selections[scope] || {
        location: {},
        radius: 0
    };

    const saveLocation = (location, radius = 0) => {
        setSelections(previous => ({
            ...previous,
            [scope]: {
                location: { ...location },
                radius: Number(radius) || 0
            }
        }));
        return true;
    };

    const resetLocation = () => {
        setSelections(previous => ({
            ...previous,
            [scope]: {
                location: {},
                radius: 0
            }
        }));
    };

    return {
        location: current.location,
        radius: current.radius,
        saveLocation,
        resetLocation
    };
}