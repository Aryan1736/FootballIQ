import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function AuthPage({ mode }) {
    const isRegister = mode === "register";
    const navigate = useNavigate();
    const { login, register, isAuthenticated } = useAuth();
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: ""
    });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleChange = (event) => {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            if (isRegister) {
                await register(form);
            } else {
                await login({
                    email: form.email,
                    password: form.password
                });
            }

            navigate("/", { replace: true });
        } catch (requestError) {
            setError(
                requestError.response?.data?.message
                || requestError.response?.data?.error
                || "Authentication failed. Check your details and try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050608] text-white">
            <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 px-4 py-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-12">
                <section className="hidden lg:block">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
                            <img
                                src="/img.png"
                                alt="FootballIQ"
                                className="h-full w-full scale-[2.2] object-contain"
                            />
                        </span>
                        <span>
                            <span className="block text-xl font-bold">FootballIQ</span>
                            <span className="text-sm text-zinc-400">
                                Personalized football intelligence
                            </span>
                        </span>
                    </Link>

                    <div className="mt-14">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                            Your club room
                        </p>
                        <h1 className="mt-4 text-5xl font-black tracking-tight">
                            Build a dashboard around the teams and players you follow.
                        </h1>
                        <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300">
                            Sign in to save favorites, personalize matchday views, and keep your clubs one click away.
                        </p>
                    </div>

                    <div className="mt-10 grid grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-white/10 bg-[#0E1114] p-5">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                                Personalize
                            </p>
                            <p className="mt-2 text-xl font-bold text-white">Saved clubs & players</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-[#0E1114] p-5">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                                Matchday
                            </p>
                            <p className="mt-2 text-xl font-bold text-white">5 European leagues</p>
                        </div>
                    </div>
                </section>

                <section className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#0E1114] p-6 sm:p-7">
                    <Link
                        to="/"
                        className="mb-8 inline-flex items-center gap-3 rounded-2xl lg:hidden"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
                            <img
                                src="/img.png"
                                alt="FootballIQ"
                                className="h-full w-full scale-[2.2] object-contain"
                            />
                        </span>
                        <span className="font-bold">FootballIQ</span>
                    </Link>

                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                        {isRegister ? "Create account" : "Welcome back"}
                    </p>
                    <h2 className="mt-2 text-3xl font-black tracking-tight">
                        {isRegister ? "Register for FootballIQ" : "Log in to FootballIQ"}
                    </h2>
                    <p className="mt-2.5 text-sm leading-6 text-zinc-400">
                        {isRegister
                            ? "Create your profile to save favorite clubs and players."
                            : "Use your account to access your personalized football workspace."}
                    </p>

                    <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                        {isRegister && (
                            <label className="block">
                                <span className="text-sm font-medium text-zinc-300">
                                    Username
                                </span>
                                <input
                                    name="username"
                                    value={form.username}
                                    onChange={handleChange}
                                    required
                                    minLength={2}
                                    className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-[#090B0E] px-4 text-white outline-none transition placeholder:text-zinc-500 focus:border-emerald-300"
                                    placeholder="footballmind"
                                />
                            </label>
                        )}

                        <label className="block">
                            <span className="text-sm font-medium text-zinc-300">
                                Email
                            </span>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-[#090B0E] px-4 text-white outline-none transition placeholder:text-zinc-500 focus:border-emerald-300"
                                placeholder="you@example.com"
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium text-zinc-300">
                                Password
                            </span>
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                                className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-[#090B0E] px-4 text-white outline-none transition placeholder:text-zinc-500 focus:border-emerald-300"
                                placeholder="Minimum 6 characters"
                            />
                        </label>

                        {error && (
                            <div className="rounded-2xl border border-rose-300/30 bg-[#2A1218] px-4 py-3 text-sm text-[#FFE4E6]">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="h-12 w-full rounded-full bg-emerald-300 font-bold text-zinc-950 transition duration-150 hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting
                                ? "Please wait..."
                                : isRegister
                                    ? "Create account"
                                    : "Log in"}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-zinc-400">
                        {isRegister ? "Already have an account?" : "New to FootballIQ?"}{" "}
                        <Link
                            to={isRegister ? "/login" : "/register"}
                            className="font-semibold text-emerald-300 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
                        >
                            {isRegister ? "Log in" : "Create one"}
                        </Link>
                    </p>
                </section>
            </div>
        </div>
    );
}

export default AuthPage;
