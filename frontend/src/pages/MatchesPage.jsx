import { useEffect, useMemo, useState } from "react";
import {
    getCachedFinishedMatches,
    getCachedMatches,
    getFinishedMatches,
    getMatches
} from "../services/footballService";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import MatchCard from "../components/MatchCard";
import { getLeague } from "../lib/leagues";

function MatchesPage() {
    const [league, setLeague] = useState(localStorage.getItem("league") || "PL");
    const [showResults, setShowResults] = useState(
        new URLSearchParams(window.location.search).get("tab") === "results"
    );
    const [clubFilter, setClubFilter] = useState("");
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const selectedLeague = getLeague(league);

    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();
        localStorage.setItem("league", league);

        const fetchMatches = showResults ? getFinishedMatches : getMatches;
        const peekMatches = showResults ? getCachedFinishedMatches : getCachedMatches;

        Promise.resolve()
            .then(() => {
                if (cancelled) {
                    return null;
                }

                const forceRefresh = reloadKey > 0;
                if (!forceRefresh) {
                    const cached = peekMatches(league);
                    if (cached !== null) {
                        setMatches(cached);
                        setError("");
                        setLoading(false);
                        return null;
                    }
                }

                setLoading(true);
                setError("");
                return fetchMatches(league, { signal: controller.signal, forceRefresh });
            })
            .then((response) => {
                if (!cancelled && response) {
                    setMatches(response.data);
                }
            })
            .catch((err) => {
                if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
                    return;
                }
                if (!cancelled) {
                    setError("Could not load match data from the backend.");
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
    }, [league, showResults, reloadKey]);

    const filteredMatches = useMemo(() => {
        const query = clubFilter.trim().toLowerCase();
        if (!query) {
            return matches;
        }
        return matches.filter(
            (match) =>
                match.homeTeam?.toLowerCase().includes(query)
                || match.awayTeam?.toLowerCase().includes(query)
        );
    }, [matches, clubFilter]);

    const groupedMatches = useMemo(() => {
        return filteredMatches.reduce((groups, match) => {
            const date = new Date(match.matchDate).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric"
            });

            return {
                ...groups,
                [date]: [...(groups[date] || []), match]
            };
        }, {});
    }, [filteredMatches]);

    return (
        <AppShell
            league={league}
            setLeague={setLeague}
            leagueLogo={selectedLeague.logo}
            eyebrow={`${selectedLeague.shortName} · ${showResults ? "Results" : "Fixtures"}`}
            title={`${selectedLeague.name} ${showResults ? "results" : "fixtures"}`}
            description="Matchday-grouped fixtures and full-time scores across the season."
            meta={[
                { label: "View", value: showResults ? "FT" : "Upcoming" },
                { label: "Matches", value: loading ? "--" : (filteredMatches.length || "--") }
            ]}
        >
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex w-full rounded-full border border-white/10 bg-[#0E1114] p-1 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => setShowResults(false)}
                        className={`flex-1 rounded-full px-5 py-2 text-sm font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 sm:flex-initial ${
                            !showResults
                                ? "bg-emerald-300 text-zinc-950"
                                : "text-zinc-300 hover:bg-white/10 hover:text-white"
                        }`}
                    >
                        Upcoming
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowResults(true)}
                        className={`flex-1 rounded-full px-5 py-2 text-sm font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 sm:flex-initial ${
                            showResults
                                ? "bg-emerald-300 text-zinc-950"
                                : "text-zinc-300 hover:bg-white/10 hover:text-white"
                        }`}
                    >
                        Results
                    </button>
                </div>

                <input
                    type="search"
                    value={clubFilter}
                    onChange={(event) => setClubFilter(event.target.value)}
                    placeholder="Filter by club..."
                    aria-label="Filter matches by club"
                    className="h-11 w-full rounded-full border border-white/10 bg-[#0E1114] px-4 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-emerald-300 sm:w-64"
                />
            </div>

            {loading && (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div
                            key={item}
                            className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#0E1114]"
                        />
                    ))}
                </div>
            )}

            {!loading && error && (
                <EmptyState
                    title="Matches unavailable"
                    message={error}
                    onRetry={() => setReloadKey((k) => k + 1)}
                />
            )}

            {!loading && !error && filteredMatches.length === 0 && (
                <EmptyState
                    title="No matches found"
                    message={
                        clubFilter.trim()
                            ? `No ${showResults ? "results" : "upcoming fixtures"} matched "${clubFilter.trim()}".`
                            : "Try another league or switch between upcoming fixtures and results."
                    }
                    onRetry={clubFilter.trim() ? () => setClubFilter("") : undefined}
                    actionLabel="Clear filter"
                />
            )}

            {!loading && !error && filteredMatches.length > 0 && (
                <div className="space-y-6">
                    {Object.entries(groupedMatches).map(([date, dailyMatches]) => (
                        <section key={date} className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
                            <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                                <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                                    {date}
                                </h2>
                                <span className="tabular-nums shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-400">
                                    {dailyMatches.length} {dailyMatches.length === 1 ? "match" : "matches"}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                                {dailyMatches.map((match) => (
                                    <MatchCard
                                        key={match.matchId}
                                        league={league}
                                        match={match}
                                        showLeague={false}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            )}
        </AppShell>
    );
}

export default MatchesPage;
