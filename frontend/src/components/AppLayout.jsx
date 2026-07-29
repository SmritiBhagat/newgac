import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard, Boxes, Users, Tags, LineChart, LogOut, Cpu, Menu, X
} from "lucide-react";
import { useState } from "react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, testid: "nav-dashboard" },
  { to: "/assets",    label: "Assets",    icon: Boxes,           testid: "nav-assets" },
  { to: "/employees", label: "Employees", icon: Users,           testid: "nav-employees" },
  { to: "/categories",label: "Categories",icon: Tags,            testid: "nav-categories" },
  { to: "/reports",   label: "Reports",   icon: LineChart,       testid: "nav-reports" },
];

function SidebarInner({ onNavigate }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav("/login");
  };

  return (
    <aside className="w-64 shrink-0 border-r border-border bg-ink flex flex-col h-full">
      <div className="px-5 py-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand text-black flex items-center justify-center rounded-sm">
            <Cpu size={18} strokeWidth={2.5}/>
          </div>
          <div>
            <div className="font-display font-black text-sm tracking-tight leading-none">ASSET/OPS</div>
            <div className="font-mono text-[10px] text-zinc-500 mt-1">v1.0 · IT INVENTORY</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {NAV.map(({ to, label, icon: Icon, testid }) => (
          <NavLink
            key={to}
            to={to}
            data-testid={testid}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors duration-150 border-l-2 ${
                isActive
                  ? "bg-surface text-white border-brand"
                  : "text-zinc-400 border-transparent hover:bg-surface hover:text-white"
              }`
            }
          >
            <Icon size={16} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-4">
        <div className="mb-3">
          <div className="text-xs text-zinc-400 truncate">{user?.name}</div>
          <div className="text-[10px] font-mono text-zinc-600 uppercase">{user?.role}</div>
        </div>
        <button
          data-testid="logout-btn"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 border border-border text-zinc-400 hover:text-white hover:border-brand text-xs uppercase tracking-wider font-mono rounded-sm transition-colors duration-150"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>
    </aside>
  );
}

export function AppLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-ink text-white flex">
      {/* Desktop sidebar */}
      <div className="hidden md:flex sticky top-0 h-screen">
        <SidebarInner />
      </div>

      {/* Mobile sidebar */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div className="relative z-50 h-full">
            <SidebarInner onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-ink sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand text-black flex items-center justify-center rounded-sm">
              <Cpu size={14} strokeWidth={2.5} />
            </div>
            <div className="font-display font-black text-sm">ASSET/OPS</div>
          </div>
          <button
            data-testid="mobile-menu-btn"
            onClick={() => setOpen((v) => !v)}
            className="p-2 border border-border rounded-sm"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
