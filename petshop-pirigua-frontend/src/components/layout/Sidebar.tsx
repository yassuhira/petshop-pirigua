import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  BarChart3,
  PawPrint,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react"
import { NavLink } from "react-router-dom"

import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/estoque", label: "Estoque", icon: Warehouse },
  { to: "/vendas", label: "Vendas", icon: ShoppingCart },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
]

interface SidebarProps {
  collapsed: boolean
  onToggleCollapsed: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

function SidebarContent({ collapsed }: { collapsed: boolean }) {
  return (
    <>
      <div className={cn("flex items-center gap-2 px-4 py-5", collapsed && "justify-center px-0")}>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <PawPrint className="size-5" />
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">Pet Piriguá</p>
            <p className="text-xs text-muted-foreground">Gestão</p>
          </div>
        )}
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-hover hover:text-foreground",
              )
            }
          >
            <Icon className="size-[18px] shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Desktop */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-border bg-surface py-2 transition-[width] duration-200 md:flex",
          collapsed ? "w-[76px]" : "w-60",
        )}
      >
        <SidebarContent collapsed={collapsed} />
        <button
          onClick={onToggleCollapsed}
          className="mx-3 mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
        >
          {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          {!collapsed && <span>Recolher</span>}
        </button>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onCloseMobile} />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col border-r border-border bg-surface py-2">
            <SidebarContent collapsed={false} />
            <button
              onClick={onCloseMobile}
              className="absolute right-3 top-5 rounded-md p-1.5 text-muted-foreground hover:bg-hover"
            >
              <X className="size-4" />
            </button>
          </aside>
        </div>
      )}
    </>
  )
}
