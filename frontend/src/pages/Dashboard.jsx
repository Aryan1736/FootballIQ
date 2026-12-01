import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    getCachedFinishedMatches,
    getCachedMatches,
    getCachedStandings,
    getCachedTopScorers,
    getFinishedMatches,
    getMatches,
    getStandings,
    getTopScorers
} from "../services/footballService";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LatestResults from "../components/LatestResults";
import MatchCard from "../components/MatchCard";
import StandingsTable from "../components/StandingsTable";
import TopScorers from "../components/TopScorers";
import { getLeague } from "../lib/leagues";
import { useAuth } from "../context/useAuth";
import useFavorites from "../hooks/useFavorites";
import MyFootballIQ from "../components/MyFootballIQ";

const createInitialSectionState = () => ({
    data: [],
    loading: true,
    error: ""
});

const isCanceledError = (error) =>
    error?.name === "CanceledError" || error?.code === "ERR_CANCELED";

function SectionCardSkeleton({ eyebrow, title, rows = 4, rowHeight = "h-16" }) {
    return (
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20">
            <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
                    {eyebrow}
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">{title}</h2>
            </div>
            <div className="space-y-3">
                {Array.from({ length: rows }).map((_, index) => (
                    <div
                        key={index}
                        className={`${rowHeight} animate-pulse rounded-2xl border border-white/[0.06] bg-zinc-950/40`}
                    />
                ))}
            </div>
        </section>
    );
}

function Dashboard() {
    const [league, setLeague] = useState(localStorage.getItem("league") || "PL");
    const [standingsState, setStandingsState] = useState(createInitialSectionState);
    const [matchesState, setMatchesState] = useState(createInitialSectionState);
    const [scorersState, setScorersState] = useState(createInitialSectionState);
    const [resultsState, setResultsState] = useState(createInitialSectionState);

    const activeLeagueRef = useRef(league);
    const { isAuthenticated } = useAuth();
    const { teamFavorites, playerFavorites } = useFavorites();
    const selectedLeague = getLeague(league);

    const fetchSection = useCallback(
        (targetLeague, fetcher, peekCache, setState, errorMessage, options = {}, transform = (data) => data) => {
            const { signal, forceRefresh = false } = options;

            if (!forceRefresh && peekCache) {
                const cachedData = peekCache(targetLeague);
                if (cachedData !== null) {
                    setState({
                        data: transform(cachedData),
                        loading: false,
                        error: ""
                    });
                    return Promise.resolve();
                }
            }

            setState({ data: [], loading: true, error: "" });

            return fetcher(targetLeague, { signal, forceRefresh })
                .then((response) => {
                    if (activeLeagueRef.current !== targetLeague || signal?.aborted) {
                        return;
                    }
                    setState({
                        data: transform(response.data),
                        loading: false,
                        error: ""
                    });
                })
                .catch((error) => {
                    if (isCanceledError(error) || activeLeagueRef.current !== targetLeague || signal?.aborted) {
                        return;
                    }
                    setState({
                        data: [],
                        loading: false,
                        error: errorMessage
                    });
                });
        },
        []
    );

    useEffect(() => {
        activeLeagueRef.current = league;
        localStorage.setItem("league", league);

        const controller = new AbortController();
        const { signal } = controller;

        Promise.resolve().then(() => {
            if (signal.aborted) {
                return;
            }

            fetchSection(
                league,
                getStandings,
                getCachedStandings,
                setStandingsState,
                "Could not load standings right now.",
                { signal }
            );
            fetchSection(
                league,
                getMatches,
                getCachedMatches,
                setMatchesState,
                "Could not load upcoming fixtures right now.",
                { signal }
            );
            fetchSection(
                league,
                getTopScorers,
                getCachedTopScorers,
                setScorersState,
                "Could not load top scorers right now.",
                { signal }
            );
            fetchSection(
                league,
                getFinishedMatches,
                getCachedFinishedMatches,
                setResultsState,
                "Could not load latest results right now.",
                { signal },
                (data) => data.slice(0, 5)
            );
        });

        return () => {
            controller.abort();
        };
    }, [league, fetchSection]);

    const leader = standingsState.data[0];
    const nextMatch = matchesState.data[0];
    const topScorer = scorersState.data[0];

    return (
        <AppShell
            league={league}
            setLeague={setLeague}
            eyebrow={selectedLeague.shortName}
            title={`${selectedLeague.name} command center`}
            description="Track the table, upcoming fixtures, latest results, and player form from a single matchday view."
            meta={[
                { label: "Clubs", value: standingsState.loading ? "--" : (standingsState.data.length || "--") },
                { label: "Fixtures", value: matchesState.loading ? "--" : (matchesState.data.length || "--") }
            ]}
        >
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.9fr]">
                <section className="space-y-6">
                    <MyFootballIQ
                        isAuthenticated={isAuthenticated}
                        teamFavorites={teamFavorites}
                        playerFavorites={playerFavorites}
                        league={league}
                    />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                            <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">
                                League leader
                            </p>
                            {standingsState.loading ? (
                                <div className="mt-4 space-y-2">
                                    <div className="h-6 w-3/4 animate-pulse rounded-lg bg-white/10" />
                                    <div className="h-4 w-1/2 animate-pulse rounded-lg bg-white/5" />
                                </div>
                            ) : (
                                <div className="mt-4 flex items-center gap-3">
                                    {leader && (
                                        <img
                                            src={leader.logo}
                                            alt=""
                                            className="h-12 w-12 object-contain"
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-lg font-bold text-white">
                                            {leader?.teamName || "No leader"}
                                        </p>
                                        <p className="text-sm text-zinc-400">
                                            {leader ? `${leader.points} points` : "Standings unavailable"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                            <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">
                                Next kickoff
                            </p>
                            {matchesState.loading ? (
                                <div className="mt-4 space-y-2">
                                    <div className="h-6 w-4/5 animate-pulse rounded-lg bg-white/10" />
                                    <div className="h-4 w-2/3 animate-pulse rounded-lg bg-white/5" />
                                </div>
                            ) : (
                                <>
                                    <p className="mt-4 truncate text-lg font-bold text-white">
                                        {nextMatch ? `${nextMatch.homeTeam} vs ${nextMatch.awayTeam}` : "No fixture"}
                                    </p>
                                    <p className="mt-1 text-sm text-zinc-400">
                                        {nextMatch ? new Date(nextMatch.matchDate).toLocaleString() : "Schedule unavailable"}
                                    </p>
                                </>
                            )}
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                            <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">
                                Golden boot
                            </p>
                            {scorersState.loading ? (
                                <div className="mt-4 space-y-2">
                                    <div className="h-6 w-3/4 animate-pulse rounded-lg bg-white/10" />
                                    <div className="h-4 w-1/2 animate-pulse rounded-lg bg-white/5" />
                                </div>
                            ) : (
                                <>
                                    <p className="mt-4 truncate text-lg font-bold text-white">
                                        {topScorer?.playerName || "No scorer"}
                                    </p>
                                    <p className="mt-1 text-sm text-zinc-400">
                                        {topScorer ? `${topScorer.goals} goals for ${topScorer.teamName}` : "Scorer data unavailable"}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    {standingsState.loading ? (
                        <SectionCardSkeleton eyebrow="Table" title="League Standings" rows={6} rowHeight="h-12" />
                    ) : standingsState.error ? (
                        <EmptyState
                            title="Standings unavailable"
                            message={standingsState.error}
                            onRetry={() =>
                                fetchSection(
                                    league,
                                    getStandings,
                                    getCachedStandings,
                                    setStandingsState,
                                    "Could not load standings right now.",
                                    { forceRefresh: true }
                                )
                            }
                        />
                    ) : (
                        <StandingsTable standings={standingsState.data.slice(0, 6)} league={league} compact />
                    )}

                    {matchesState.loading ? (
                        <SectionCardSkeleton eyebrow="Fixtures" title="Upcoming Matches" rows={4} rowHeight="h-24" />
                    ) : matchesState.error ? (
                        <EmptyState
                            title="Upcoming matches unavailable"
                            message={matchesState.error}
                            onRetry={() =>
                                fetchSection(
                                    league,
                                    getMatches,
                                    getCachedMatches,
                                    setMatchesState,
                                    "Could not load upcoming fixtures right now.",
                                    { forceRefresh: true }
                                )
                            }
                        />
                    ) : (
                        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
                                        Fixtures
                                    </p>
                                    <h2 className="mt-1 text-xl font-bold text-white">
                                        Upcoming Matches
                                    </h2>
                                </div>
                                <Link
                                    to="/matches"
                                    className="rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                                >
                                    View all
                                </Link>
                            </div>

                            {matchesState.data.length === 0 ? (
                                <EmptyState
                                    title="No upcoming matches"
                                    message="Scheduled fixtures for this league will appear here."
                                />
                            ) : (
                                <div className="space-y-3">
                                    {matchesState.data.slice(0, 4).map((match) => (
                                        <MatchCard key={match.matchId} league={league} match={match} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </section>

                <aside className="space-y-6">
                    {scorersState.loading ? (
                        <SectionCardSkeleton eyebrow="Attack" title="Top Scorers" rows={5} rowHeight="h-16" />
                    ) : scorersState.error ? (
                        <EmptyState
                            title="Top scorers unavailable"
                            message={scorersState.error}
                            onRetry={() =>
                                fetchSection(
                                    league,
                                    getTopScorers,
                                    getCachedTopScorers,
                                    setScorersState,
                                    "Could not load top scorers right now.",
                                    { forceRefresh: true }
                                )
                            }
                        />
                    ) : (
                        <TopScorers scorers={scorersState.data} />
                    )}

                    {resultsState.loading ? (
                        <SectionCardSkeleton eyebrow="Results" title="Latest Results" rows={4} rowHeight="h-20" />
                    ) : resultsState.error ? (
                        <EmptyState
                            title="Latest results unavailable"
                            message={resultsState.error}
                            onRetry={() =>
                                fetchSection(
                                    league,
                                    getFinishedMatches,
                                    getCachedFinishedMatches,
                                    setResultsState,
                                    "Could not load latest results right now.",
                                    { forceRefresh: true },
                                    (data) => data.slice(0, 5)
                                )
                            }
                        />
                    ) : (
                        <LatestResults results={resultsState.data} />
                    )}
                </aside>
            </div>
        </AppShell>
    );
}

export default Dashboard;
