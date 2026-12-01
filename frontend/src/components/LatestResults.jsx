import { Link, useNavigate } from "react-router-dom";
import EmptyState from "./EmptyState";

function LatestResults({ results, league }) {
    const navigate = useNavigate();

    const openTeam = (teamId) => {
        if (league && teamId) {
            navigate(`/team/${teamId}/${league}`);
        }
    };

    return (
        <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Results
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                        Latest Results
                    </h2>
                </div>

                <Link
                    to="/matches?tab=results"
                    className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                >
                    View all
                </Link>
            </div>

            {results.length === 0 ? (
                <EmptyState
                    title="No results available"
                    message="Finished matches will show here once the league has recent results."
                />
            ) : (
                <div className="space-y-2.5">
                    {results.map((match) => (
                        <article
                            key={match.matchId}
                            className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5"
                        >
                            <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => openTeam(match.homeTeamId)}
                                    className="col-start-1 row-start-1 flex min-w-0 items-center gap-2 rounded-lg text-left transition duration-150 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                                >
                                    <img
                                        src={match.homeLogo}
                                        alt=""
                                        className="h-6 w-6 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-7 sm:w-7"
                                    />
                                    <p className="truncate text-sm font-semibold text-white">
                                        {match.homeTeam}
                                    </p>
                                </button>

                                <div className="col-start-2 row-span-2 row-start-1 shrink-0 rounded-xl border border-white/[0.06] bg-[#0E1114] px-3 py-1.5 text-center sm:row-span-1">
                                    <p className="tabular-nums text-base font-black text-white">
                                        {match.homeScore} - {match.awayScore}
                                    </p>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                                        FT
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => openTeam(match.awayTeamId)}
                                    className="col-start-1 row-start-2 flex min-w-0 items-center gap-2 rounded-lg text-left transition duration-150 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 sm:col-start-3 sm:row-start-1 sm:flex-row-reverse sm:text-right"
                                >
                                    <img
                                        src={match.awayLogo}
                                        alt=""
                                        className="h-6 w-6 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-7 sm:w-7"
                                    />
                                    <p className="truncate text-sm font-semibold text-white">
                                        {match.awayTeam}
                                    </p>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default LatestResults;
