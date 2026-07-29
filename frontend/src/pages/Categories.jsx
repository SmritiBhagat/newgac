import { useEffect, useState } from "react";
import { api, formatApiError } from "../lib/api";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

export default function Categories() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const load = () => api.get("/categories").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try { await api.post("/categories", { name: name.trim() }); toast.success("Added"); setName(""); load(); }
    catch (e) { setErr(formatApiError(e)); toast.error(formatApiError(e)); }
  };
  const del = async (id) => {
    if (!window.confirm("Delete category?")) return;
    try { await api.delete(`/categories/${id}`); toast.success("Deleted"); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 animate-fade-up" data-testid="categories-page">
      <div>
        <div className="font-mono text-[11px] text-brand tracking-widest mb-2">// TAXONOMY</div>
        <h1 className="font-display font-black text-4xl tracking-tight">Categories</h1>
        <p className="text-sm text-zinc-400 mt-1">Group assets by hardware type</p>
      </div>

      {isAdmin && (
        <form onSubmit={add} className="flex items-center gap-3 border border-border bg-surface p-4 rounded-sm">
          <input
            data-testid="category-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Docking Station"
            className="flex-1 bg-transparent border border-border px-3 py-2 text-sm rounded-sm focus:border-brand outline-none"/>
          <button data-testid="add-category-btn"
            className="inline-flex items-center gap-2 bg-brand hover:bg-brand-hover text-black px-4 py-2 font-mono text-xs uppercase tracking-wider rounded-sm">
            <Plus size={14}/> Add
          </button>
        </form>
      )}
      {err && <div className="text-red-400 text-sm">{err}</div>}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map((c) => (
          <div key={c.id} className="border border-border bg-surface p-4 rounded-sm flex items-center justify-between hover:border-brand transition-colors duration-150">
            <div>
              <div className="text-sm">{c.name}</div>
              <div className="font-mono text-[10px] text-zinc-500 mt-1">#{c.id.slice(0,6)}</div>
            </div>
            {isAdmin && (
              <button onClick={() => del(c.id)} data-testid={`del-cat-${c.id}`}
                className="text-zinc-500 hover:text-red-400 transition-colors duration-150">
                <Trash2 size={14}/>
              </button>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <div className="col-span-full text-sm text-zinc-500 border border-border bg-surface p-8 text-center rounded-sm">
            No categories.
          </div>
        )}
      </div>
    </div>
  );
}
