import { Bell, Menu, Moon, Search, Settings, Sun, LogOut, User } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useTheme } from "@/hooks/use-theme"

interface NavbarProps {
  onOpenMobileMenu: () => void
  pageTitle: string
}

export function Navbar({ onOpenMobileMenu, pageTitle }: NavbarProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 md:px-6">
      <button
        onClick={onOpenMobileMenu}
        className="rounded-md p-2 text-muted-foreground hover:bg-hover md:hidden"
      >
        <Menu className="size-5" />
      </button>

      <h1 className="hidden text-base font-semibold text-foreground md:block">{pageTitle}</h1>

      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar..." className="w-44 pl-9 md:w-64" />
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-hover hover:text-foreground">
              <Bell className="size-[18px]" />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Notificações</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={toggleTheme}
              aria-label="Alternar tema"
              className="relative flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
            >
              <Sun className="size-[18px] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute size-[18px] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </button>
          </TooltipTrigger>
          <TooltipContent>{theme === "light" ? "Modo escuro" : "Modo claro"}</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary outline-none transition-colors hover:bg-primary/20">
            PP
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Pet Piriguá</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User /> Perfil
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Configurações
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
