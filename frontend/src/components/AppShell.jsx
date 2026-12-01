import Navbar from "./Navbar";

function AppShell({ children, league, setLeague, leagueLogo, eyebrow, title, description, meta }) {
    return (
        <div className="min-h-screen bg-[#050608] text-white">
            <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.12),transparent_28%),linear-gradient(180deg,#050608_0%,#090d0c_55%,#050608_100%)]" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8">
                <Navbar league={league} setLeague={setLeague} />

                {(title || description) && (
                    <header className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex min-w-0 items-center gap-4">
                            {leagueLogo && (
                                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/90 p-2 sm:h-16 sm:w-16">
                                    <img
                                        src={leagueLogo}
                                        alt=""
                                        className="h-full w-full object-contain"
                                    />
                                </div>
                            )}
                            <div className="min-w-0 max-w-2xl">
                                {eyebrow && (
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                                        {eyebrow}
                                    </p>
                                )}

                                {title && (
                                    <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                                        {title}
                                    </h1>
                                )}

                                {description && (
                                    <p className="mt-2 text-sm leading-6 text-zinc-400 sm:text-base">
                                        {description}
                                    </p>
                                )}
                            </div>
                        </div>

                        {meta && (
                            <div className="grid shrink-0 grid-cols-2 gap-6 rounded-2xl border border-white/10 bg-[#0E1114] px-5 py-3.5 sm:min-w-60">
                                {meta.map((item) => (
                                    <div key={item.label}>
                                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-zinc-400">
                                            {item.label}
                                        </p>
                                        <p className="mt-1 tabular-nums text-2xl font-extrabold text-white">
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </header>
                )}

                <main className="pb-12">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default AppShell;
