import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    getCachedStandings,
    getCachedTeamDetails,
    getCachedTeamPreviousMatches,
    getStandings,
    getTeamDetails,
    getTeamPreviousMatches
} from "../services/footballService";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import FavoriteButton from "../components/FavoriteButton";
import TeamAnalytics from "../components/TeamAnalytics";
import TeamForm from "../components/TeamForm";
import useFavorites from "../hooks/useFavorites";

const isCanceledError = (error) =>
    error?.name === "CanceledError" || error?.code === "ERR_CANCELED";

const TeamDetails = () => {
    const { id, leagueCode } = useParams();
    const navigate = useNavigate();

    const [teamState, setTeamState] = useState({ data: null, loading: true, error: "" });
    const [matchesState, setMatchesState] = useState({ data: [], loading: true, error: "" });
    const [standingsState, setStandingsState] = useState({ data: [], loading: true, error: "" });
    const [favoriteSaving, setFavoriteSaving] = useState(false);

    const activeRouteRef = useRef(`${id}:${leagueCode}`);
    const { teamIds, toggleTeamFavorite } = useFavorites();
    const teamId = Number(id);
    const isFavorite = teamIds.has(teamId);

    const fetchTeamSection = useCallback(
        (routeKey, fetcher, peekCache, arg, setState, initialData, errorMessage, options = {}) => {
            const { signal, forceRefresh = false } = options;

            if (!forceRefresh && peekCache) {
                const cachedData = peekCache(arg);
                if (cachedData !== null) {
                    setState({
                        data: cachedData,
                        loading: false,
                        error: ""
                    });
                    return Promise.resolve();
                }
            }

            setState({ data: initialData, loading: true, error: "" });

            return fetcher(arg, { signal, forceRefresh })
                .then((response) => {
                    if (activeRouteRef.current !== routeKey || signal?.aborted) {
                        return;
                    }
                    setState({
                        data: response.data,
                        loading: false,
                        error: ""
                    });
                })
                .catch((error) => {
                    if (isCanceledError(error) || activeRouteRef.current !== routeKey || signal?.aborted) {
                        return;
                    }
                    setState({
                        data: initialData,
                        loading: false,
                        error: errorMessage
                    });
                });
        },
        []
    );

    useEffect(() => {
        const routeKey = `${id}:${leagueCode}`;
        activeRouteRef.current = routeKey;

        const controller = new AbortController();
        const { signal } = controller;

        Promise.resolve().then(() => {
            if (signal.aborted) {
                return;
            }

            fetchTeamSection(
                routeKey,
                getTeamDetails,
                getCachedTeamDetails,
                id,
                setTeamState,
                null,
                "Could not load team details. Try a different club or check the backend.",
                { signal }
            );
            fetchTeamSection(
                routeKey,
                getTeamPreviousMatches,
                getCachedTeamPreviousMatches,
                id,
                setMatchesState,
                [],
                "Could not load recent matches right now.",
                { signal }
            );
            fetchTeamSection(
                routeKey,
                getStandings,
                getCachedStandings,
                leagueCode,
                setStandingsState,
                [],
                "Could not load league analytics right now.",
                { signal }
            );
        });

        return () => {
            controller.abort();
        };
    }, [id, leagueCode, fetchTeamSection]);

    const team = teamState.data;
    const matches = matchesState.data;

    const analytics = useMemo(() => {
        if (!team || standingsState.data.length === 0) {
            return null;
        }
        return (
            standingsState.data.find(
                (club) => club.teamName === team.name || club.id === teamId
            ) || null
        );
    }, [team, standingsState.data, teamId]);

    const handleFavoriteToggle = async () => {
        if (!team) {
            return;
        }
        setFavoriteSaving(true);
        try {
            await toggleTeamFavorite({
                id: teamId,
                name: team.name,
                logo: team.crest
            });
        } finally {
            setFavoriteSaving(false);
        }
    };

    const handleLeagueChange = (nextLeague) => {
        localStorage.setItem("league", nextLeague);
        navigate("/");
    };

    const currentRouteKey = `${id}:${leagueCode}`;

    return (
        <AppShell league={leagueCode} setLeague={handleLeagueChange}>
            <div>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0E1114] px-4 py-2 text-sm font-medium text-zinc-300 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                >
                    ← Back
                </button>

                {teamState.loading ? (
                    <div className="h-52 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                ) : teamState.error || !team ? (
                    <EmptyState
                        title="Team unavailable"
                        message={teamState.error}
                        onRetry={() =>
                            fetchTeamSection(
                                currentRouteKey,
                                getTeamDetails,
                                getCachedTeamDetails,
                                id,
                                setTeamState,
                                null,
                                "Could not load team details. Try a different club or check the backend.",
                                { forceRefresh: true }
                            )
                        }
                    />
                ) : (
                    <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0E1114]">
                        <div className="grid gap-6 p-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
                            <div className="grid h-28 w-28 place-items-center rounded-2xl border border-white/[0.06] bg-[#090B0E] sm:h-32 sm:w-32">
                                <img
                                    src={team.crest}
                                    alt=""
                                    className="h-20 w-20 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-24 sm:w-24"
                                />
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                                    Club profile
                                </p>
                                <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                                    {team.name}
                                </h1>
                                {(team.venue || team.founded) && (
                                    <p className="mt-2.5 max-w-2xl text-sm text-zinc-400 sm:text-base">
                                        {team.venue || ""} {team.founded ? `· Est. ${team.founded}` : ""}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-3 lg:w-72">
                                <FavoriteButton
                                    active={isFavorite}
                                    disabled={favoriteSaving}
                                    label="Save team"
                                    onClick={handleFavoriteToggle}
                                />

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                                        <p className="text-xs text-zinc-400">Coach</p>
                                        <p className="mt-1 truncate text-sm font-bold text-white">
                                            {team.coach?.name || "N/A"}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                                        <p className="text-xs text-zinc-400">Colors</p>
                                        <p className="mt-1 truncate text-sm font-bold text-white">
                                            {team.clubColors || "N/A"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_0.9fr]">
                    <div className="space-y-6">
                        {teamState.loading || standingsState.loading ? (
                            <div className="h-96 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                        ) : standingsState.error ? (
                            <EmptyState
                                title="Analytics unavailable"
                                message={standingsState.error}
                                onRetry={() =>
                                    fetchTeamSection(
                                        currentRouteKey,
                                        getStandings,
                                        getCachedStandings,
                                        leagueCode,
                                        setStandingsState,
                                        [],
                                        "Could not load league analytics right now.",
                                        { forceRefresh: true }
                                    )
                                }
                            />
                        ) : (
                            <TeamAnalytics team={analytics} />
                        )}

                        {teamState.loading ? (
                            <div className="h-96 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                        ) : team ? (
                            <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                            Squad
                                        </p>
                                        <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                                            Players
                                        </h2>
                                    </div>
                                    <span className="tabular-nums rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-400">
                                        {team.squad?.length || 0}
                                    </span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse">
                                        <thead>
                                            <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                                                <th className="py-3 text-left">Name</th>
                                                <th className="py-3 text-left">Position</th>
                                                <th className="hidden py-3 text-left sm:table-cell">Nationality</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(team.squad || []).map((player) => (
                                                <tr
                                                    key={player.id}
                                                    className="border-b border-white/[0.06] transition duration-150 last:border-0 hover:bg-white/[0.04]"
                                                >
                                                    <td className="py-3.5 pr-3">
                                                        <Link
                                                            to={`/player/${player.id}`}
                                                            className="font-semibold text-white transition duration-150 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                                                        >
                                                            {player.name}
                                                        </Link>
                                                    </td>
                                                    <td className="py-3.5 pr-3 text-sm text-zinc-300">
                                                        {player.position || "N/A"}
                                                    </td>
                                                    <td className="hidden py-3.5 text-sm text-zinc-400 sm:table-cell">
                                                        {player.nationality || "N/A"}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        ) : null}
                    </div>

                    <aside className="space-y-6">
                        {matchesState.loading ? (
                            <>
                                <div className="h-40 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                                <div className="h-96 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                            </>
                        ) : matchesState.error ? (
                            <EmptyState
                                title="Recent matches unavailable"
                                message={matchesState.error}
                                onRetry={() =>
                                    fetchTeamSection(
                                        currentRouteKey,
                                        getTeamPreviousMatches,
                                        getCachedTeamPreviousMatches,
                                        id,
                                        setMatchesState,
                                        [],
                                        "Could not load recent matches right now.",
                                        { forceRefresh: true }
                                    )
                                }
                            />
                        ) : (
                            <>
                                <TeamForm matches={matches} teamId={teamId} />

                                <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                        Recent
                                    </p>
                                    <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                                        Recent Matches
                                    </h2>

                                    <div className="mt-4 space-y-2.5">
                                        {[...matches].reverse().map((match) => (
                                            <article
                                                key={match.matchId}
                                                className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5"
                                            >
                                                <div className="flex items-center justify-between gap-4">
                                                    <p className="min-w-0 truncate text-sm font-semibold text-white">
                                                        {match.homeTeam} vs {match.awayTeam}
                                                    </p>
                                                    <p className="shrink-0 tabular-nums text-base font-black text-white">
                                                        {match.homeScore}:{match.awayScore}
                                                    </p>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </section>
                            </>
                        )}
                    </aside>
                </div>
            </div>
        </AppShell>
    );
};

export default TeamDetails;
