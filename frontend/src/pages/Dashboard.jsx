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
import { LEAGUES, getLeague } from "../lib/leagues";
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
        <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
            <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                    {eyebrow}
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-white">{title}</h2>
            </div>
            <div className="space-y-2.5">
                {Array.from({ length: rows }).map((_, index) => (
                    <div
                        key={index}
                        className={`${rowHeight} animate-pulse rounded-2xl border border-white/[0.06] bg-[#090B0E]`}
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

    useEffect(() => {
        LEAGUES.forEach((item) => {
            const img = new Image();
            img.src = item.logo;
        });
    }, []);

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

    const leaderCardBody = (
        <>
            <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                    League leader
                </span>
                {leader && (
                    <span className="tabular-nums rounded-full border border-emerald-400/25 bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                        #1
                    </span>
                )}
            </div>

            {standingsState.loading ? (
                <div className="mt-4 space-y-2">
                    <div className="h-7 w-3/4 animate-pulse rounded-lg bg-white/10" />
                    <div className="h-4 w-1/2 animate-pulse rounded-lg bg-white/5" />
                </div>
            ) : (
                <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        {leader && (
                            <img
                                src={leader.logo}
                                alt=""
                                className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                            />
                        )}
                        <div className="min-w-0">
                            <p className="truncate text-lg font-extrabold text-white">
                                {leader?.teamName || "No leader"}
                            </p>
                            <p className="mt-0.5 tabular-nums text-xs text-zinc-400 sm:text-sm">
                                {leader
                                    ? `${leader.won}W-${leader.draw}D-${leader.lost}L · GD ${leader.goalDifference > 0 ? "+" : ""}${leader.goalDifference}`
                                    : "Standings unavailable"}
                            </p>
                        </div>
                    </div>
                    {leader && (
                        <div className="shrink-0 text-right">
                            <p className="tabular-nums text-3xl font-black text-white">
                                {leader.points}
                            </p>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                Pts
                            </p>
                        </div>
                    )}
                </div>
            )}
        </>
    );

    const nextMatchCardBody = (
        <>
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                    Next kickoff
                </span>
                {nextMatch && (
                    <span className="text-xs font-medium text-zinc-400 transition group-hover:text-emerald-300">
                        Schedule →
                    </span>
                )}
            </div>

            {matchesState.loading ? (
                <div className="mt-4 space-y-2">
                    <div className="h-6 w-4/5 animate-pulse rounded-lg bg-white/10" />
                    <div className="h-4 w-2/3 animate-pulse rounded-lg bg-white/5" />
                </div>
            ) : nextMatch ? (
                <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2">
                            <img
                                src={nextMatch.homeLogo}
                                alt=""
                                className="h-5 w-5 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                            />
                            <p className="truncate text-sm font-bold text-white">
                                {nextMatch.homeTeam}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <img
                                src={nextMatch.awayLogo}
                                alt=""
                                className="h-5 w-5 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                            />
                            <p className="truncate text-sm font-bold text-white">
                                {nextMatch.awayTeam}
                            </p>
                        </div>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="tabular-nums text-sm font-extrabold text-emerald-300">
                            {new Date(nextMatch.matchDate).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                            })}
                        </p>
                        <p className="mt-0.5 tabular-nums text-xs text-zinc-400">
                            {new Date(nextMatch.matchDate).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric"
                            })}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="mt-4">
                    <p className="text-base font-bold text-white">No upcoming fixture</p>
                    <p className="mt-1 text-sm text-zinc-400">Schedule unavailable</p>
                </div>
            )}
        </>
    );

    const scorerCardBody = (
        <>
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                    Golden boot
                </span>
                {topScorer && (
                    <span className="text-xs font-medium text-zinc-400 transition group-hover:text-emerald-300">
                        Profile →
                    </span>
                )}
            </div>

            {scorersState.loading ? (
                <div className="mt-4 space-y-2">
                    <div className="h-6 w-3/4 animate-pulse rounded-lg bg-white/10" />
                    <div className="h-4 w-1/2 animate-pulse rounded-lg bg-white/5" />
                </div>
            ) : topScorer ? (
                <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <img
                            src={topScorer.teamLogo}
                            alt=""
                            className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-base font-bold text-white">
                                {topScorer.playerName}
                            </p>
                            <p className="truncate text-xs text-zinc-400">
                                {topScorer.teamName}
                            </p>
                        </div>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="tabular-nums text-2xl font-black text-emerald-300">
                            {topScorer.goals}
                        </p>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                            Goals
                        </p>
                    </div>
                </div>
            ) : (
                <div className="mt-4">
                    <p className="text-base font-bold text-white">No scorer</p>
                    <p className="mt-1 text-sm text-zinc-400">Unavailable</p>
                </div>
            )}
        </>
    );

    return (
        <AppShell
            league={league}
            setLeague={setLeague}
            leagueLogo={selectedLeague.logo}
            eyebrow={selectedLeague.shortName}
            title={selectedLeague.name}
            description="Standings, upcoming fixtures, recent results, and goal leaders."
            meta={[
                { label: "Clubs", value: standingsState.loading ? "--" : (standingsState.data.length || "--") },
                { label: "Fixtures", value: matchesState.loading ? "--" : (matchesState.data.length || "--") }
            ]}
        >
            <div className="space-y-6">
                <section aria-label="League snapshot" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {leader ? (
                        <Link
                            to={`/team/${leader.id}/${league}`}
                            className="group flex flex-col justify-between rounded-2xl border border-emerald-400/30 bg-[#0E1114] p-5 transition duration-150 hover:border-emerald-300/60 hover:bg-[#13181C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            {leaderCardBody}
                        </Link>
                    ) : (
                        <div className="flex flex-col justify-between rounded-2xl border border-emerald-400/20 bg-[#0E1114] p-5">
                            {leaderCardBody}
                        </div>
                    )}

                    {nextMatch ? (
                        <Link
                            to="/matches"
                            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0E1114] p-5 transition duration-150 hover:border-white/20 hover:bg-[#13181C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            {nextMatchCardBody}
                        </Link>
                    ) : (
                        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0E1114] p-5">
                            {nextMatchCardBody}
                        </div>
                    )}

                    {topScorer ? (
                        <Link
                            to={`/player/${topScorer.playerId}`}
                            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0E1114] p-5 transition duration-150 hover:border-white/20 hover:bg-[#13181C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            {scorerCardBody}
                        </Link>
                    ) : (
                        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0E1114] p-5">
                            {scorerCardBody}
                        </div>
                    )}
                </section>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.25fr_0.95fr]">
                    <section className="space-y-6">
                        {standingsState.loading ? (
                            <SectionCardSkeleton eyebrow="Table" title="League Standings" rows={7} rowHeight="h-12" />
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
                            <StandingsTable standings={standingsState.data.slice(0, 7)} league={league} compact />
                        )}

                        {matchesState.loading ? (
                            <SectionCardSkeleton eyebrow="Fixtures" title="Upcoming Matches" rows={5} rowHeight="h-24" />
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
                            <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                            Fixtures
                                        </p>
                                        <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                                            Upcoming Matches
                                        </h2>
                                    </div>
                                    <Link
                                        to="/matches"
                                        className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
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
                                        {matchesState.data.slice(0, 6).map((match) => (
                                            <MatchCard
                                                key={match.matchId}
                                                league={league}
                                                match={match}
                                                showLeague={false}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        )}
                    </section>

                    <aside className="space-y-6">
                        <MyFootballIQ
                            isAuthenticated={isAuthenticated}
                            teamFavorites={teamFavorites}
                            playerFavorites={playerFavorites}
                            league={league}
                        />

                        {scorersState.loading ? (
                            <SectionCardSkeleton eyebrow="Attack" title="Top Scorers" rows={5} rowHeight="h-14" />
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
                            <SectionCardSkeleton eyebrow="Results" title="Latest Results" rows={4} rowHeight="h-16" />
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
                            <LatestResults results={resultsState.data} league={league} />
                        )}
                    </aside>
                </div>
            </div>
        </AppShell>
    );
}

export default Dashboard;
