"use client";

import { useEffect, useState } from "react";
import { readStayDashboard } from "./offlineBackend";

export function useStayDashboard(section, userId) {
    const [state, setState] = useState({
        rows: [],
        loading: true,
        error: "",
        next: null,
        total: null
    });

    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        setState({
            rows: [],
            loading: Boolean(userId),
            error: "",
            next: null,
            total: null
        });

        if (!userId) return;

        async function load() {
            try {
                const result = await readStayDashboard(section, {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setState({
                        ...result,
                        loading: false,
                        error: ""
                    });
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setState({
                        rows: [],
                        loading: false,
                        next: null,
                        total: null,
                        error: "Unable to load Short Stay records."
                    });
                }
            }
        }

        void load();

        return () => controller.abort();
    }, [section, userId, revision]);

    return {
        ...state,
        refresh: () => setRevision(value => value + 1)
    };
}