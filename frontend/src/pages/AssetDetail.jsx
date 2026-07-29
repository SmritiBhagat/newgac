import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api, formatApiError } from "../lib/api";
import { StatusBadge } from "../components/StatusBadge";
import { ArrowLeft, Wrench, UserPlus, UserMinus, Pencil, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

export default function AssetDetail() {
  const { id } = useParams();
  const [asset, setAsset] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [maint, setMaint] = useState([]);
  const [assignEmp, setAssignEmp] = useState("");
  const [showMaint, setShowMaint] = useState(false);
  const [mForm, setMForm] = useState({ type: "repair", description: "", cost: 0, performed_by: "" });
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const load = async () => {
    try {
      const [a, m, e] = await Promise.all([
        api.get(`/assets/${id}`),
        api.get(`/assets/${id}/maintenance`),
        api.get("/employees"),
      ]);
      setAsset(a.data); setMaint(m.data); setEmployees(e.data);
    } catch (e) { setErr(formatApiError(e)); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  if (err) return <div className="p-8 text-red-400">{err}</div>;
  if (!asset) return <div className="p-8 font-mono text-zinc-500 text-sm">LOADING…</div>;

  const assign = async () => {
    if (!assignEmp) return;
    try {
      await api.post(`/assets/${id}/assign`, { employee_id: assignEmp });
      toast.success("Assigned"); setAssignEmp(""); load();
    } catch (e) { toast.error(formatApiError(e)); }
  };
  const checkin = async () => {
    try { await api.post(`/assets/${id}/checkin`); toast.success("Checked in"); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  };
  const delAsset = async () => {
    if (!window.confirm("Delete this asset permanently?")) return;
    try { await api.delete(`/assets/${id}`); toast.success("Deleted"); nav("/assets"); }
    catch (e) { toast.error(formatApiError(e)); }
  };
  const addMaint = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/assets/${id}/maintenance`, { ...mForm, cost: Number(mForm.cost) || 0 });
      setMForm({ type: "repair", description: "", cost: 0, performed_by: "" });
      setShowMaint(false); toast.success("Maintenance logged"); load();
    } catch (e) { toast.error(formatApiError(e)); }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fade-up" data-testid="asset-detail-page">
      <Link to="/assets" className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 hover:text-brand">
        <ArrowLeft size={12}/> BACK TO ASSETS
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: overview */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="font-mono text-brand text-xs tracking-widest mb-2">{asset.tag}</div>
              <h1 className="font-display font-black text-4xl tracking-tight">{asset.name}</h1>
              <div className="text-sm text-zinc-400 mt-1">{asset.brand} {asset.model}</div>
              <div className="mt-3"><StatusBadge status={asset.status}/></div>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Link to={`/assets/${id}/edit`} data-testid="edit-asset-btn"
                  className="inline-flex items-center gap-1 border border-border px-3 py-2 font-mono text-xs uppercase tracking-wider rounded-sm hover:border-brand transition-colors duration-150">
                  <Pencil size={12}/> Edit
                </Link>
                <button data-testid="delete-asset-btn" onClick={delAsset}
                  className="inline-flex items-center gap-1 border border-border px-3 py-2 font-mono text-xs uppercase tracking-wider rounded-sm hover:border-red-500 hover:text-red-400 transition-colors duration-150">
                  <Trash2 size={12}/> Delete
                </button>
              </div>
            )}
          </div>

          <div className="border border-border bg-surface rounded-sm">
            <div className="px-6 py-3 border-b border-border font-mono text-[10px] text-zinc-500 tracking-wider">SPECIFICATIONS</div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 p-6">
              <Info label="Serial number" value={asset.serial_number}/>
              <Info label="Category" value={asset.category?.name}/>
              <Info label="Purchase date" value={asset.purchase_date}/>
              <Info label="Purchase cost" value={asset.purchase_cost ? `$${Number(asset.purchase_cost).toLocaleString()}` : "—"}/>
              <Info label="Warranty expiry" value={asset.warranty_expiry}/>
              <Info label="Updated" value={new Date(asset.updated_at).toLocaleDateString()}/>
            </dl>
            {asset.notes && (
              <div className="border-t border-border p-6">
                <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-2">NOTES</div>
                <p className="text-sm text-zinc-300 whitespace-pre-wrap">{asset.notes}</p>
              </div>
            )}
          </div>

          {/* Maintenance timeline */}
          <div className="border border-border bg-surface rounded-sm">
            <div className="flex items-center justify-between px-6 py-3 border-b border-border">
              <div className="font-mono text-[10px] text-zinc-500 tracking-wider">MAINTENANCE HISTORY</div>
              {isAdmin && (
                <button data-testid="log-maintenance-btn" onClick={() => setShowMaint((v) => !v)}
                  className="text-xs font-mono text-brand hover:underline">+ Log entry</button>
              )}
            </div>
            {showMaint && (
              <form onSubmit={addMaint} className="p-6 border-b border-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={mForm.type} onChange={(e) => setMForm({...mForm, type: e.target.value})}
                  className="bg-ink border border-border px-3 py-2 text-sm rounded-sm">
                  <option value="repair">Repair</option>
                  <option value="inspection">Inspection</option>
                  <option value="upgrade">Upgrade</option>
                </select>
                <input type="number" step="0.01" placeholder="Cost" value={mForm.cost}
                  onChange={(e) => setMForm({...mForm, cost: e.target.value})}
                  className="bg-transparent border border-border px-3 py-2 text-sm rounded-sm"/>
                <input placeholder="Performed by" value={mForm.performed_by}
                  onChange={(e) => setMForm({...mForm, performed_by: e.target.value})}
                  className="bg-transparent border border-border px-3 py-2 text-sm rounded-sm"/>
                <input placeholder="Description" required value={mForm.description}
                  onChange={(e) => setMForm({...mForm, description: e.target.value})}
                  className="bg-transparent border border-border px-3 py-2 text-sm rounded-sm sm:col-span-2"/>
                <button data-testid="save-maintenance-btn" className="bg-brand text-black text-xs font-mono uppercase tracking-wider py-2 rounded-sm sm:col-span-2">
                  Save entry
                </button>
              </form>
            )}
            {maint.length === 0 && (
              <div className="p-6 text-center text-zinc-500 text-sm">No maintenance recorded.</div>
            )}
            {maint.map((m) => (
              <div key={m.id} className="flex gap-4 px-6 py-4 border-b border-border last:border-b-0">
                <div className="w-8 h-8 rounded-sm bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                  <Wrench size={14}/>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[10px] uppercase text-amber-400 tracking-wider">{m.type}</span>
                    <span className="text-sm">{m.description}</span>
                  </div>
                  <div className="text-xs text-zinc-500 mt-1">
                    {m.performed_by && <>By {m.performed_by} · </>}
                    ${Number(m.cost || 0).toLocaleString()} ·{" "}
                    {new Date(m.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: assignment */}
        <div className="space-y-4">
          <div className="border border-border bg-surface rounded-sm p-6">
            <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-4">ASSIGNMENT</div>
            {asset.assignee ? (
              <div>
                <div className="text-lg font-semibold">{asset.assignee.name}</div>
                <div className="text-xs text-zinc-500">{asset.assignee.email}</div>
                <div className="text-xs text-zinc-500">{asset.assignee.department}</div>
                {isAdmin && (
                  <button data-testid="checkin-btn" onClick={checkin}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 border border-border px-3 py-2 font-mono text-xs uppercase tracking-wider rounded-sm hover:border-brand transition-colors duration-150">
                    <UserMinus size={14}/> Check In
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div className="text-sm text-zinc-400 mb-4">This asset is unassigned.</div>
                {isAdmin && (
                  <div className="space-y-3">
                    <select data-testid="assign-select" value={assignEmp} onChange={(e) => setAssignEmp(e.target.value)}
                      className="w-full bg-ink border border-border px-3 py-2 text-sm rounded-sm">
                      <option value="">Choose employee…</option>
                      {employees.map((e) => <option key={e.id} value={e.id}>{e.name} · {e.department || e.email}</option>)}
                    </select>
                    <button data-testid="assign-btn" onClick={assign} disabled={!assignEmp}
                      className="w-full inline-flex items-center justify-center gap-2 bg-brand text-black px-3 py-2 font-mono text-xs uppercase tracking-wider rounded-sm hover:bg-brand-hover disabled:opacity-40 transition-colors duration-150">
                      <UserPlus size={14}/> Assign
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="border border-border bg-surface rounded-sm p-6">
            <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-3">PREVIEW</div>
            <div className="aspect-video border border-border rounded-sm overflow-hidden bg-ink flex items-center justify-center">
              {asset.image_url ? (
                <img src={asset.image_url} alt={asset.name} className="w-full h-full object-cover"/>
              ) : (
                <Package size={48} className="text-zinc-700"/>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Info = ({ label, value }) => (
  <div>
    <div className="font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-1">{label}</div>
    <div className="text-sm">{value || "—"}</div>
  </div>
);
