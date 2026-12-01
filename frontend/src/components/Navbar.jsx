import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { searchEntities } from "../services/footballService";
import { useAuth } from "../context/useAuth";
import LeagueSelector from "./LeagueSelector";

const SEARCH_DEBOUNCE_MS = 350;

function Navbar({ league, setLeague }) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuth();

    const navClass = ({ isActive }) =>
        [
            "rounded-full px-4 py-2 text-center text-sm font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70",
            isActive
                ? "bg-white text-zinc-950"
                : "text-zinc-300 hover:bg-white/10 hover:text-white"
        ].join(" ");

    useEffect(() => {
        const trimmedQuery = query.trim();

        if (trimmedQuery.length < 2) {
            return undefined;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            setSearching(true);

            searchEntities(trimmedQuery, { signal: controller.signal })
                .then((response) => {
                    if (!controller.signal.aborted) {
                        setResults(response.data.slice(0, 8));
                    }
                })
                .catch((error) => {
                    if (error?.name === "CanceledError" || error?.code === "ERR_CANCELED") {
                        return;
                    }
                    if (!controller.signal.aborted) {
                        setResults([]);
                    }
                })
                .finally(() => {
                    if (!controller.signal.aborted) {
                        setSearching(false);
                    }
                });
        }, SEARCH_DEBOUNCE_MS);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [query]);

    const handleSearch = (value) => {
        setQuery(value);

        if (value.trim().length < 2) {
            setResults([]);
            setSearching(false);
        }
    };

    const openResult = (item) => {
        if (item.type === "TEAM") {
            navigate(`/team/${item.id}/${league}`);
        } else {
            navigate(`/player/${item.id}`);
        }

        setResults([]);
        setQuery("");
        setMobileOpen(false);
    };

    const handleSearchKeyDown = (event) => {
        if (event.key === "Enter" && results.length > 0) {
            event.preventDefault();
            openResult(results[0]);
        }
    };

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
        navigate("/");
    };

    return (
        <nav className="relative z-40 rounded-3xl border border-white/10 bg-[#0B0E12]/95 p-3 shadow-2xl shadow-black/50 backdrop-blur lg:sticky lg:top-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center justify-between gap-3">
                    <Link
                        to="/"
                        onClick={() => setMobileOpen(false)}
                        className="flex shrink-0 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
                            <img
                                src="/img.png"
                                alt="FootballIQ"
                                className="h-full w-full scale-[2.2] object-contain"
                            />
                        </span>
                        <span className="min-w-0">
                            <span className="block whitespace-nowrap text-lg font-bold leading-none text-white">
                                FootballIQ
                            </span>
                            <span className="mt-1 block whitespace-nowrap text-xs text-zinc-400">
                                Live football intelligence
                            </span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        aria-expanded={mobileOpen}
                        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                        onClick={() => setMobileOpen((open) => !open)}
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-zinc-200 transition duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 lg:hidden"
                    >
                        {mobileOpen ? (
                            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-5 w-5">
                                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-5 w-5">
                                <path
                                    fillRule="evenodd"
                                    d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        )}
                    </button>
                </div>

                <div className={`${mobileOpen ? "flex" : "hidden"} flex-col gap-3 pt-1 lg:flex lg:flex-row lg:items-center lg:pt-0`}>
                    <div className="grid grid-cols-3 rounded-full bg-white/5 p-1 lg:flex">
                        <NavLink to="/" onClick={() => setMobileOpen(false)} className={navClass}>
                            Dashboard
                        </NavLink>
                        <NavLink to="/standings" onClick={() => setMobileOpen(false)} className={navClass}>
                            Standings
                        </NavLink>
                        <NavLink to="/matches" onClick={() => setMobileOpen(false)} className={navClass}>
                            Matches
                        </NavLink>
                    </div>

                    <div className="relative min-w-0 lg:w-72">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => handleSearch(event.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            placeholder="Search clubs or players"
                            aria-label="Search clubs or players"
                            className="h-11 w-full rounded-full border border-white/10 bg-white/[0.06] px-4 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-emerald-300 focus:bg-white/[0.09]"
                        />

                        {(results.length > 0 || searching) && (
                            <div className="absolute left-0 right-0 top-13 z-50 overflow-hidden rounded-2xl border border-white/15 bg-[#111519] shadow-2xl shadow-black/70">
                                {searching && (
                                    <div className="px-4 py-3 text-sm text-zinc-400">
                                        Searching...
                                    </div>
                                )}

                                {results.map((item) => (
                                    <button
                                        key={`${item.type}-${item.id}`}
                                        type="button"
                                        onClick={() => openResult(item)}
                                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                                    >
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.06]">
                                            {item.logo ? (
                                                <img
                                                    src={item.logo}
                                                    alt=""
                                                    className="h-6 w-6 object-contain drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                                                />
                                            ) : (
                                                <span className="text-xs font-bold text-emerald-300">
                                                    {item.type.slice(0, 1)}
                                                </span>
                                            )}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block truncate text-sm font-semibold text-white">
                                                {item.name}
                                            </span>
                                            <span className="text-xs text-zinc-400">
                                                {item.type.toLowerCase()}
                                            </span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <LeagueSelector
                        league={league}
                        setLeague={(code) => {
                            setLeague(code);
                            setMobileOpen(false);
                        }}
                    />

                    {isAuthenticated ? (
                        <div className="flex items-center justify-between gap-2 rounded-full border border-white/10 bg-white/[0.06] p-1 pl-4">
                            <span className="max-w-32 truncate text-sm font-semibold text-white">
                                {user.username}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.06] p-1 lg:flex">
                            <NavLink to="/login" onClick={() => setMobileOpen(false)} className={navClass}>
                                Login
                            </NavLink>
                            <NavLink to="/register" onClick={() => setMobileOpen(false)} className={navClass}>
                                Register
                            </NavLink>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
