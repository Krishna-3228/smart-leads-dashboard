import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import ThemeToggleButton from "../components/ThemeToggleButton";

const DEMO_ACCOUNTS = [
  {
    roleLabel: "Admin",
    badge: "Full Access",
    email: "admin@test.com",
    password: "password123",
    cardClass:
      "border-blue-200/80 dark:border-blue-800/60 bg-gradient-to-br from-blue-50/90 to-indigo-50/70 dark:from-blue-950/40 dark:to-indigo-950/30 hover:from-blue-100/90 hover:to-indigo-100/80 dark:hover:from-blue-950/60 dark:hover:to-indigo-950/50 hover:border-blue-400 dark:hover:border-blue-500/70",
    roleClass: "text-blue-700 dark:text-blue-400",
    badgeClass: "bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200",
    arrowClass: "text-blue-600 dark:text-blue-400",
  },
  {
    roleLabel: "Sales User",
    badge: "Limited",
    email: "naira@test.com",
    password: "password123",
    cardClass:
      "border-purple-200/80 dark:border-purple-800/60 bg-gradient-to-br from-purple-50/90 to-pink-50/70 dark:from-purple-950/40 dark:to-pink-950/30 hover:from-purple-100/90 hover:to-pink-100/80 dark:hover:from-purple-950/60 dark:hover:to-pink-950/50 hover:border-purple-400 dark:hover:border-purple-500/70",
    roleClass: "text-purple-700 dark:text-purple-400",
    badgeClass: "bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200",
    arrowClass: "text-purple-600 dark:text-purple-400",
  },
] as const;

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);
      setError("");
      const data = await loginUser({ email, password });
      login(data.token, data.user);
      toast.success("Login successful");
      navigate("/dashboard");
    } catch (error: any) {
      setError(error.response?.data?.message || "Login failed");
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPassword: string) => {
    if (loading) return;
    setEmail(demoEmail);
    setPassword(demoPassword);

    try {
      setLoading(true);
      setError("");
      const data = await loginUser({ email: demoEmail, password: demoPassword });
      login(data.token, data.user);
      toast.success(`Logged in as ${data.user.role === "admin" ? "Admin" : "Sales User"}`);
      navigate("/dashboard");
    } catch (error: any) {
      setError(error.response?.data?.message || "Demo login failed");
      toast.error(error.response?.data?.message || "Demo login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-16 md:py-8 transition-colors duration-200">
      <ThemeToggleButton className="absolute top-4 right-4 z-10" />
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Brand header */}
        <div className="bg-gray-900 px-8 py-6 text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">GigFlow</h1>
          <p className="text-gray-400 text-sm mt-1">Smart Leads Dashboard</p>
        </div>

        {/* Body */}
        <div className="px-8 py-7">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">Welcome back</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
            Explore right away or sign in with your account
          </p>

          {/* Quick Demo Access */}
          <div className="rounded-xl border border-blue-200/80 dark:border-blue-800/50 bg-blue-50/50 dark:bg-blue-950/20 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-gray-100">
                Quick Demo Access
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                Instant Demo — 1-click sign in
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickLogin(account.email, account.password)}
                  className={`group relative flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 hover:shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${account.cardClass}`}
                >
                  <div className="flex items-center justify-between w-full mb-1 gap-1">
                    <span className={`text-xs font-bold uppercase tracking-wider ${account.roleClass}`}>
                      {account.roleLabel}
                    </span>
                    <span className={`px-1.5 py-0.5 text-[9px] font-semibold rounded ${account.badgeClass}`}>
                      {account.badge}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-gray-800 dark:text-gray-200 mt-1 truncate w-full">
                    {account.email}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono">
                    {account.password}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`absolute bottom-2.5 right-2.5 text-xs opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 font-bold ${account.arrowClass}`}
                  >
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-gray-800 px-2.5 text-gray-500 dark:text-gray-400 font-semibold tracking-wider">
                or sign in with email
              </span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-3 rounded-lg text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-3 rounded-lg text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>

            {error && (
              <p className="text-red-500 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/40 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;