import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function FavoriteButton({ active, disabled, label, onClick }) {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return (
            <Link
                to="/login"
                className="inline-flex w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
            >
                Login to save
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={`inline-flex w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 disabled:cursor-not-allowed disabled:opacity-60 ${
                active
                    ? "bg-emerald-300 text-zinc-950 hover:bg-emerald-200"
                    : "border border-white/10 bg-white/[0.06] text-white hover:bg-white/10"
            }`}
        >
            {active ? "Saved" : label}
        </button>
    );
}

export default FavoriteButton;
