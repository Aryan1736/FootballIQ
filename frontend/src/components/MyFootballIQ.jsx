import { Link } from "react-router-dom";
import EmptyState from "./EmptyState";

function MyFootballIQ({
    isAuthenticated,
    teamFavorites = [],
    playerFavorites = [],
    league
}) {
    const hasFavorites = teamFavorites.length > 0 || playerFavorites.length > 0;
    const savedCount = teamFavorites.length + playerFavorites.length;

    return (
        <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        My FootballIQ
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                        Saved clubs & players
                    </h2>
                </div>

                <span
                    className={`rounded-full px-3 py-1 tabular-nums text-xs font-semibold ${
                        isAuthenticated
                            ? "border border-emerald-400/25 bg-emerald-400/15 text-emerald-300"
                            : "border border-white/10 bg-white/[0.04] text-zinc-400"
                    }`}
                >
                    {isAuthenticated ? `${savedCount} saved` : "Account"}
                </span>
            </div>

            {!isAuthenticated ? (
                <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-4">
                    <p className="text-sm leading-6 text-zinc-400">
                        Sign in to pin your favorite clubs and players for quick matchday access.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                        <Link
                            to="/login"
                            className="rounded-full bg-emerald-300 px-4 py-2 text-xs font-bold text-zinc-950 transition duration-150 hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            Login
                        </Link>
                        <Link
                            to="/register"
                            className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            Register
                        </Link>
                    </div>
                </div>
            ) : !hasFavorites ? (
                <EmptyState
                    title="No favorites yet"
                    message="Save teams and players from their detail pages to pin them here."
                />
            ) : (
                <div className="space-y-3">
                    {teamFavorites.length > 0 && (
                        <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                Teams
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                                {teamFavorites.map((favorite) => (
                                    <Link
                                        key={favorite.teamId}
                                        to={`/team/${favorite.teamId}/${league}`}
                                        className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0E1114] px-3 py-1.5 text-xs font-semibold text-white transition duration-150 hover:border-emerald-300/40 hover:bg-[#161B20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                                    >
                                        {favorite.teamLogo && (
                                            <img
                                                src={favorite.teamLogo}
                                                alt=""
                                                className="h-4 w-4 object-contain"
                                            />
                                        )}
                                        <span>{favorite.teamName}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {playerFavorites.length > 0 && (
                        <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">
                                Players
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                                {playerFavorites.map((favorite) => (
                                    <Link
                                        key={favorite.playerId}
                                        to={`/player/${favorite.playerId}`}
                                        className="rounded-full border border-white/10 bg-[#0E1114] px-3 py-1.5 text-xs font-semibold text-white transition duration-150 hover:border-emerald-300/40 hover:bg-[#161B20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                                    >
                                        {favorite.playerName}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default MyFootballIQ;
