import { Link, useNavigate } from "react-router-dom";
import EmptyState from "./EmptyState";

function StandingsTable({ standings, league, compact = false }) {
    const navigate = useNavigate();

    if (!standings.length) {
        return (
            <EmptyState
                title="No standings available"
                message="Try another league or refresh after the football data service responds."
            />
        );
    }

    return (
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0E1114]">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Table
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                        League Standings
                    </h2>
                </div>

                {compact ? (
                    <Link
                        to="/standings"
                        className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                    >
                        Full table
                    </Link>
                ) : (
                    <span className="tabular-nums rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-zinc-400">
                        {standings.length} clubs
                    </span>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className={`w-full border-collapse ${compact ? "sm:min-w-[540px]" : "md:min-w-[700px]"}`}>
                    <thead>
                        <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                            <th className="pl-3.5 pr-1.5 py-3.5 text-left sm:px-5">Pos</th>
                            <th className="px-2 py-3.5 text-left sm:px-4">Club</th>
                            <th className="px-1.5 py-3.5 text-center sm:px-3">MP</th>
                            <th className="hidden px-3 py-3.5 text-center sm:table-cell">W</th>
                            <th className="hidden px-3 py-3.5 text-center sm:table-cell">D</th>
                            <th className="hidden px-3 py-3.5 text-center sm:table-cell">L</th>
                            {!compact && (
                                <>
                                    <th className="hidden px-3 py-3.5 text-center md:table-cell">GF</th>
                                    <th className="hidden px-3 py-3.5 text-center md:table-cell">GA</th>
                                </>
                            )}
                            <th className="px-1.5 py-3.5 text-center sm:px-3">GD</th>
                            <th className="pl-1.5 pr-3.5 py-3.5 text-center sm:px-5">Pts</th>
                        </tr>
                    </thead>

                    <tbody>
                        {standings.map((team, index) => (
                            <tr
                                key={team.id}
                                className="border-b border-white/[0.06] transition duration-150 last:border-0 hover:bg-white/[0.04]"
                            >
                                <td className={compact ? "pl-3.5 pr-1.5 py-3 sm:px-5" : "pl-3.5 pr-1.5 py-3.5 sm:px-5"}>
                                    <span
                                        className={`grid h-7 w-7 place-items-center rounded-full tabular-nums text-xs font-bold ${
                                            index === 0
                                                ? "border border-emerald-400/25 bg-emerald-400/15 text-emerald-300"
                                                : "bg-white/5 text-zinc-300"
                                        }`}
                                    >
                                        {team.position}
                                    </span>
                                </td>
                                <td className={compact ? "max-w-[140px] px-2 py-3 sm:max-w-none sm:px-4" : "max-w-[140px] px-2 py-3.5 sm:max-w-none sm:px-4"}>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/team/${team.id}/${league}`)}
                                        className="flex w-full min-w-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 sm:gap-3"
                                    >
                                        <img
                                            src={team.logo}
                                            alt=""
                                            className="h-7 w-7 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-8 sm:w-8"
                                        />
                                        <span className="truncate text-sm font-semibold text-white transition duration-150 hover:text-emerald-300 sm:text-base">
                                            {team.teamName}
                                        </span>
                                    </button>
                                </td>
                                <td className="px-2 py-3 text-center tabular-nums text-sm text-zinc-300 sm:px-3">
                                    {team.playedGames}
                                </td>
                                <td className="hidden px-3 py-3 text-center tabular-nums text-sm font-semibold text-emerald-300 sm:table-cell">
                                    {team.won}
                                </td>
                                <td className="hidden px-3 py-3 text-center tabular-nums text-sm font-semibold text-amber-300 sm:table-cell">
                                    {team.draw}
                                </td>
                                <td className="hidden px-3 py-3 text-center tabular-nums text-sm font-semibold text-rose-300 sm:table-cell">
                                    {team.lost}
                                </td>
                                {!compact && (
                                    <>
                                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-sm text-zinc-300 md:table-cell">
                                            {team.goalsFor}
                                        </td>
                                        <td className="hidden px-3 py-3.5 text-center tabular-nums text-sm text-zinc-300 md:table-cell">
                                            {team.goalsAgainst}
                                        </td>
                                    </>
                                )}
                                <td className="px-1.5 py-3 text-center tabular-nums text-sm font-semibold text-zinc-200 sm:px-3">
                                    {team.goalDifference > 0 ? "+" : ""}
                                    {team.goalDifference}
                                </td>
                                <td className="pl-1.5 pr-3.5 py-3 text-center tabular-nums text-base font-black text-white sm:px-5">
                                    {team.points}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default StandingsTable;
