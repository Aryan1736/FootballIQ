import { useEffect, useState } from "react";
import { getCachedStandings, getStandings } from "../services/footballService";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import StandingsTable from "../components/StandingsTable";
import { getLeague } from "../lib/leagues";

function StandingsPage() {
    const [league, setLeague] = useState(localStorage.getItem("league") || "PL");
    const [standings, setStandings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const selectedLeague = getLeague(league);

    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();
        localStorage.setItem("league", league);

        Promise.resolve()
            .then(() => {
                if (cancelled) {
                    return null;
                }

                const forceRefresh = reloadKey > 0;
                if (!forceRefresh) {
                    const cached = getCachedStandings(league);
                    if (cached !== null) {
                        setStandings(cached);
                        setError("");
                        setLoading(false);
                        return null;
                    }
                }

                setLoading(true);
                setError("");
                return getStandings(league, { signal: controller.signal, forceRefresh });
            })
            .then((response) => {
                if (!cancelled && response) {
                    setStandings(response.data);
                }
            })
            .catch((err) => {
                if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
                    return;
                }
                if (!cancelled) {
                    setError("Could not load standings from the backend.");
                }
            })
            .finally(() => {
                if (!cancelled && !controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [league, reloadKey]);

    return (
        <AppShell
            league={league}
            setLeague={setLeague}
            eyebrow="Standings"
            title={`${selectedLeague.name} table`}
            description="Compare position, form, goal difference, and points with a cleaner table built for quick scanning."
            meta={[
                { label: "Teams", value: standings.length || "--" },
                { label: "Leader", value: standings[0]?.points ?? "--" }
            ]}
        >
            {loading && (
                <div className="h-96 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]" />
            )}

            {!loading && error && (
                <EmptyState
                    title="Standings unavailable"
                    message={error}
                    onRetry={() => setReloadKey((k) => k + 1)}
                />
            )}

            {!loading && !error && <StandingsTable standings={standings} league={league} />}
        </AppShell>
    );
}

export default StandingsPage;
