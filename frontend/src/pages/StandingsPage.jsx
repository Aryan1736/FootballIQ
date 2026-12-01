import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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

    const insights = useMemo(() => {
        if (standings.length === 0) {
            return null;
        }
        const leader = standings[0];
        const runnerUp = standings[1];
        const gap = runnerUp ? leader.points - runnerUp.points : 0;
        const topAttack = standings.reduce(
            (best, club) => (club.goalsFor > best.goalsFor ? club : best),
            leader
        );
        const bestDefense = standings.reduce(
            (best, club) => (club.goalsAgainst < best.goalsAgainst ? club : best),
            leader
        );
        return { leader, runnerUp, gap, topAttack, bestDefense };
    }, [standings]);

    return (
        <AppShell
            league={league}
            setLeague={setLeague}
            leagueLogo={selectedLeague.logo}
            eyebrow={`${selectedLeague.shortName} · Standings`}
            title={`${selectedLeague.name} table`}
            description="Full league standings with points, goal difference, and attacking/defensive leaders."
            meta={[
                { label: "Clubs", value: loading ? "--" : (standings.length || "--") },
                { label: "Leader", value: loading ? "--" : (standings[0]?.points ?? "--") }
            ]}
        >
            {loading && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-28 animate-pulse rounded-2xl border border-white/10 bg-[#0E1114]"
                            />
                        ))}
                    </div>
                    <div className="rounded-3xl border border-white/10 bg-[#0E1114] p-5 space-y-2.5">
                        {Array.from({ length: 10 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-12 animate-pulse rounded-2xl border border-white/[0.06] bg-[#090B0E]"
                            />
                        ))}
                    </div>
                </div>
            )}

            {!loading && error && (
                <EmptyState
                    title="Standings unavailable"
                    message={error}
                    onRetry={() => setReloadKey((k) => k + 1)}
                />
            )}

            {!loading && !error && (
                <div className="space-y-6">
                    {insights && (
                        <section aria-label="League highlights" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <Link
                                to={`/team/${insights.leader.id}/${league}`}
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-[#0E1114] p-5 transition duration-150 hover:border-emerald-300/60 hover:bg-[#13181C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <img
                                        src={insights.leader.logo}
                                        alt=""
                                        className="h-10 w-10 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                                            League leader
                                        </p>
                                        <p className="mt-1 truncate text-base font-extrabold text-white">
                                            {insights.leader.teamName}
                                        </p>
                                        <p className="mt-0.5 tabular-nums text-xs text-zinc-400">
                                            {insights.runnerUp
                                                ? insights.gap === 0
                                                    ? `Level on points with ${insights.runnerUp.teamName}`
                                                    : `+${insights.gap} pts over ${insights.runnerUp.teamName}`
                                                : `${insights.leader.points} points`}
                                        </p>
                                    </div>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="tabular-nums text-2xl font-black text-white">
                                        {insights.leader.points}
                                    </p>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                        Pts
                                    </p>
                                </div>
                            </Link>

                            <Link
                                to={`/team/${insights.topAttack.id}/${league}`}
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0E1114] p-5 transition duration-150 hover:border-white/20 hover:bg-[#13181C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <img
                                        src={insights.topAttack.logo}
                                        alt=""
                                        className="h-10 w-10 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                            Top attack
                                        </p>
                                        <p className="mt-1 truncate text-base font-bold text-white">
                                            {insights.topAttack.teamName}
                                        </p>
                                        <p className="mt-0.5 tabular-nums text-xs text-zinc-400">
                                            {insights.topAttack.playedGames} matches played
                                        </p>
                                    </div>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="tabular-nums text-2xl font-black text-emerald-300">
                                        {insights.topAttack.goalsFor}
                                    </p>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                        GF
                                    </p>
                                </div>
                            </Link>

                            <Link
                                to={`/team/${insights.bestDefense.id}/${league}`}
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0E1114] p-5 transition duration-150 hover:border-white/20 hover:bg-[#13181C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <img
                                        src={insights.bestDefense.logo}
                                        alt=""
                                        className="h-10 w-10 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                            Best defense
                                        </p>
                                        <p className="mt-1 truncate text-base font-bold text-white">
                                            {insights.bestDefense.teamName}
                                        </p>
                                        <p className="mt-0.5 tabular-nums text-xs text-zinc-400">
                                            GD {insights.bestDefense.goalDifference > 0 ? "+" : ""}
                                            {insights.bestDefense.goalDifference}
                                        </p>
                                    </div>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="tabular-nums text-2xl font-black text-sky-300">
                                        {insights.bestDefense.goalsAgainst}
                                    </p>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                        GA
                                    </p>
                                </div>
                            </Link>
                        </section>
                    )}

                    <StandingsTable standings={standings} league={league} />
                </div>
            )}
        </AppShell>
    );
}

export default StandingsPage;
