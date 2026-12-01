import {
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip
} from "recharts";
import EmptyState from "./EmptyState";

function TeamAnalytics({ team }) {
    if (!team) {
        return (
            <EmptyState
                title="Analytics unavailable"
                message="This team could not be matched to the selected league table."
            />
        );
    }

    const chartData = [
        { name: "Wins", value: team.won, color: "#34d399" },
        { name: "Draws", value: team.draw, color: "#fbbf24" },
        { name: "Losses", value: team.lost, color: "#fb7185" }
    ];

    return (
        <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Performance
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                        Team Analytics
                    </h2>
                </div>

                <div className="inline-flex items-baseline gap-2.5 self-start rounded-2xl border border-emerald-400/25 bg-emerald-400/15 px-4 py-2.5 sm:self-auto">
                    <span className="tabular-nums text-2xl font-black text-emerald-300">
                        {team.points}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200">
                        Points
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {[
                    ["Wins", team.won, "text-emerald-300"],
                    ["Draws", team.draw, "text-amber-300"],
                    ["Losses", team.lost, "text-rose-300"],
                    ["Goal difference", `${team.goalDifference > 0 ? "+" : ""}${team.goalDifference}`, "text-sky-300"],
                    ["Goals scored", team.goalsFor, "text-emerald-200"],
                    ["Goals conceded", team.goalsAgainst, "text-rose-200"]
                ].map(([label, value, tone]) => (
                    <div key={label} className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-4">
                        <p className="text-xs font-medium text-zinc-400">{label}</p>
                        <p className={`mt-1.5 tabular-nums text-2xl font-black ${tone}`}>
                            {value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={chartData} dataKey="value" innerRadius={64} outerRadius={96} paddingAngle={2}>
                            {chartData.map((entry) => (
                                <Cell key={entry.name} fill={entry.color} stroke="none" />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                background: "#111519",
                                border: "1px solid rgba(255,255,255,0.14)",
                                borderRadius: "12px",
                                color: "#fff"
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-5 border-t border-white/[0.06] pt-4">
                {chartData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs text-zinc-300">
                        <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: entry.color }}
                        />
                        <span>{entry.name}</span>
                        <span className="tabular-nums font-bold text-white">{entry.value}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default TeamAnalytics;
