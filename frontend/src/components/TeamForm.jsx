import EmptyState from "./EmptyState";

function TeamForm({ matches, teamId }) {
    const finishedMatches = [...matches].reverse().slice(0, 5);

    const getResult = (match) => {
        const homeGoals = match.homeScore;
        const awayGoals = match.awayScore;
        const isHome = match.homeTeamId === teamId;

        if (homeGoals === awayGoals) {
            return "D";
        }

        if (isHome) {
            return homeGoals > awayGoals ? "W" : "L";
        }

        return awayGoals > homeGoals ? "W" : "L";
    };

    const getColor = (result) => {
        if (result === "W") {
            return "bg-emerald-300 text-zinc-950";
        }

        if (result === "D") {
            return "bg-amber-300 text-zinc-950";
        }

        return "bg-rose-300 text-zinc-950";
    };

    return (
        <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Form
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-white">Recent Form</h2>

            {finishedMatches.length === 0 ? (
                <div className="mt-4">
                    <EmptyState
                        title="No form data"
                        message="Recent finished matches will appear here when available."
                    />
                </div>
            ) : (
                <div className="mt-4 flex flex-wrap gap-2.5">
                    {finishedMatches.map((match) => {
                        const result = getResult(match);

                        return (
                            <div
                                key={match.matchId}
                                className={`grid h-12 w-12 place-items-center rounded-xl text-base font-black ${getColor(result)}`}
                                title={`${match.homeTeam} ${match.homeScore}-${match.awayScore} ${match.awayTeam}`}
                            >
                                {result}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default TeamForm;
