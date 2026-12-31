import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  LogOut,
  Mail,
  Map as MapIcon,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import { API_BASE_URL } from "../services/api";
import {
  adminLogin,
  fetchAdminMe,
  fetchRegisteredUsers,
  getAdminToken,
  setAdminToken,
} from "../services/adminApi";

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function parseTags(str) {
  return (str || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function Avatar({ user, size = "md" }) {
  const cls =
    size === "lg"
      ? "w-14 h-14 text-xl rounded-2xl"
      : "w-10 h-10 text-sm rounded-xl";

  if (user?.avatar_url && user.avatar_url.trim() !== "") {
    return (
      <img
        src={`${API_BASE_URL}${user.avatar_url}`}
        alt={user.full_name}
        className={`${cls} object-cover bg-slate-100 border border-slate-200 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${cls} bg-gradient-to-br from-sky-500 to-blue-600 text-white font-bold flex items-center justify-center shrink-0 shadow-sm`}
    >
      {(user?.full_name || "U").charAt(0).toUpperCase()}
    </div>
  );
}

export default function Admin() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [admin, setAdmin] = useState(null);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Dashboard state
  const [stats, setStats] = useState({
    total_users: 0,
    leetcode_linked: 0,
    total_coach_solutions: 0,
    total_roadmaps: 0,
  });
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | linked | unlinked
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoadingUsers(true);
      const data = await fetchRegisteredUsers();
      setStats(
        data.stats || {
          total_users: 0,
          leetcode_linked: 0,
          total_coach_solutions: 0,
          total_roadmaps: 0,
        }
      );
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setAdminToken(null);
        setAdmin(null);
        toast.error("Admin session expired. Please sign in again.");
      } else {
        toast.error(err.response?.data?.detail || "Failed to load users");
      }
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setCheckingSession(false);
      return;
    }

    fetchAdminMe()
      .then((me) => {
        setAdmin(me);
      })
      .catch(() => {
        setAdminToken(null);
        setAdmin(null);
      })
      .finally(() => {
        setCheckingSession(false);
      });
  }, []);

  useEffect(() => {
    if (admin) {
      loadUsers();
    }
  }, [admin, loadUsers]);

  useEffect(() => {
    if (!selectedUser) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedUser(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedUser]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoginLoading(true);
      setLoginError("");
      const data = await adminLogin(email.trim(), password);
      setAdminToken(data.token);
      setAdmin(data.admin);
      setPassword("");
      toast.success("Signed in as admin");
    } catch (err) {
      setLoginError(
        err.response?.data?.detail || "Admin login failed. Please try again."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAdmin(null);
    setUsers([]);
    setSelectedUser(null);
    toast.success("Signed out");
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const hasLeetCode = Boolean(u.leetcode_username?.trim());
      if (filter === "linked" && !hasLeetCode) return false;
      if (filter === "unlinked" && hasLeetCode) return false;
      if (!q) return true;
      return [
        u.full_name,
        u.email,
        u.leetcode_username,
        u.github_username,
        u.university,
        u.location,
      ]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q));
    });
  }, [users, search, filter]);

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="flex items-center gap-3 text-slate-600 font-medium">
          <RefreshCw className="w-5 h-5 animate-spin text-sky-500" />
          Verifying admin session...
        </div>
      </div>
    );
  }

  // Dedicated Admin Login Screen
  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-slate-50 via-sky-50/40 to-indigo-50/40">
        <Toaster position="top-right" />

        <div className="w-full max-w-md">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8">
            <div className="flex flex-col items-center text-center mb-7">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-white flex items-center justify-center shadow-lg mb-4">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Admin Sign In
              </h1>
              <p className="text-sm text-slate-500 mt-1.5">
                Restricted access for LeetCode AI Coach administrators
              </p>
            </div>

            {loginError && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 text-slate-800"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-slate-800 to-slate-950 hover:from-slate-900 hover:to-black text-white font-semibold shadow-lg transition cursor-pointer disabled:opacity-60"
              >
                {loginLoading ? "Signing in..." : "Sign In to Admin Panel"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-sky-600 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats.total_users,
      icon: Users,
      gradient: "from-sky-500 to-blue-600",
    },
    {
      label: "LeetCode Linked",
      value: stats.leetcode_linked,
      icon: CheckCircle2,
      gradient: "from-emerald-500 to-green-600",
    },
    {
      label: "Coach Solutions",
      value: stats.total_coach_solutions,
      icon: Brain,
      gradient: "from-indigo-500 to-violet-600",
    },
    {
      label: "Roadmaps Saved",
      value: stats.total_roadmaps,
      icon: MapIcon,
      gradient: "from-amber-400 to-orange-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-indigo-50/30 pb-16">
      <Toaster position="top-right" />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-white flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                  Admin Console
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="w-3 h-3" />
                  Protected
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                {admin.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadUsers}
              disabled={loadingUsers}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingUsers ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm p-4 sm:p-6 flex items-center gap-3 sm:gap-4"
              >
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                    {card.label}
                  </p>
                  <p className="text-xl sm:text-3xl font-extrabold text-slate-900">
                    {card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Users Directory */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Registered Users
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, username..."
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 text-sm text-slate-800"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: "all", label: "All" },
                  { id: "linked", label: "LeetCode" },
                  { id: "unlinked", label: "Unlinked" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      filter === opt.id
                        ? "bg-white text-sky-600 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Empty / Loading */}
          {loadingUsers && users.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              Loading registered users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">
                {users.length === 0
                  ? "No registered users yet."
                  : "No users match your current search or filter."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-6">User</th>
                      <th className="py-3.5 px-4">LeetCode</th>
                      <th className="py-3.5 px-4">Location / University</th>
                      <th className="py-3.5 px-4">Activity</th>
                      <th className="py-3.5 px-4">Joined</th>
                      <th className="py-3.5 px-6 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredUsers.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-sky-50/40 transition"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar user={u} />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">
                                {u.full_name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {u.leetcode_username ? (
                            <a
                              href={`https://leetcode.com/${u.leetcode_username}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
                            >
                              @{u.leetcode_username}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                              Not linked
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-600">
                          <div>{u.location || "—"}</div>
                          {u.university && (
                            <div className="text-slate-400 mt-0.5 truncate max-w-[200px]">
                              {u.university}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700">
                              {u.coach_history_count} coach
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700">
                              {u.roadmap_history_count} plans
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(u.created_at)}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className="px-3.5 py-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold transition cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <div key={u.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar user={u} />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">
                            {u.full_name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {u.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        View
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {u.leetcode_username ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          LC: @{u.leetcode_username}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                          LC not linked
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700 font-semibold">
                        {u.coach_history_count} coach
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 font-semibold">
                        {u.roadmap_history_count} plans
                      </span>
                      <span className="text-slate-400 ml-auto">
                        {formatDate(u.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* User Detail Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedUser(null);
          }}
        >
          <div className="bg-white w-full max-w-xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar user={selectedUser} size="lg" />
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                    {selectedUser.full_name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 truncate">
                    ID #{selectedUser.id} • Joined{" "}
                    {formatDate(selectedUser.created_at)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close modal"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5 text-sm">
              {selectedUser.headline && (
                <p className="text-slate-700 font-medium">
                  {selectedUser.headline}
                </p>
              )}

              {selectedUser.bio && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-600 leading-relaxed whitespace-pre-line">
                  {selectedUser.bio}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3 text-slate-700">
                <div className="flex items-center gap-2 break-all">
                  <Mail className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>{selectedUser.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>{selectedUser.phone || "Not added"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>{selectedUser.location || "Not added"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>
                    {selectedUser.university
                      ? `${selectedUser.university}${
                          selectedUser.degree ? ` • ${selectedUser.degree}` : ""
                        }`
                      : "Not added"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-100">
                  <p className="text-xs text-sky-700 font-semibold">
                    AI Coach Solutions
                  </p>
                  <p className="text-2xl font-extrabold text-sky-900 mt-0.5">
                    {selectedUser.coach_history_count}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-100">
                  <p className="text-xs text-indigo-700 font-semibold">
                    Saved Roadmaps
                  </p>
                  <p className="text-2xl font-extrabold text-indigo-900 mt-0.5">
                    {selectedUser.roadmap_history_count}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedUser.leetcode_username && (
                  <a
                    href={`https://leetcode.com/${selectedUser.leetcode_username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                  >
                    LeetCode: @{selectedUser.leetcode_username}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedUser.github_username && (
                  <a
                    href={`https://github.com/${selectedUser.github_username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    GitHub: @{selectedUser.github_username}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedUser.linkedin_url && (
                  <a
                    href={selectedUser.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-semibold"
                  >
                    LinkedIn
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedUser.portfolio_url && (
                  <a
                    href={selectedUser.portfolio_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    Portfolio
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {parseTags(selectedUser.skills).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {parseTags(selectedUser.skills).map((s, idx) => (
                      <span
                        key={`${s}-${idx}`}
                        className="px-2.5 py-1 rounded-full text-xs font-medium bg-sky-100 text-sky-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {parseTags(selectedUser.interests).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Interests
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {parseTags(selectedUser.interests).map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
