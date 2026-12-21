import * as React from "react"
import type { TenantOperator, TenantTerminal } from "@ferry-ui/core/schemas"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Separator } from "@workspace/ui/components/separator"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"
import { cn } from "cn"
import {
  Anchor,
  Building2,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Ship,
  Sun,
  SunMedium,
  X,
} from "lucide-react"

export type SurfaceMode = "light" | "dark" | "glare"

export interface TerminalNavItem {
  key: string
  label: string
  icon?: React.ReactNode
  badge?: string | number
  disabled?: boolean
}

export interface TerminalNavSection {
  title: string
  items: TerminalNavItem[]
}

export interface TerminalAppShellLabels {
  allOperators?: string
  terminalLabel?: string
  operatorLabel?: string
  operatorLockedTitle?: string
  dirtyDialogTitle?: string
  dirtyDialogDescription?: string
  dirtyCancel?: string
  dirtyConfirm?: string
  openMenu?: string
  closeMenu?: string
  collapseSidebar?: string
  expandSidebar?: string
  surfaceLight?: string
  surfaceDark?: string
  surfaceGlare?: string
}

const DEFAULT_LABELS: Required<TerminalAppShellLabels> = {
  allOperators: "All Operators (Terminal Ops)",
  terminalLabel: "Active terminal",
  operatorLabel: "Active operator",
  operatorLockedTitle: "Operator locked to account scope",
  dirtyDialogTitle: "Unsaved changes",
  dirtyDialogDescription:
    "You have unsaved changes in the current workspace. Switching context will discard them.",
  dirtyCancel: "Stay here",
  dirtyConfirm: "Discard & switch",
  openMenu: "Open navigation menu",
  closeMenu: "Close navigation menu",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  surfaceLight: "Light",
  surfaceDark: "Dark",
  surfaceGlare: "Glare",
}

type PendingAction =
  | { type: "terminal"; id: string }
  | { type: "operator"; id: string | null }
  | { type: "nav"; key: string }

const ALL_OPERATORS_VALUE = "__all__"

export interface TerminalAppShellProps {
  /** Brand header slot inside the sidebar */
  brand?: React.ReactNode
  /** Sidebar navigation sections */
  navSections: TerminalNavSection[]
  /** Currently active nav item key */
  activeNavKey: string
  /** Called when a user selects a nav item (after dirty-draft confirmation if needed) */
  onNavSelect: (key: string) => void
  /** Optional custom wrapper for router links (e.g. React Router Link) */
  renderNavItem?: (
    item: TerminalNavItem,
    isActive: boolean,
    defaultButton: React.ReactNode
  ) => React.ReactNode
  /** Available physical terminals for the 2D switcher */
  terminals: TenantTerminal[]
  /** Active terminal ID */
  activeTerminalId: string
  /** Called when switching terminals */
  onTerminalChange: (terminalId: string) => void
  /** Available ferry operators (optional — omit for terminal-only views) */
  operators?: TenantOperator[]
  /** Active ferry operator ID, or null for "All Operators / Terminal Ops" */
  activeOperatorId?: string | null
  /** Called when switching ferry operators */
  onOperatorChange?: (operatorId: string | null) => void
  /** When true, operator displays as a read-only Badge instead of a Select */
  operatorLocked?: boolean
  /** When true, switching terminal/operator/nav prompts the discard confirm Dialog */
  isDirty?: boolean
  /** Optional controlled surface mode (Light / Dark / Glare) */
  surface?: SurfaceMode
  /** Called when surface mode toggles */
  onSurfaceChange?: (surface: SurfaceMode) => void
  /** Optional extra controls rendered in the top bar (right side) */
  headerActions?: React.ReactNode
  /** Optional footer slot at the bottom of the sidebar (e.g. user profile / logout) */
  sidebarFooter?: React.ReactNode
  /** Optional i18n label overrides */
  labels?: TerminalAppShellLabels
  /** Main workspace content */
  children: React.ReactNode
  /** Optional wrapper className */
  className?: string
}

export function TerminalAppShell({
  brand,
  navSections,
  activeNavKey,
  onNavSelect,
  renderNavItem,
  terminals,
  activeTerminalId,
  onTerminalChange,
  operators,
  activeOperatorId = null,
  onOperatorChange,
  operatorLocked = false,
  isDirty = false,
  surface = "light",
  onSurfaceChange,
  headerActions,
  sidebarFooter,
  labels,
  children,
  className,
}: TerminalAppShellProps) {
  const l = { ...DEFAULT_LABELS, ...labels }
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [collapsed, setCollapsed] = React.useState(false)
  const [pending, setPending] = React.useState<PendingAction | null>(null)

  const activeOperator = React.useMemo(
    () => operators?.find((op) => op.id === activeOperatorId) ?? null,
    [operators, activeOperatorId]
  )

  const executeAction = React.useCallback(
    (action: PendingAction) => {
      if (action.type === "terminal") onTerminalChange(action.id)
      if (action.type === "operator") onOperatorChange?.(action.id)
      if (action.type === "nav") {
        onNavSelect(action.key)
        setMobileOpen(false)
      }
    },
    [onNavSelect, onOperatorChange, onTerminalChange]
  )

  const requestAction = React.useCallback(
    (action: PendingAction) => {
      if (action.type === "terminal" && action.id === activeTerminalId) return
      if (action.type === "operator" && action.id === activeOperatorId) return
      if (action.type === "nav" && action.key === activeNavKey) {
        setMobileOpen(false)
        return
      }
      if (isDirty) {
        setPending(action)
      } else {
        executeAction(action)
      }
    },
    [activeNavKey, activeOperatorId, activeTerminalId, executeAction, isDirty]
  )

  const handleConfirmPending = () => {
    if (!pending) return
    const action = pending
    setPending(null)
    executeAction(action)
  }

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between gap-2 border-b border-border px-3">
        <div
          className={cn(
            "flex min-w-0 items-center gap-2 font-semibold tracking-tight",
            collapsed && !isMobile && "sr-only"
          )}
        >
          {brand ?? (
            <>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Anchor className="size-4" />
              </span>
              <span className="truncate text-sm">Terminal Ops</span>
            </>
          )}
        </div>
        {isMobile ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={l.closeMenu}
            onClick={() => setMobileOpen(false)}
          >
            <X className="size-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? l.expandSidebar : l.collapseSidebar}
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </Button>
        )}
      </div>

      <nav
        aria-label="Workspace navigation"
        className="flex-1 overflow-y-auto px-2 py-3"
      >
        <div className="flex flex-col gap-4">
          {navSections.map((section) => (
            <div key={section.title} className="flex flex-col gap-1">
              {(!collapsed || isMobile) && (
                <div className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const isActive = item.key === activeNavKey
                const defaultButton = (
                  <Button
                    key={item.key}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    disabled={item.disabled}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={item.label}
                    onClick={() =>
                      requestAction({ type: "nav", key: item.key })
                    }
                    className={cn(
                      "w-full justify-start gap-2 font-medium",
                      collapsed && !isMobile && "justify-center px-0"
                    )}
                  >
                    {item.icon && (
                      <span className="shrink-0 [&_svg]:size-4">
                        {item.icon}
                      </span>
                    )}
                    {(!collapsed || isMobile) && (
                      <>
                        <span className="truncate">{item.label}</span>
                        {item.badge !== undefined && (
                          <Badge
                            variant={isActive ? "secondary" : "outline"}
                            className="ml-auto px-1.5 py-0 text-[10px]"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Button>
                )
                return renderNavItem ? (
                  <React.Fragment key={item.key}>
                    {renderNavItem(item, isActive, defaultButton)}
                  </React.Fragment>
                ) : (
                  defaultButton
                )
              })}
            </div>
          ))}
        </div>
      </nav>

      {sidebarFooter && (!collapsed || isMobile) && (
        <div className="border-t border-border p-3">{sidebarFooter}</div>
      )}
    </div>
  )

  return (
    <div
      className={cn(
        "flex min-h-svh w-full bg-background text-foreground",
        surface === "dark" && "dark",
        surface === "glare" && "ferry-high-contrast",
        className
      )}
    >
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-card transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col",
          collapsed ? "w-14" : "w-64"
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label={l.closeMenu}
            className="fixed inset-0 bg-background/80 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-lg">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/95 px-3 py-2 backdrop-blur-xs lg:px-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={l.openMenu}
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-4" />
            </Button>

            {/* 2D Context Switcher: Terminal */}
            <div className="flex items-center gap-1.5">
              <Building2 className="size-4 shrink-0 text-muted-foreground" />
              <Select
                value={activeTerminalId}
                onValueChange={(value) => {
                  if (value) requestAction({ type: "terminal", id: value })
                }}
              >
                <SelectTrigger
                  size="sm"
                  aria-label={l.terminalLabel}
                  className="max-w-[230px] border-border bg-card font-medium"
                >
                  <SelectValue placeholder={l.terminalLabel} />
                </SelectTrigger>
                <SelectContent>
                  {terminals.map((terminal) => (
                    <SelectItem key={terminal.id} value={terminal.id}>
                      <span className="font-mono text-xs font-semibold">
                        {terminal.code}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        {terminal.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 2D Context Switcher: Operator */}
            {operators && operators.length > 0 && (
              <>
                <Separator orientation="vertical" className="hidden h-5 sm:block" />
                <div className="flex items-center gap-1.5">
                  <Ship className="size-4 shrink-0 text-muted-foreground" />
                  {operatorLocked ? (
                    <Badge
                      variant="secondary"
                      title={l.operatorLockedTitle}
                      className="gap-1.5 font-medium"
                    >
                      <span className="font-mono text-xs">
                        {activeOperator?.code ?? "—"}
                      </span>
                      <span>{activeOperator?.name ?? l.allOperators}</span>
                    </Badge>
                  ) : (
                    <Select
                      value={activeOperatorId ?? ALL_OPERATORS_VALUE}
                      onValueChange={(value) =>
                        requestAction({
                          type: "operator",
                          id: value === ALL_OPERATORS_VALUE ? null : (value ?? null),
                        })
                      }
                    >
                      <SelectTrigger
                        size="sm"
                        aria-label={l.operatorLabel}
                        className="max-w-[230px] border-border bg-card font-medium"
                      >
                        <SelectValue placeholder={l.operatorLabel} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ALL_OPERATORS_VALUE}>
                          {l.allOperators}
                        </SelectItem>
                        {operators.map((op) => (
                          <SelectItem key={op.id} value={op.id}>
                            <span className="font-mono text-xs font-semibold">
                              {op.code}
                            </span>{" "}
                            <span className="text-muted-foreground">
                              {op.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {headerActions}
            {onSurfaceChange && (
              <ToggleGroup
                aria-label="Surface mode"
                value={[surface]}
                onValueChange={(values) => {
                  const next = values[values.length - 1] as
                    | SurfaceMode
                    | undefined
                  if (next) onSurfaceChange(next)
                }}
              >
                <ToggleGroupItem value="light" size="sm" aria-label={l.surfaceLight}>
                  <Sun className="size-3.5" />
                  <span className="hidden sm:inline">{l.surfaceLight}</span>
                </ToggleGroupItem>
                <ToggleGroupItem value="dark" size="sm" aria-label={l.surfaceDark}>
                  <Moon className="size-3.5" />
                  <span className="hidden sm:inline">{l.surfaceDark}</span>
                </ToggleGroupItem>
                <ToggleGroupItem value="glare" size="sm" aria-label={l.surfaceGlare}>
                  <SunMedium className="size-3.5" />
                  <span className="hidden sm:inline">{l.surfaceGlare}</span>
                </ToggleGroupItem>
              </ToggleGroup>
            )}
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 lg:p-6">{children}</main>
      </div>

      {/* Dirty-draft guard confirmation dialog */}
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{l.dirtyDialogTitle}</DialogTitle>
            <DialogDescription>{l.dirtyDialogDescription}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>
              {l.dirtyCancel}
            </Button>
            <Button
              variant="destructive"
              data-agent-confirm="true"
              onClick={handleConfirmPending}
            >
              {l.dirtyConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
