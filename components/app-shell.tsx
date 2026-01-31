"use client"

import React from "react"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Folder,
  Users,
  Calculator,
  Calendar,
  FileText,
  DollarSign,
  LogOut,
  Settings,
  ChevronLeft,
  Menu,
  MessageSquare,
  Home,
} from "lucide-react"
import Link from "next/link"

interface AppShellProps {
  children: React.ReactNode
  user?: {
    email?: string
    nome?: string
  }
}

const navigationItems = [
  {
    title: "Geral",
    href: "/geral",
    icon: Home,
    color: "bg-primary",
  },
  {
    title: "Recursos Humanos",
    href: "/rh",
    icon: Users,
    color: "bg-chart-2",
    children: [
      { title: "Funcionarios", href: "/rh/funcionarios", icon: Users },
      { title: "Folha de Pagamento", href: "/rh/folha", icon: Calculator },
      { title: "Eventos", href: "/rh/eventos", icon: Calendar },
    ],
  },
  {
    title: "Financas",
    href: "/financas",
    icon: DollarSign,
    color: "bg-chart-3",
    children: [
      { title: "Pagamentos", href: "/financas/pagamentos", icon: DollarSign },
    ],
  },
  {
    title: "Protocolo",
    href: "/protocolo",
    icon: FileText,
    color: "bg-chart-4",
  },
]

export function AppShell({ children, user }: AppShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const toggleExpand = (title: string) => {
    setExpandedItems(prev =>
      prev.includes(title)
        ? prev.filter(item => item !== title)
        : [...prev, title]
    )
  }

  const userInitials = user?.nome
    ? user.nome.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || "U"

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full flex-col border-r bg-sidebar transition-all duration-300",
          sidebarOpen ? "w-64" : "w-16"
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          {sidebarOpen && (
            <Link href="/geral" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-sidebar-primary">
                <span className="font-serif text-lg font-bold text-sidebar-primary-foreground">Ω</span>
              </div>
              <span className="font-semibold text-sidebar-foreground">Sistema Omega</span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2">
          {navigationItems.map((item) => (
            <div key={item.title} className="mb-1">
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent",
                  pathname === item.href && "bg-sidebar-accent",
                  !sidebarOpen && "justify-center px-2"
                )}
                onClick={() => {
                  if (item.children) {
                    toggleExpand(item.title)
                  } else {
                    router.push(item.href)
                  }
                }}
              >
                <div className={cn("flex h-6 w-6 items-center justify-center rounded", item.color)}>
                  <item.icon className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
                {sidebarOpen && <span>{item.title}</span>}
              </Button>
              
              {/* Sub-items */}
              {item.children && sidebarOpen && expandedItems.includes(item.title) && (
                <div className="ml-9 mt-1 space-y-1">
                  {item.children.map((child) => (
                    <Button
                      key={child.href}
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "w-full justify-start gap-2 text-sidebar-foreground/80 hover:bg-sidebar-accent",
                        pathname === child.href && "bg-sidebar-accent text-sidebar-foreground"
                      )}
                      onClick={() => router.push(child.href)}
                    >
                      <child.icon className="h-4 w-4" />
                      {child.title}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* AI Chat Button */}
        <div className="border-t border-sidebar-border p-2">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent",
              !sidebarOpen && "justify-center px-2"
            )}
            onClick={() => router.push("/chat")}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded bg-chart-5">
              <MessageSquare className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            {sidebarOpen && <span>Assistente IA</span>}
          </Button>
        </div>

        {/* User Menu */}
        <div className="border-t border-sidebar-border p-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent",
                  !sidebarOpen && "justify-center px-2"
                )}
              >
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="bg-sidebar-primary text-xs text-sidebar-primary-foreground">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                {sidebarOpen && (
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium">{user?.nome || "Usuario"}</p>
                    <p className="truncate text-xs text-sidebar-foreground/60">{user?.email}</p>
                  </div>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Minha conta</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/configuracoes")}>
                <Settings className="mr-2 h-4 w-4" />
                Configuracoes
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 transition-all duration-300",
          sidebarOpen ? "ml-64" : "ml-16"
        )}
      >
        {children}
      </main>
    </div>
  )
}
