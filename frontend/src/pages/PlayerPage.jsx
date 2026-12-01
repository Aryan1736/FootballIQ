import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import CrestImage from "../components/CrestImage";
import EmptyState from "../components/EmptyState";
import FavoriteButton from "../components/FavoriteButton";
import useFavorites from "../hooks/useFavorites";
import { getCachedPlayerDetails, getPlayerDetails } from "../services/footballService";

const cleanField = (value) => {
    if (!value || value === "null") {
        return null;
    }
    return value;
};

function PlayerPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const storedLeague = localStorage.getItem("league") || "PL";
    const [player, setPlayer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [favoriteSaving, setFavoriteSaving] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const { playerIds, togglePlayerFavorite } = useFavorites();
    const playerId = Number(id);
    const isFavorite = playerIds.has(playerId);

    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();

        Promise.resolve()
            .then(() => {
                if (cancelled) {
                    return null;
                }

                const forceRefresh = reloadKey > 0;
                if (!forceRefresh) {
                    const cached = getCachedPlayerDetails(id);
                    if (cached !== null) {
                        setPlayer(cached);
                        setError("");
                        setLoading(false);
                        return null;
                    }
                }

                setLoading(true);
                setError("");
                return getPlayerDetails(id, { signal: controller.signal, forceRefresh });
            })
            .then((response) => {
                if (!cancelled && response) {
                    setPlayer(response.data);
                }
            })
            .catch((err) => {
                if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
                    return;
                }
                if (!cancelled) {
                    setError("Could not load player details from the backend.");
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
    }, [id, reloadKey]);

    const handleLeagueChange = (nextLeague) => {
        localStorage.setItem("league", nextLeague);
        navigate("/");
    };

    const handleFavoriteToggle = async () => {
        if (!player) {
            return;
        }
        setFavoriteSaving(true);
        try {
            await togglePlayerFavorite({
                id: playerId,
                name: player.name
            });
        } finally {
            setFavoriteSaving(false);
        }
    };

    const teamLogo = cleanField(player?.teamLogo);
    const currentTeam = cleanField(player?.currentTeam);
    const venue = cleanField(player?.venue);

    return (
        <AppShell league={storedLeague} setLeague={handleLeagueChange}>
            <div>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0E1114] px-4 py-2 text-sm font-medium text-zinc-300 transition duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                >
                    ← Back
                </button>

                {loading ? (
                    <div className="space-y-6">
                        <div className="h-52 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="h-64 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                            <div className="h-64 animate-pulse rounded-3xl border border-white/10 bg-[#0E1114]" />
                        </div>
                    </div>
                ) : error || !player ? (
                    <EmptyState
                        title="Player unavailable"
                        message={error}
                        onRetry={() => setReloadKey((k) => k + 1)}
                    />
                ) : (
                    <>
                        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0E1114]">
                            <div className="grid gap-6 p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
                                <div className="grid h-28 w-28 place-items-center rounded-2xl border border-white/[0.06] bg-[#090B0E] sm:h-32 sm:w-32">
                                    {teamLogo ? (
                                        <img
                                            src={teamLogo}
                                            alt=""
                                            className="h-20 w-20 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)] sm:h-24 sm:w-24"
                                        />
                                    ) : (
                                        <span className="text-2xl font-black text-emerald-300">
                                            {player.name?.slice(0, 2).toUpperCase()}
                                        </span>
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                                        Player profile
                                    </p>
                                    <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                                        {player.name}
                                    </h1>
                                    <p className="mt-2.5 text-base text-zinc-300 sm:text-lg">
                                        {cleanField(player.position) || "Position N/A"} · {cleanField(player.nationality) || "Nationality N/A"}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3 md:w-56 md:items-end">
                                    <FavoriteButton
                                        active={isFavorite}
                                        disabled={favoriteSaving}
                                        label="Save player"
                                        onClick={handleFavoriteToggle}
                                    />

                                    {player.shirtNumber && (
                                        <div className="inline-flex items-baseline gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/15 px-4 py-2 text-emerald-300">
                                            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                                                Shirt
                                            </span>
                                            <span className="tabular-nums text-2xl font-black">
                                                #{player.shirtNumber}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
                            <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                    Current team
                                </p>
                                <div className="mt-4 flex items-center gap-4">
                                    {teamLogo && (
                                        <img
                                            src={teamLogo}
                                            alt=""
                                            className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-xl font-bold text-white">
                                            {currentTeam || "Free Agent / N/A"}
                                        </p>
                                        {venue && (
                                            <p className="mt-1 truncate text-sm text-zinc-400">
                                                {venue}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                                        <p className="text-xs text-zinc-400">Born</p>
                                        <p className="mt-1 tabular-nums text-sm font-bold text-white">
                                            {cleanField(player.dateOfBirth) || "N/A"}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                                        <p className="text-xs text-zinc-400">Founded</p>
                                        <p className="mt-1 tabular-nums text-sm font-bold text-white">
                                            {player.founded || "N/A"}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                                        <p className="text-xs text-zinc-400">Contract start</p>
                                        <p className="mt-1 tabular-nums text-sm font-bold text-white">
                                            {cleanField(player.contractStart) || "N/A"}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5">
                                        <p className="text-xs text-zinc-400">Contract until</p>
                                        <p className="mt-1 tabular-nums text-sm font-bold text-white">
                                            {cleanField(player.contractUntil) || "N/A"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-3xl border border-white/10 bg-[#0E1114] p-5">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                                    Competitions
                                </p>
                                <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                                    Active Competitions
                                </h2>

                                {player.competitions.length === 0 ? (
                                    <div className="mt-4">
                                        <EmptyState
                                            title="No competitions"
                                            message="This player has no active competition data from the API."
                                        />
                                    </div>
                                ) : (
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        {player.competitions.map((comp, index) => (
                                            <div
                                                key={`${comp}-${index}`}
                                                className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#090B0E] p-3.5"
                                            >
                                                {player.competitionLogos?.[index] && (
                                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/90 p-1">
                                                        <CrestImage
                                                            src={player.competitionLogos[index]}
                                                            className="h-full w-full object-contain"
                                                            fallback={
                                                                <span className="text-xs font-black text-zinc-900">
                                                                    {comp.slice(0, 2).toUpperCase()}
                                                                </span>
                                                            }
                                                        />
                                                    </span>
                                                )}
                                                <p className="min-w-0 truncate text-sm font-semibold text-white">
                                                    {comp}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    </>
                )}
            </div>
        </AppShell>
    );
}

export default PlayerPage;
