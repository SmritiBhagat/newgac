import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api, formatApiError } from "../lib/api";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const emptyAsset = {
  tag: "", name: "", category_id: "", brand: "", model: "",
  serial_number: "", status: "available", purchase_date: "",
  purchase_cost: 0, warranty_expiry: "", notes: "", image_url: "",
};

export default function AssetForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const nav = useNavigate();
  const [form, setForm] = useState(emptyAsset);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data));
    if (editing) {
      api.get(`/assets/${id}`).then((r) => setForm({ ...emptyAsset, ...r.data }));
    }
  }, [id, editing]);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setErr("");
    const payload = { ...form, purchase_cost: Number(form.purchase_cost) || 0 };
    try {
      if (editing) {
        await api.put(`/assets/${id}`, payload);
        toast.success("Asset updated");
      } else {
        await api.post("/assets", payload);
        toast.success("Asset created");
      }
      nav("/assets");
    } catch (e) {
      setErr(formatApiError(e));
      toast.error("Save failed");
    }
    setLoading(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-3xl animate-fade-up" data-testid="asset-form-page">
      <Link to="/assets" className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 hover:text-brand mb-6">
        <ArrowLeft size={12}/> BACK
      </Link>
      <div className="font-mono text-[11px] text-brand tracking-widest mb-2">
        // {editing ? "EDIT ASSET" : "NEW ASSET"}
      </div>
      <h1 className="font-display font-black text-4xl tracking-tight mb-8">
        {editing ? form.name || "Edit asset" : "Register a device"}
      </h1>

      <form onSubmit={submit} className="space-y-5">
        <Row>
          <Field label="Asset Tag *" required>
            <input data-testid="input-tag" required value={form.tag} onChange={(e) => update("tag", e.target.value)}
              className="input" placeholder="LT-001"/>
          </Field>
          <Field label="Name *" required>
            <input data-testid="input-name" required value={form.name} onChange={(e) => update("name", e.target.value)}
              className="input" placeholder="MacBook Pro 14"/>
          </Field>
        </Row>

        <Row>
          <Field label="Category">
            <select data-testid="input-category" value={form.category_id || ""} onChange={(e) => update("category_id", e.target.value)}
              className="input">
              <option value="">— None —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select data-testid="input-status" value={form.status} onChange={(e) => update("status", e.target.value)}
              className="input">
              <option value="available">Available</option>
              <option value="assigned">Assigned</option>
              <option value="in_repair">In Repair</option>
              <option value="retired">Retired</option>
            </select>
          </Field>
        </Row>

        <Row>
          <Field label="Brand">
            <input data-testid="input-brand" value={form.brand} onChange={(e) => update("brand", e.target.value)} className="input" placeholder="Apple"/>
          </Field>
          <Field label="Model">
            <input data-testid="input-model" value={form.model} onChange={(e) => update("model", e.target.value)} className="input" placeholder="M3 Pro"/>
          </Field>
        </Row>

        <Row>
          <Field label="Serial Number">
            <input data-testid="input-serial" value={form.serial_number} onChange={(e) => update("serial_number", e.target.value)} className="input"/>
          </Field>
          <Field label="Purchase Cost ($)">
            <input data-testid="input-cost" type="number" step="0.01" value={form.purchase_cost} onChange={(e) => update("purchase_cost", e.target.value)} className="input"/>
          </Field>
        </Row>

        <Row>
          <Field label="Purchase Date">
            <input data-testid="input-purchase-date" type="date" value={form.purchase_date?.slice(0,10) || ""} onChange={(e) => update("purchase_date", e.target.value)} className="input"/>
          </Field>
          <Field label="Warranty Expiry">
            <input data-testid="input-warranty" type="date" value={form.warranty_expiry?.slice(0,10) || ""} onChange={(e) => update("warranty_expiry", e.target.value)} className="input"/>
          </Field>
        </Row>

        <Field label="Image URL (optional)">
          <input data-testid="input-image" value={form.image_url} onChange={(e) => update("image_url", e.target.value)} className="input" placeholder="https://…"/>
        </Field>

        <Field label="Notes">
          <textarea data-testid="input-notes" rows={4} value={form.notes} onChange={(e) => update("notes", e.target.value)} className="input"/>
        </Field>

        {err && <div className="border border-red-500/40 text-red-400 text-sm p-3 rounded-sm">{err}</div>}

        <div className="flex items-center gap-3 pt-2">
          <button
            data-testid="submit-asset"
            disabled={loading}
            className="bg-brand hover:bg-brand-hover text-black px-5 py-2.5 font-mono text-xs uppercase tracking-wider rounded-sm transition-colors duration-150 disabled:opacity-60">
            {loading ? "Saving…" : (editing ? "Save changes" : "Create asset")}
          </button>
          <Link to="/assets" className="text-xs font-mono text-zinc-500 hover:text-white uppercase tracking-wider">Cancel</Link>
        </div>
      </form>

      <style>{`.input{width:100%;background:transparent;border:1px solid hsl(var(--border));padding:0.6rem 0.75rem;font-size:0.875rem;border-radius:2px;color:#fff;outline:none}.input:focus{border-color:#FF5500}select.input{background:#0A0A0A}`}</style>
    </div>
  );
}

const Row = ({ children }) => <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>;
const Field = ({ label, children }) => (
  <label className="block">
    <div className="font-mono text-[10px] uppercase text-zinc-500 tracking-wider mb-2">{label}</div>
    {children}
  </label>
);
