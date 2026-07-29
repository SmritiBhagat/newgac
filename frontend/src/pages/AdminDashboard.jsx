import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Scale, LogOut, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { api, formatApiErrorDetail } from "../lib/api";
import { useLang } from "../lib/i18n";

const STATUSES = ["new", "contacted", "scheduled", "closed"];
const STATUS_STYLE = {
  new: "bg-[#7F1D1D] text-white",
  contacted: "bg-gold text-black",
  scheduled: "bg-[#1E293B] text-white",
  closed: "bg-[#14532D] text-white",
};

export default function AdminDashboard() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const areaLabel = (k) => t.practice.areas[k]?.t || k;

  const load = useCallback(async (f) => {
    setLoading(true);
    try {
      const [list, st] = await Promise.all([
        api.get(`/consultations?status=${f}`),
        api.get(`/consultations/stats`),
      ]);
      setRows(list.data);
      setStats(st.data);
    } catch (err) {
      if (err.response?.status === 401) { navigate("/admin/login"); return; }
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    (async () => {
      try {
        await api.get("/auth/me");
        setReady(true);
      } catch {
        navigate("/admin/login");
      }
    })();
  }, [navigate]);

  useEffect(() => { if (ready) load(filter); }, [ready, filter, load]);

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/consultations/${id}`, { status });
      toast.success("Status updated");
      load(filter);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/consultations/${id}`);
      toast.success("Deleted");
      load(filter);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    }
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    navigate("/admin/login");
  };

  if (!ready) return <div className="min-h-screen bg-[#F3F2EE] flex items-center justify-center text-muted-foreground">…</div>;

  const cards = [
    { k: "total", v: stats?.total, l: t.admin.total },
    { k: "new", v: stats?.new, l: t.admin.new },
    { k: "contacted", v: stats?.contacted, l: t.admin.contacted },
    { k: "scheduled", v: stats?.scheduled, l: t.admin.scheduled },
    { k: "closed", v: stats?.closed, l: t.admin.closed },
  ];

  return (
    <div data-testid="admin-dashboard" className="min-h-screen bg-[#F3F2EE] text-foreground">
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-[1500px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-gold" strokeWidth={1.5} />
            <span className="font-serif text-xl">{t.brand}</span>
            <span className="text-xs uppercase tracking-[0.2em] text-primary-foreground/50 ms-4">{t.admin.dashboard}</span>
          </div>
          <button data-testid="logout-btn" onClick={logout}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] hover:text-gold transition-colors duration-300">
            <LogOut className="w-4 h-4" /> {t.admin.logout}
          </button>
        </div>
      </header>

      <main className="max-w-[1500px] mx-auto px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-5 border-t border-s border-border mb-8">
          {cards.map((c) => (
            <button key={c.k} data-testid={`stat-card-${c.k}`}
              onClick={() => c.k !== "total" && setFilter(c.k)}
              className={`text-start border-b border-e border-border bg-white p-5 transition-colors duration-300 ${filter === c.k ? "ring-1 ring-inset ring-foreground" : "hover:bg-muted"}`}>
              <div className="font-serif text-4xl leading-none">{c.v ?? "—"}</div>
              <p className="mt-2 text-xs uppercase tracking-[0.15em] text-muted-foreground">{c.l}</p>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-wrap gap-2">
            {["all", ...STATUSES].map((f) => (
              <button key={f} data-testid={`filter-${f}`} onClick={() => setFilter(f)}
                className={`text-xs uppercase tracking-[0.15em] px-4 py-2 border transition-colors duration-300 ${filter === f ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground"}`}>
                {f === "all" ? t.admin.all : t.admin[f]}
              </button>
            ))}
          </div>
          <button data-testid="refresh-btn" onClick={() => load(filter)}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground transition-colors duration-300">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="bg-white border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-[0.15em] text-muted-foreground">
                <th className="text-start font-medium p-4">{t.admin.colName}</th>
                <th className="text-start font-medium p-4">{t.admin.colArea}</th>
                <th className="text-start font-medium p-4 hidden md:table-cell">{t.admin.colContact}</th>
                <th className="text-start font-medium p-4 hidden lg:table-cell">{t.admin.colDate}</th>
                <th className="text-start font-medium p-4">{t.admin.colStatus}</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={6} className="p-10 text-center text-muted-foreground" data-testid="empty-row">{t.admin.empty}</td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} data-testid={`row-${r.id}`} className="border-b border-border last:border-0 align-top hover:bg-muted/40 transition-colors duration-200">
                  <td className="p-4">
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-muted-foreground mt-1 max-w-xs truncate">{r.message}</div>
                  </td>
                  <td className="p-4 whitespace-nowrap">{areaLabel(r.practice_area)}</td>
                  <td className="p-4 hidden md:table-cell">
                    <div>{r.email}</div>
                    <div className="text-xs text-muted-foreground">{r.phone}</div>
                  </td>
                  <td className="p-4 hidden lg:table-cell whitespace-nowrap">
                    {r.preferred_date || "—"} {r.preferred_time ? `· ${r.preferred_time}` : ""}
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button data-testid={`status-btn-${r.id}`}
                          className={`text-[10px] uppercase tracking-[0.15em] px-3 py-1.5 ${STATUS_STYLE[r.status]}`}>
                          {t.admin[r.status]}
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {STATUSES.map((s) => (
                          <DropdownMenuItem key={s} data-testid={`set-${s}-${r.id}`} onClick={() => changeStatus(r.id, s)}>
                            {t.admin[s]}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                  <td className="p-4 text-end">
                    <button data-testid={`delete-${r.id}`} onClick={() => remove(r.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors duration-200">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
