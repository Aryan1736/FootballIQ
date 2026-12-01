import { useEffect, useRef, useState } from "react";
import { LEAGUES, getLeague } from "../lib/leagues";

function LeagueSelector({ league, setLeague }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const optionRefs = useRef([]);
    const selectedLeague = getLeague(league);

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const handlePointerDown = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    const handleSelect = (code) => {
        setLeague(code);
        setOpen(false);
        triggerRef.current?.focus();
    };

    const handleTriggerKeyDown = (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            const selectedIndex = LEAGUES.findIndex((item) => item.code === league);
            const targetIndex = selectedIndex >= 0 ? selectedIndex : 0;
            requestAnimationFrame(() => {
                optionRefs.current[targetIndex]?.focus();
            });
        }
    };

    const handleOptionKeyDown = (event, index) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            const nextIndex = (index + 1) % LEAGUES.length;
            optionRefs.current[nextIndex]?.focus();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            const prevIndex = (index - 1 + LEAGUES.length) % LEAGUES.length;
            optionRefs.current[prevIndex]?.focus();
        }
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={`Select league, current: ${selectedLeague.name}`}
                onClick={() => setOpen((current) => !current)}
                onKeyDown={handleTriggerKeyDown}
                className="flex h-11 w-full items-center justify-between gap-2.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 text-sm font-semibold text-white transition hover:border-white/20 hover:bg-white/[0.09] focus:outline-none focus-visible:border-emerald-300 lg:w-auto"
            >
                <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/90 p-1">
                        <img
                            src={selectedLeague.logo}
                            alt=""
                            className="h-full w-full object-contain"
                        />
                    </span>
                    <span className="truncate">{selectedLeague.name}</span>
                </span>
                <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 ${
                        open ? "rotate-180 text-emerald-300" : ""
                    }`}
                >
                    <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                    />
                </svg>
            </button>

            {open && (
                <div
                    role="listbox"
                    aria-label="Leagues"
                    className="absolute left-0 right-0 top-13 z-50 overflow-hidden rounded-2xl border border-white/15 bg-[#111519] p-1.5 shadow-2xl shadow-black/70 lg:left-auto lg:w-64"
                >
                    <div className="space-y-0.5">
                        {LEAGUES.map((item, index) => {
                            const isSelected = item.code === league;

                            return (
                                <button
                                    key={item.code}
                                    ref={(el) => {
                                        optionRefs.current[index] = el;
                                    }}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelect(item.code)}
                                    onKeyDown={(event) => handleOptionKeyDown(event, index)}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition focus:outline-none ${
                                        isSelected
                                            ? "bg-emerald-400/15 text-emerald-300"
                                            : "text-zinc-200 hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white"
                                    }`}
                                >
                                    <span className="flex min-w-0 items-center gap-3">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/90 p-1">
                                            <img
                                                src={item.logo}
                                                alt=""
                                                className="h-full w-full object-contain"
                                            />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block truncate text-sm font-semibold">
                                                {item.name}
                                            </span>
                                            <span className="block text-xs text-zinc-500">
                                                {item.shortName}
                                            </span>
                                        </span>
                                    </span>

                                    {isSelected && (
                                        <span
                                            aria-hidden="true"
                                            className="h-2 w-2 shrink-0 rounded-full bg-emerald-400"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default LeagueSelector;
