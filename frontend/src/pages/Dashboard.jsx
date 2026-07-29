import { useEffect, useState } from "react";
import { api, formatApiError } from "../lib/api";
import { Link } from "react-router-dom";
import {
  Boxes, CheckCircle2, Wrench, Archive, TrendingUp, Users, ArrowRight
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { StatusBadge } from "../components/StatusBadge";

const STATUS_META = {
  available: { label: "Available", color: "#10B981", Icon: CheckCircle2 },
  assigned:  { label: "Assigned",  color: "#3B82F6", Icon: Users },
  in_repair: { label: "In Repair", color: "#F59E0B", Icon: Wrench },
  retired:   { label: "Retired",   color: "#EF4444", Icon: Archive },
};

const fmtCurrency = (v) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v || 0);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get("/dashboard/stats").then((r) => setStats(r.data)).catch((e) => setErr(formatApiError(e)));
  }, []);

  if (err) return <div className="p-8 text-red-400 font-mono text-sm">{err}</div>;
  if (!stats) return <div className="p-8 text-zinc-500 font-mono text-sm">LOADING…</div>;

  const statusData = Object.entries(stats.by_status).map(([k, v]) => ({
    name: STATUS_META[k]?.label || k, value: v, key: k, color: STATUS_META[k]?.color || "#888",
  }));

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fade-up" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] text-brand tracking-widest mb-2">// OVERVIEW</div>
          <h1 className="font-display font-black text-4xl sm:text-5xl tracking-tight">Command Center</h1>
          <p className="text-sm text-zinc-400 mt-2">Real-time snapshot of your IT inventory.</p>
        </div>
        <Link
          to="/assets/new"
          data-testid="cta-add-asset"
          className="inline-flex items-center gap-2 bg-brand hover:bg-brand-hover text-black px-4 py-2.5 font-mono text-xs uppercase tracking-wider rounded-sm transition-colors duration-150"
        >
          + New Asset
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="TOTAL ASSETS" value={stats.total_assets} icon={Boxes} testid="kpi-total"/>
        <KPI label="ASSIGNED" value={stats.by_status.assigned} icon={Users} accent="#3B82F6" testid="kpi-assigned"/>
        <KPI label="IN REPAIR" value={stats.by_status.in_repair} icon={Wrench} accent="#F59E0B" testid="kpi-repair"/>
        <KPI label="TOTAL VALUE" value={fmtCurrency(stats.total_value)} icon={TrendingUp} accent="#FF5500" testid="kpi-value"/>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 border border-border bg-surface p-6 rounded-sm">
          <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-4">STATUS BREAKDOWN</div>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" innerRadius={55} outerRadius={90} strokeWidth={0}>
                  {statusData.map((s) => (<Cell key={s.key} fill={s.color} />))}
                </Pie>
                <Tooltip contentStyle={{ background: "#141414", border: "1px solid #27272A", borderRadius: 2, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {statusData.map((s) => (
              <div key={s.key} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ background: s.color }}/>
                <span className="text-zinc-400 flex-1">{s.name}</span>
                <span className="font-mono text-white">{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 border border-border bg-surface p-6 rounded-sm">
          <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-4">ASSETS BY CATEGORY</div>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={stats.by_category}>
                <CartesianGrid stroke="#27272A" strokeDasharray="0" vertical={false}/>
                <XAxis dataKey="category_name" tick={{ fill: "#71717a", fontSize: 10, fontFamily: "JetBrains Mono" }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10, fontFamily: "JetBrains Mono" }} />
                <Tooltip contentStyle={{ background: "#141414", border: "1px solid #27272A", borderRadius: 2, fontSize: 12 }} />
                <Bar dataKey="count" fill="#FF5500" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="border border-border bg-surface rounded-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <div className="font-mono text-[10px] text-zinc-500 tracking-wider">RECENT ACTIVITY</div>
            <div className="font-display font-bold">Latest movements</div>
          </div>
          <Link to="/reports" className="text-xs font-mono text-brand hover:underline flex items-center gap-1">
            View all <ArrowRight size={12}/>
          </Link>
        </div>
        <div>
          {stats.recent_activity.length === 0 && (
            <div className="p-8 text-center text-zinc-500 text-sm">No activity yet.</div>
          )}
          {stats.recent_activity.map((a) => (
            <ActivityRow key={a.id} a={a} />
          ))}
        </div>
      </div>

      {/* Employees mini */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatMini label="EMPLOYEES ON RECORD" value={stats.employees} sub="Assign devices to people from Employees tab"/>
        <StatMini label="AVAILABLE POOL" value={stats.by_status.available} sub="Ready for the next hire"/>
      </div>
    </div>
  );
}

function KPI({ label, value, icon: Icon, accent = "#FFFFFF", testid }) {
  return (
    <div data-testid={testid} className="border border-border bg-surface p-5 rounded-sm hover:border-brand transition-colors duration-150">
      <div className="flex items-start justify-between mb-3">
        <div className="font-mono text-[10px] text-zinc-500 tracking-wider">{label}</div>
        <Icon size={16} style={{ color: accent }} strokeWidth={1.75}/>
      </div>
      <div className="font-mono text-3xl text-white">{value}</div>
    </div>
  );
}

function StatMini({ label, value, sub }) {
  return (
    <div className="border border-border bg-surface p-5 rounded-sm">
      <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-2">{label}</div>
      <div className="font-mono text-2xl text-white">{value}</div>
      <div className="text-xs text-zinc-500 mt-1">{sub}</div>
    </div>
  );
}

function ActivityRow({ a }) {
  const time = new Date(a.created_at).toLocaleString();
  const actionColor = {
    created: "text-emerald-400", assigned: "text-blue-400",
    checked_in: "text-zinc-300", updated: "text-amber-400",
    maintenance: "text-amber-400", deleted: "text-red-400",
  }[a.action] || "text-white";
  return (
    <div className="flex items-center gap-4 px-6 py-3 border-b border-border last:border-b-0 hover:bg-surface-hover transition-colors duration-150">
      <div className={`font-mono text-[10px] uppercase tracking-wider w-24 ${actionColor}`}>{a.action}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{a.asset_name || "—"}</div>
        <div className="text-xs text-zinc-500 truncate">
          {a.employee_name ? `→ ${a.employee_name}` : ""} {a.notes ? `· ${a.notes}` : ""}
        </div>
      </div>
      <div className="font-mono text-[10px] text-zinc-600 hidden sm:block">{time}</div>
    </div>
  );
}
