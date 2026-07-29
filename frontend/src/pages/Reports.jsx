import { useEffect, useState } from "react";
import { api, formatApiError } from "../lib/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const COLORS = ["#FF5500", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#A855F7", "#EAB308", "#22D3EE"];

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api.get("/dashboard/stats"), api.get("/activities?limit=100")])
      .then(([s, a]) => { setStats(s.data); setActivities(a.data); })
      .catch((e) => setErr(formatApiError(e)));
  }, []);

  if (err) return <div className="p-8 text-red-400">{err}</div>;
  if (!stats) return <div className="p-8 font-mono text-zinc-500 text-sm">LOADING…</div>;

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fade-up" data-testid="reports-page">
      <div>
        <div className="font-mono text-[11px] text-brand tracking-widest mb-2">// ANALYTICS</div>
        <h1 className="font-display font-black text-4xl tracking-tight">Reports</h1>
        <p className="text-sm text-zinc-400 mt-1">Portfolio value, distribution & activity trail</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="INVENTORY VALUE BY CATEGORY">
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={stats.by_category} layout="vertical">
                <CartesianGrid stroke="#27272A" horizontal={false}/>
                <XAxis type="number" tick={{ fill: "#71717a", fontSize: 10, fontFamily: "JetBrains Mono" }}/>
                <YAxis dataKey="category_name" type="category" width={100}
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}/>
                <Tooltip contentStyle={{ background: "#141414", border: "1px solid #27272A", fontSize: 12 }}
                  formatter={(v) => `$${Number(v).toLocaleString()}`}/>
                <Bar dataKey="value" fill="#FF5500" radius={[0,2,2,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="ASSETS BY CATEGORY (COUNT)">
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={stats.by_category} dataKey="count" nameKey="category_name" outerRadius={100} innerRadius={40} strokeWidth={0}>
                  {stats.by_category.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Pie>
                <Tooltip contentStyle={{ background: "#141414", border: "1px solid #27272A", fontSize: 12 }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title={`ACTIVITY LOG · ${activities.length} EVENTS`}>
        <div className="max-h-[520px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface border-b border-border">
              <tr className="text-left font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => (
                <tr key={a.id} className="border-b border-border last:border-b-0 hover:bg-surface-hover transition-colors duration-150">
                  <td className="px-4 py-3 font-mono text-[11px] text-zinc-500 whitespace-nowrap">
                    {new Date(a.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-brand">{a.action}</td>
                  <td className="px-4 py-3">{a.asset_name || "—"}</td>
                  <td className="px-4 py-3 text-zinc-400">{a.actor_name || "—"}</td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {a.employee_name ? `→ ${a.employee_name} ` : ""}{a.notes}
                  </td>
                </tr>
              ))}
              {activities.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-zinc-500 text-sm">No events yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

const Panel = ({ title, children }) => (
  <div className="border border-border bg-surface rounded-sm">
    <div className="px-6 py-3 border-b border-border font-mono text-[10px] text-zinc-500 tracking-wider">{title}</div>
    <div className="p-6">{children}</div>
  </div>
);
