import { useNavigate } from "react-router-dom";
import EmptyState from "./EmptyState";

function TopScorers({ scorers }) {
    const navigate = useNavigate();

    return (
        <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Attack
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                        Top Scorers
                    </h2>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-400">
                    Goals
                </span>
            </div>

            {scorers.length === 0 ? (
                <EmptyState
                    title="No scorers yet"
                    message="Scorer data will appear when the league endpoint returns results."
                />
            ) : (
                <div className="space-y-2.5">
                    {scorers.slice(0, 8).map((scorer, index) => (
                        <button
                            key={scorer.playerId}
                            type="button"
                            onClick={() => navigate(`/player/${scorer.playerId}`)}
                            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-[#090B0E] px-3.5 py-2.5 text-left transition duration-150 hover:border-white/20 hover:bg-[#13171C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            <span className="flex min-w-0 items-center gap-3">
                                <span
                                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full tabular-nums text-xs font-bold ${
                                        index === 0
                                            ? "border border-emerald-400/25 bg-emerald-400/15 text-emerald-300"
                                            : "bg-white/5 text-zinc-400"
                                    }`}
                                >
                                    {index + 1}
                                </span>
                                <img
                                    src={scorer.teamLogo}
                                    alt=""
                                    className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                                />
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-white">
                                        {scorer.playerName}
                                    </span>
                                    <span className="block truncate text-xs text-zinc-400">
                                        {scorer.teamName}
                                    </span>
                                </span>
                            </span>
                            <span className="tabular-nums text-xl font-black text-emerald-300">
                                {scorer.goals}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}

export default TopScorers;
