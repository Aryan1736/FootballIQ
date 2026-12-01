function EmptyState({ title, message, onRetry, actionLabel = "Retry" }) {
    return (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
            <p className="text-lg font-semibold text-white">{title}</p>
            {message && (
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                    {message}
                </p>
            )}
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export default EmptyState;
