import { useEffect, useState } from "react";
import { api, formatApiError } from "../lib/api";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

const empty = { name: "", email: "", department: "", position: "", avatar_url: "" };

export default function Employees() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const load = () => api.get("/employees").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditingId(null); setShowForm(true); };
  const openEdit = (e) => { setForm(e); setEditingId(e.id); setShowForm(true); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/employees/${editingId}`, form);
      else await api.post("/employees", form);
      toast.success(editingId ? "Employee updated" : "Employee added");
      setShowForm(false); setEditingId(null); setForm(empty); load();
    } catch (e) { setErr(formatApiError(e)); toast.error(formatApiError(e)); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this employee? Their assigned assets will return to inventory.")) return;
    try { await api.delete(`/employees/${id}`); toast.success("Deleted"); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 animate-fade-up" data-testid="employees-page">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] text-brand tracking-widest mb-2">// TEAM</div>
          <h1 className="font-display font-black text-4xl tracking-tight">Employees</h1>
          <p className="text-sm text-zinc-400 mt-1">{items.length} member{items.length===1?"":"s"}</p>
        </div>
        {isAdmin && (
          <button data-testid="add-employee-btn" onClick={openNew}
            className="inline-flex items-center gap-2 bg-brand hover:bg-brand-hover text-black px-4 py-2.5 font-mono text-xs uppercase tracking-wider rounded-sm transition-colors duration-150">
            <Plus size={14}/> New Employee
          </button>
        )}
      </div>

      {showForm && (
        <div className="border border-border bg-surface rounded-sm p-6 relative">
          <button onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-zinc-500 hover:text-white"><X size={16}/></button>
          <div className="font-mono text-[10px] text-zinc-500 tracking-wider mb-4">
            {editingId ? "EDIT EMPLOYEE" : "NEW EMPLOYEE"}
          </div>
          <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Name *" val={form.name} onChange={(v) => setForm({...form, name: v})} required testid="emp-name"/>
            <Input label="Email *" val={form.email} onChange={(v) => setForm({...form, email: v})} required type="email" testid="emp-email"/>
            <Input label="Department" val={form.department} onChange={(v) => setForm({...form, department: v})} testid="emp-dept"/>
            <Input label="Position" val={form.position} onChange={(v) => setForm({...form, position: v})} testid="emp-position"/>
            <Input label="Avatar URL" val={form.avatar_url} onChange={(v) => setForm({...form, avatar_url: v})} testid="emp-avatar" className="md:col-span-2"/>
            {err && <div className="text-red-400 text-sm md:col-span-2">{err}</div>}
            <div className="md:col-span-2 flex items-center gap-3">
              <button data-testid="save-employee-btn" className="bg-brand hover:bg-brand-hover text-black px-4 py-2 font-mono text-xs uppercase tracking-wider rounded-sm">
                {editingId ? "Save changes" : "Create"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((e) => (
          <div key={e.id} className="border border-border bg-surface rounded-sm p-5 hover:border-brand transition-colors duration-150">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-sm border border-border bg-ink flex items-center justify-center shrink-0 overflow-hidden">
                {e.avatar_url
                  ? <img src={e.avatar_url} alt="" className="w-full h-full object-cover"/>
                  : <span className="font-mono text-brand text-sm">{e.name?.[0]?.toUpperCase() || "?"}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{e.name}</div>
                <div className="text-xs text-zinc-500 truncate">{e.email}</div>
                <div className="text-xs text-zinc-400 mt-1">{e.position} {e.department && `· ${e.department}`}</div>
              </div>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                <button onClick={() => openEdit(e)} data-testid={`edit-emp-${e.id}`}
                  className="inline-flex items-center gap-1 text-xs font-mono uppercase text-zinc-400 hover:text-brand"><Pencil size={12}/> Edit</button>
                <button onClick={() => del(e.id)} data-testid={`delete-emp-${e.id}`}
                  className="inline-flex items-center gap-1 text-xs font-mono uppercase text-zinc-400 hover:text-red-400"><Trash2 size={12}/> Delete</button>
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <div className="col-span-full border border-border bg-surface p-10 text-center text-sm text-zinc-500 rounded-sm">
            No employees yet.
          </div>
        )}
      </div>
    </div>
  );
}

function Input({ label, val, onChange, required, type = "text", testid, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <div className="font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">{label}</div>
      <input
        data-testid={testid}
        value={val || ""}
        required={required}
        type={type}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border border-border px-3 py-2 text-sm rounded-sm focus:border-brand outline-none"
      />
    </label>
  );
}
