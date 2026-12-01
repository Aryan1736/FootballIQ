import { Link } from "react-router-dom";
import { getLeague } from "../lib/leagues";

const formatStatus = (status, isFinished) => {
    if (isFinished) {
        return "Full time";
    }
    if (status === "TIMED" || status === "SCHEDULED") {
        return "Scheduled";
    }
    if (status === "IN_PLAY" || status === "LIVE") {
        return "Live";
    }
    return status;
};

function MatchCard({ match, league, showLeague = true }) {
    const matchDate = new Date(match.matchDate);
    const isFinished = match.homeScore !== null && match.homeScore !== undefined;
    const selectedLeague = getLeague(league);
    const statusLabel = formatStatus(match.status, isFinished);

    return (
        <article className="group rounded-2xl border border-white/[0.08] bg-[#090B0E] p-4 transition duration-150 hover:border-white/20 hover:bg-[#13171C]">
            <div className={`flex items-center justify-between gap-3 ${showLeague ? "mb-3.5" : "mb-3"}`}>
                {showLeague ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white/90 p-0.5">
                            <img
                                src={selectedLeague.logo}
                                alt=""
                                className="h-full w-full object-contain"
                            />
                        </span>
                        <span>{selectedLeague.name}</span>
                    </div>
                ) : (
                    <span className="tabular-nums text-xs font-medium text-zinc-400">
                        {matchDate.toLocaleDateString(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric"
                        })}
                    </span>
                )}

                <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        statusLabel === "Live"
                            ? "border border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                            : "border border-white/10 bg-white/[0.04] text-zinc-300"
                    }`}
                >
                    {statusLabel}
                </span>
            </div>

            <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
                <Link
                    to={`/team/${match.homeTeamId}/${league}`}
                    className="col-start-1 row-start-1 flex min-w-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 sm:gap-3"
                >
                    <img
                        src={match.homeLogo}
                        alt=""
                        className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-10 sm:w-10"
                    />
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-white transition duration-150 hover:text-emerald-300 sm:text-[15px]">
                        {match.homeTeam}
                    </span>
                </Link>

                <div className="col-start-2 row-span-2 row-start-1 min-w-20 shrink-0 rounded-xl border border-white/[0.06] bg-[#0E1114] px-3 py-2 text-center sm:row-span-1 sm:min-w-24 sm:px-3.5 sm:py-2.5">
                    {isFinished ? (
                        <>
                            <p className="tabular-nums text-lg font-black text-white sm:text-xl">
                                {match.homeScore} - {match.awayScore}
                            </p>
                            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                FT
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="tabular-nums text-sm font-extrabold text-emerald-300 sm:text-base">
                                {matchDate.toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                })}
                            </p>
                            {showLeague && (
                                <p className="mt-0.5 tabular-nums text-[11px] text-zinc-400">
                                    {matchDate.toLocaleDateString()}
                                </p>
                            )}
                        </>
                    )}
                </div>

                <Link
                    to={`/team/${match.awayTeamId}/${league}`}
                    className="col-start-1 row-start-2 flex min-w-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 sm:col-start-3 sm:row-start-1 sm:flex-row-reverse sm:gap-3 sm:text-right"
                >
                    <img
                        src={match.awayLogo}
                        alt=""
                        className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-10 sm:w-10"
                    />
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-white transition duration-150 hover:text-emerald-300 sm:text-[15px]">
                        {match.awayTeam}
                    </span>
                </Link>
            </div>
        </article>
    );
}

export default MatchCard;
