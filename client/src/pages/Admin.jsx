import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { API_ORIGIN } from "../utils/apiOrigin";
import { CATEGORIES, getCategoryMeta, STATUS_META, STATUS_ORDER } from "../constants/categories";
import { DashboardIcon, ClockIcon, CheckIcon, TrophyIcon, MapPinIcon, ArrowRightIcon } from "../components/Icons";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "complaints", label: "Complaints" },
  { id: "users", label: "Users" },
];

const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState("overview");
  const [actionError, setActionError] = useState("");

  // Overview
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Complaints
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [complaintsError, setComplaintsError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Users
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => setStatsError("Couldn't load dashboard statistics."))
      .finally(() => setStatsLoading(false));
  }, []);

  useEffect(() => {
    if (tab !== "complaints") return;
    setComplaintsLoading(true);
    setComplaintsError("");
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (categoryFilter) params.category = categoryFilter;
    api
      .get("/admin/complaints", { params })
      .then((res) => setComplaints(res.data.complaints))
      .catch(() => setComplaintsError("Couldn't load complaints right now."))
      .finally(() => setComplaintsLoading(false));
  }, [tab, statusFilter, categoryFilter]);

  useEffect(() => {
    if (tab !== "users") return;
    setUsersLoading(true);
    setUsersError("");
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch(() => setUsersError("Couldn't load users right now."))
      .finally(() => setUsersLoading(false));
  }, [tab]);

  const changeStatus = async (id, status) => {
    setActionError("");
    try {
      await api.patch(`/complaints/${id}/status`, { status });
      setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err) {
      setActionError(err?.response?.data?.message || "Couldn't update status");
    }
  };

  const toggleRole = async (targetUser) => {
    setActionError("");
    const newRole = targetUser.role === "admin" ? "citizen" : "admin";
    try {
      await api.patch(`/admin/users/${targetUser.id}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? { ...u, role: newRole } : u)));
    } catch (err) {
      setActionError(err?.response?.data?.message || "Couldn't update role");
    }
  };

  const categoryChartData = stats
    ? CATEGORIES.map((c) => ({ name: c.label, value: stats.byCategory[c.value] || 0 }))
    : [];
  const statusChartData = stats
    ? STATUS_ORDER.map((s) => ({ name: STATUS_META[s].label, value: stats.byStatus[s] || 0, hex: STATUS_META[s].hex }))
    : [];

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        ADMIN
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">Control room</h1>
      <p className="mt-2 text-asphalt/70 dark:text-paper/70">
        Analytics, complaint management, and user roles — admin only.
      </p>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-concrete/25">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-bold uppercase tracking-signage transition-colors ${
              tab === t.id
                ? "border-b-2 border-amber text-amber"
                : "text-concrete hover:text-asphalt dark:hover:text-paper"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {actionError && (
        <p className="mt-4 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{actionError}</p>
      )}

      {/* ---------------- Overview ---------------- */}
      {tab === "overview" && (
        <div className="mt-6">
          {statsLoading && (
            <p className="font-mono text-xs uppercase tracking-signage text-concrete">Loading stats…</p>
          )}
          {!statsLoading && statsError && <p className="text-sm text-danger">{statsError}</p>}

          {!statsLoading && stats && (
            <>
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { label: "Total complaints", value: stats.totalComplaints, icon: DashboardIcon },
                  { label: "Today's reports", value: stats.todayCount, icon: ClockIcon },
                  { label: "Pending", value: stats.pending, icon: ClockIcon },
                  { label: "Resolved", value: stats.resolved, icon: CheckIcon },
                  { label: "Total users", value: stats.totalUsers, icon: TrophyIcon },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="rounded-xl border border-concrete/25 bg-card p-4 dark:bg-surface">
                    <Icon className="h-4 w-4 text-amber" />
                    <p className="mt-2 text-2xl font-semibold text-asphalt dark:text-paper">{value}</p>
                    <p className="text-xs text-concrete">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-concrete/25 bg-card p-5 dark:bg-surface">
                  <h2 className="text-sm font-bold uppercase tracking-signage text-concrete">By category</h2>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryChartData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#888C8233" horizontal={false} />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#888C82" }} />
                        <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: "#888C82" }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#F2A63B" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-concrete/25 bg-card p-5 dark:bg-surface">
                  <h2 className="text-sm font-bold uppercase tracking-signage text-concrete">By status</h2>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusChartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                          {statusChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.hex} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex flex-wrap justify-center gap-3">
                    {statusChartData.map((s) => (
                      <span key={s.name} className="flex items-center gap-1.5 text-xs text-concrete">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.hex }} /> {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-concrete/25 bg-card p-5 dark:bg-surface">
                  <h2 className="text-sm font-bold uppercase tracking-signage text-concrete">By department</h2>
                  <div className="mt-4 space-y-3">
                    {Object.entries(stats.byDepartment)
                      .sort((a, b) => b[1] - a[1])
                      .map(([dept, count]) => {
                        const pct = stats.totalComplaints ? Math.round((count / stats.totalComplaints) * 100) : 0;
                        return (
                          <div key={dept}>
                            <div className="flex justify-between text-xs text-asphalt/80 dark:text-paper/80">
                              <span>{dept}</span>
                              <span className="font-mono">{count}</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-concrete/15">
                              <div className="h-full rounded-full bg-amber" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <Link
                  to="/map"
                  className="flex flex-col items-center justify-center rounded-2xl border border-concrete/25 bg-card p-5 text-center transition-colors hover:border-amber/60 dark:bg-surface"
                >
                  <MapPinIcon className="h-6 w-6 text-amber" />
                  <p className="mt-3 text-sm font-semibold text-asphalt dark:text-paper">Full heatmap</p>
                  <p className="mt-1 text-xs text-concrete">
                    Geographic clustering is on the live map (Module 4)
                  </p>
                  <span className="mt-3 flex items-center gap-1 text-xs font-bold uppercase tracking-signage text-amber">
                    Open map <ArrowRightIcon className="h-3 w-3" />
                  </span>
                </Link>
              </div>
            </>
          )}
        </div>
      )}

      {/* ---------------- Complaints ---------------- */}
      {tab === "complaints" && (
        <div className="mt-6">
          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-concrete/35 bg-card px-3 py-2 text-sm text-asphalt dark:bg-surface dark:text-paper"
            >
              <option value="">All statuses</option>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-md border border-concrete/35 bg-card px-3 py-2 text-sm text-asphalt dark:bg-surface dark:text-paper"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {complaintsLoading && (
            <p className="mt-4 font-mono text-xs uppercase tracking-signage text-concrete">Loading…</p>
          )}
          {!complaintsLoading && complaintsError && (
            <p className="mt-4 text-sm text-danger">{complaintsError}</p>
          )}

          {!complaintsLoading && !complaintsError && (
            <ul className="mt-4 divide-y divide-concrete/20 overflow-hidden rounded-2xl border border-concrete/25">
              {complaints.length === 0 && (
                <li className="p-5 text-sm text-concrete">No complaints match these filters.</li>
              )}
              {complaints.map((c) => {
                const category = getCategoryMeta(c.category);
                return (
                  <li key={c.id} className="flex flex-wrap items-center gap-3 bg-card p-4 dark:bg-surface">
                    <img
                      src={`${API_ORIGIN}${c.image}`}
                      alt={c.title}
                      className="h-12 w-12 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-[160px] flex-1">
                      <Link to={`/complaints/${c.id}`} className="text-sm font-medium text-asphalt hover:underline dark:text-paper">
                        {c.title}
                      </Link>
                      <p className="flex items-center gap-1 text-xs text-concrete">
                        <category.icon className="h-3.5 w-3.5" /> {category.label} · {c.user?.name || "Unknown"} ·{" "}
                        {formatDate(c.createdAt)}
                      </p>
                    </div>
                    <select
                      value={c.status}
                      onChange={(e) => changeStatus(c.id, e.target.value)}
                      className="rounded-md border border-concrete/35 bg-paper px-2 py-1.5 text-xs font-semibold dark:bg-asphalt dark:text-paper"
                      style={{ color: STATUS_META[c.status]?.hex }}
                    >
                      {STATUS_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_META[s].label}
                        </option>
                      ))}
                    </select>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* ---------------- Users ---------------- */}
      {tab === "users" && (
        <div className="mt-6">
          {usersLoading && (
            <p className="font-mono text-xs uppercase tracking-signage text-concrete">Loading…</p>
          )}
          {!usersLoading && usersError && <p className="text-sm text-danger">{usersError}</p>}

          {!usersLoading && !usersError && (
            <ul className="divide-y divide-concrete/20 overflow-hidden rounded-2xl border border-concrete/25">
              {users.map((u) => (
                <li key={u.id} className="flex flex-wrap items-center gap-3 bg-card p-4 dark:bg-surface">
                  <div className="min-w-[180px] flex-1">
                    <p className="text-sm font-medium text-asphalt dark:text-paper">{u.name}</p>
                    <p className="text-xs text-concrete">{u.email}</p>
                  </div>
                  <span className="flex items-center gap-1 font-mono text-xs text-teal">
                    <TrophyIcon className="h-3.5 w-3.5" /> {u.points}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-xs capitalize ${
                      u.role === "admin" ? "bg-amber/15 text-amber-dark" : "bg-concrete/15 text-concrete"
                    }`}
                  >
                    {u.role}
                  </span>
                  <button
                    onClick={() => toggleRole(u)}
                    disabled={u.id === currentUser?.id}
                    className="rounded-md border border-concrete/40 px-3 py-1.5 text-xs font-bold uppercase tracking-signage text-asphalt disabled:cursor-not-allowed disabled:opacity-40 dark:text-paper"
                  >
                    {u.role === "admin" ? "Remove admin" : "Make admin"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
