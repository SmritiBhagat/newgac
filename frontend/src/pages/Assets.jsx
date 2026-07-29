import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatApiError } from "../lib/api";
import { StatusBadge } from "../components/StatusBadge";
import { Search, Plus } from "lucide-react";

export default function Assets() {
  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [cat, setCat] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (q) params.q = q;
      if (status) params.status = status;
      if (cat) params.category_id = cat;
      const r = await api.get("/assets", { params });
      setAssets(r.data);
    } catch (e) { setErr(formatApiError(e)); }
    setLoading(false);
  };

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data)); }, []);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status, cat]);

  const onSearch = (e) => { e.preventDefault(); load(); };

  return (
    <div className="p-6 md:p-10 space-y-6 animate-fade-up" data-testid="assets-page">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] text-brand tracking-widest mb-2">// INVENTORY</div>
          <h1 className="font-display font-black text-4xl tracking-tight">Assets</h1>
          <p className="text-sm text-zinc-400 mt-1">{assets.length} device{assets.length===1?"":"s"} tracked</p>
        </div>
        <Link
          to="/assets/new"
          data-testid="add-asset-btn"
          className="inline-flex items-center gap-2 bg-brand hover:bg-brand-hover text-black px-4 py-2.5 font-mono text-xs uppercase tracking-wider rounded-sm transition-colors duration-150"
        >
          <Plus size={14}/> New Asset
        </Link>
      </div>

      {/* Filters */}
      <div className="border border-border bg-surface p-4 rounded-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <form onSubmit={onSearch} className="md:col-span-2 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            data-testid="asset-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, tag, serial…"
            className="w-full bg-transparent border border-border pl-9 pr-3 py-2 text-sm focus:border-brand outline-none rounded-sm"
          />
        </form>
        <select
          data-testid="filter-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-ink border border-border px-3 py-2 text-sm focus:border-brand outline-none rounded-sm"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="assigned">Assigned</option>
          <option value="in_repair">In Repair</option>
          <option value="retired">Retired</option>
        </select>
        <select
          data-testid="filter-category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="bg-ink border border-border px-3 py-2 text-sm focus:border-brand outline-none rounded-sm"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {err && <div className="border border-red-500/40 text-red-400 text-sm p-3 rounded-sm">{err}</div>}

      {/* Table */}
      <div className="border border-border bg-surface rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr className="text-left font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">Tag</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="p-8 text-center font-mono text-zinc-500 text-xs">LOADING…</td></tr>
              )}
              {!loading && assets.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-zinc-500 text-sm">
                  No assets found. <Link to="/assets/new" className="text-brand hover:underline">Add one →</Link>
                </td></tr>
              )}
              {assets.map((a) => (
                <tr key={a.id} className="border-b border-border last:border-b-0 hover:bg-surface-hover transition-colors duration-150">
                  <td className="px-4 py-3 font-mono text-xs text-brand">{a.tag}</td>
                  <td className="px-4 py-3">
                    <Link to={`/assets/${a.id}`} data-testid={`asset-row-${a.tag}`} className="hover:text-brand transition-colors duration-150">
                      {a.name}
                    </Link>
                    {a.brand && <div className="text-xs text-zinc-500">{a.brand} {a.model}</div>}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{a.category?.name || "—"}</td>
                  <td className="px-4 py-3 text-zinc-400">{a.assignee?.name || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status}/></td>
                  <td className="px-4 py-3 text-right font-mono">
                    {a.purchase_cost ? `$${Number(a.purchase_cost).toLocaleString()}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
