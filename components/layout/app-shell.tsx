"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"

type SidebarItem = {
  label: string
  href: string
  icon?: string
  description?: string
}

type SidebarSection = {
  id: string
  title: string
  items: SidebarItem[]
}

const SIDEBAR_STORAGE_KEY = "gkli:cobranca:sidebar:v13"
const GROUPS_STORAGE_KEY = "gkli:cobranca:sidebar-groups:v2"

const cockpitItem: SidebarItem = {
  label: "Cockpit operacional",
  href: "/app/cockpit",
  icon: "cockpit",
  description: "Fila, prioridades e próximos passos",
}

const sections: SidebarSection[] = [
  {
    id: "operacional",
    title: "Base Operacional",
    items: [
      { label: "Entrada", href: "/app", icon: "home" },
      { label: "Cobranças", href: "/app/cobrancas", icon: "money" },
      { label: "Acordos", href: "/app/acordos", icon: "handshake" },
      { label: "Lotes", href: "/app/lotes", icon: "layers" },
    ],
  },
  {
    id: "mensageria",
    title: "Mensageria e Régua",
    items: [
      { label: "Mensageria", href: "/app/mensageria", icon: "message" },
      { label: "Templates", href: "/app/mensageria/templates", icon: "template" },
      { label: "Régua cobrança", href: "/app/regua-cobranca", icon: "nodes" },
      { label: "Régua acordo", href: "/app/regua-acordo", icon: "repeat" },
      { label: "Logs", href: "/app/mensageria/log", icon: "log" },
      { label: "Saneamento", href: "/app/mensageria/saneamento", icon: "shield" },
    ],
  },
  {
    id: "cadastro",
    title: "Base Cadastral",
    items: [
      { label: "Condomínios", href: "/app/condominios", icon: "building" },
      { label: "Unidades", href: "/app/unidades", icon: "door" },
      { label: "Importações", href: "/app/importacoes", icon: "upload" },
      { label: "Conversão de relatório", href: "/app/conversao-relatorio", icon: "document" },
    ],
  },
  {
    id: "gestao",
    title: "Gestão",
    items: [
      { label: "Dashboard", href: "/app/dashboard", icon: "dashboard" },
      { label: "Funil operacional", href: "/app/dashboard/funil", icon: "funnel" },
      { label: "Carteiras × Usuários", href: "/app/carteiras-usuarios", icon: "users" },
      { label: "Cockpit de carteira", href: "/app/dashboard/carteiras", icon: "briefcase" },
      { label: "Central analítica", href: "/app/analitica", icon: "chart" },
    ],
  },
  {
    id: "inteligencia",
    title: "Inteligência",
    items: [
      { label: "Assistente IA", href: "/app/ia", icon: "bot" },
      { label: "Inteligência operacional", href: "/app/inteligencia", icon: "spark" },
      { label: "Automações", href: "/app/automacoes", icon: "gear" },
      { label: "Agente automático", href: "/app/agente-automatico", icon: "robot" },
    ],
  },
]

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ")
}

function getIcon(icon?: string) {
  switch (icon) {
    case "cockpit":
      return "◆"
    case "home":
      return "⌂"
    case "money":
      return "$"
    case "handshake":
      return "↔"
    case "layers":
      return "▦"
    case "message":
      return "✉"
    case "template":
      return "◫"
    case "nodes":
      return "◎"
    case "repeat":
      return "↻"
    case "log":
      return "≡"
    case "shield":
      return "◇"
    case "building":
      return "▣"
    case "door":
      return "▤"
    case "upload":
      return "↑"
    case "document":
      return "◫"
    case "dashboard":
      return "◢"
    case "funnel":
      return "▽"
    case "users":
      return "◌"
    case "briefcase":
      return "▧"
    case "chart":
      return "▰"
    case "bot":
      return "◉"
    case "spark":
      return "✦"
    case "gear":
      return "⚙"
    case "robot":
      return "⬢"
    default:
      return "•"
  }
}

function safeParseGroups(value: string | null) {
  if (!value) return []

  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : []
  } catch {
    return []
  }
}

function isItemActive(pathname: string, href: string) {
  if (href === "/app") {
    return pathname === "/app"
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

type AppShellUser = {
  id: string
  email?: string | null
  nome?: string | null
  perfil?: string | null
}

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode
  user?: AppShellUser
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const savedSidebar = window.localStorage.getItem(SIDEBAR_STORAGE_KEY)
    const savedGroups = window.localStorage.getItem(GROUPS_STORAGE_KEY)

    if (savedSidebar === "collapsed") {
      setCollapsed(true)
    }

    setCollapsedGroups(safeParseGroups(savedGroups))
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "collapsed" : "expanded")
  }, [collapsed, mounted])

  useEffect(() => {
    if (!mounted) return
    window.localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(collapsedGroups))
  }, [collapsedGroups, mounted])

  useEffect(() => {
    const activeGroup = sections.find((section) =>
      section.items.some((item) => isItemActive(pathname, item.href)),
    )

    if (!activeGroup) return

    setCollapsedGroups((current) => current.filter((groupId) => groupId !== activeGroup.id))
  }, [pathname])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace("/login")
    router.refresh()
  }

  function toggleGroup(sectionId: string) {
    setCollapsedGroups((current) => {
      if (current.includes(sectionId)) {
        return current.filter((groupId) => groupId !== sectionId)
      }

      return [...current, sectionId]
    })
  }

  function renderItem(item: SidebarItem) {
    const active = isItemActive(pathname, item.href)

    return (
      <Link
        key={item.href}
        href={item.href}
        title={collapsed ? item.label : undefined}
        className={cn(
          "group relative flex items-center rounded-[18px] py-2.5 text-sm transition duration-150",
          collapsed ? "justify-center px-0" : "gap-3 px-3",
          active
            ? "bg-white text-slate-950 shadow-[0_10px_24px_rgba(15,23,42,0.07)] ring-1 ring-slate-200 before:absolute before:left-0 before:top-1/2 before:h-7 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-[#04799a]"
            : "text-slate-600 hover:bg-white/80 hover:text-slate-950 hover:shadow-sm hover:ring-1 hover:ring-slate-200/70",
        )}
      >
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[13px] transition",
            active
              ? "bg-[#e8f6fb] text-[#04799a]"
              : "bg-slate-100 text-slate-500 group-hover:bg-[#edf8fb] group-hover:text-[#04799a]",
          )}
        >
          {getIcon(item.icon)}
        </span>

        {!collapsed && <span className="min-w-0 truncate font-medium">{item.label}</span>}
      </Link>
    )
  }

  return (
    <div className="flex min-h-screen bg-[var(--gkli-background)]">
      <aside
        className={cn(
          "sticky top-0 h-screen shrink-0 overflow-hidden border-r border-slate-200/80 bg-[#f7f9fb] transition-[width] duration-200 ease-in-out",
          collapsed ? "w-[84px]" : "w-[286px]",
        )}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-slate-200/80 px-4 py-4">
            <div className={cn("flex items-center gap-3", collapsed ? "justify-center" : "justify-between")}>
              <Link
                href="/app"
                className={cn("flex min-w-0 items-center gap-3 rounded-2xl transition hover:opacity-90", collapsed && "justify-center")}
                title="GKLI Cobrança"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] bg-gradient-to-br from-[#0580a3] via-[#04799a] to-[#055b73] text-xs font-semibold text-white shadow-[0_14px_28px_rgba(0,105,136,0.28)] ring-1 ring-white/40">
                  GK
                </span>

                {!collapsed && (
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.30em] text-slate-400">
                      GKLI
                    </span>
                    <span className="block truncate text-[19px] font-semibold tracking-tight text-slate-950">
                      Cobrança
                    </span>
                    <span className="block truncate text-[11px] font-medium text-slate-500">
                      Plataforma operacional
                    </span>
                  </span>
                )}
              </Link>

              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white text-sm text-slate-400 shadow-sm ring-1 ring-slate-200 transition hover:text-[#04799a]"
                  aria-label="Recolher menu"
                >
                  ‹
                </button>
              )}
            </div>

            {collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                className="mx-auto mt-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-sm text-slate-500 shadow-sm ring-1 ring-slate-200 transition hover:text-[#04799a]"
                aria-label="Expandir menu"
              >
                ›
              </button>
            )}
          </div>

          <div className="border-b border-slate-200/80 px-3 py-4">
            <Link
              href={cockpitItem.href}
              title={collapsed ? cockpitItem.label : undefined}
              className={cn(
                "group flex items-center rounded-[22px] bg-gradient-to-br from-[#066f8f] via-[#04799a] to-[#045a70] text-white shadow-[0_16px_34px_rgba(0,105,136,0.25)] ring-1 ring-white/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_42px_rgba(0,105,136,0.32)]",
                collapsed ? "mx-auto h-12 w-12 justify-center" : "gap-3 px-4 py-3.5",
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[13px] ring-1 ring-white/15">
                {getIcon(cockpitItem.icon)}
              </span>

              {!collapsed && (
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold leading-5 text-white">
                    {cockpitItem.label}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-white/85">
                    {cockpitItem.description}
                  </span>
                </span>
              )}
            </Link>
          </div>

          <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
            <div className="space-y-4">
              {sections.map((section) => {
                const groupCollapsed = collapsedGroups.includes(section.id)
                const groupActive = section.items.some((item) => isItemActive(pathname, item.href))

                return (
                  <section key={section.id} className="space-y-2">
                    {!collapsed && (
                      <button
                        type="button"
                        onClick={() => toggleGroup(section.id)}
                        className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left transition hover:bg-white/70"
                      >
                        <span
                          className={cn(
                            "truncate text-[11px] font-semibold uppercase tracking-[0.28em]",
                            groupActive ? "text-[#04799a]" : "text-slate-400",
                          )}
                        >
                          {section.title}
                        </span>

                        <span
                          className={cn(
                            "text-xs text-slate-400 transition-transform",
                            groupCollapsed ? "-rotate-90" : "rotate-0",
                          )}
                        >
                          ⌄
                        </span>
                      </button>
                    )}

                    {(!groupCollapsed || collapsed) && (
                      <div className="space-y-1">
                        {section.items.map((item) => renderItem(item))}
                      </div>
                    )}
                  </section>
                )
              })}
            </div>
          </nav>

          <div className="border-t border-slate-200/80 p-3">
            {!collapsed ? (
              <div className="rounded-[22px] bg-white px-3 py-3 shadow-sm ring-1 ring-slate-200/80">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-950 text-[12px] font-semibold text-white shadow-sm">
                    {(user?.nome || user?.email || "GK").slice(0, 1).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-slate-900">
                      {user?.nome || "Usuário"}
                    </div>
                    <div className="truncate text-[11px] font-medium text-slate-500">
                      {user?.email || "Sessão ativa"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#04799a]/30 hover:bg-[#e8f6fb] hover:text-[#04799a]"
                  >
                    Sair
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 text-xs font-semibold text-white shadow-sm">
                  {(user?.nome || user?.email || "GK").slice(0, 1).toUpperCase()}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] font-semibold text-slate-500 shadow-sm transition hover:border-[#04799a]/30 hover:bg-[#e8f6fb] hover:text-[#04799a]"
                  aria-label="Sair"
                  title="Sair"
                >
                  ↗
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1480px] p-6">{children}</div>
      </main>
    </div>
  )
}
