import * as React from "react"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { cn } from "cn"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  MoreHorizontal,
  Plus,
  Search,
} from "lucide-react"

export interface ResourceRowAction {
  key: string
  label: string
  icon?: React.ReactNode
  variant?: "default" | "destructive"
  disabled?: boolean
  separatorBefore?: boolean
  onSelect: () => void
}

export interface ResourceDataTableLabels {
  searchPlaceholder?: string
  createLabel?: string
  actionsColumn?: string
  rowActionsMenu?: string
  emptyTitle?: string
  emptyDescription?: string
  loading?: string
  rowsPerPage?: string
  pageOf?: (page: number, totalPages: number) => string
  totalRows?: (count: number) => string
  firstPage?: string
  prevPage?: string
  nextPage?: string
  lastPage?: string
}

const DEFAULT_LABELS: Required<ResourceDataTableLabels> = {
  searchPlaceholder: "Search records...",
  createLabel: "Add new",
  actionsColumn: "Actions",
  rowActionsMenu: "Row actions",
  emptyTitle: "No records found",
  emptyDescription: "Try adjusting your search or filter criteria.",
  loading: "Loading records...",
  rowsPerPage: "Rows",
  pageOf: (page, total) => `Page ${page} of ${total}`,
  totalRows: (count) => `${count} total`,
  firstPage: "First page",
  prevPage: "Previous page",
  nextPage: "Next page",
  lastPage: "Last page",
}

export interface ResourceDataTableProps<TData> {
  /** Column definitions (TanStack Table v8) */
  columns: ColumnDef<TData, unknown>[]
  /** Current row dataset (full array for client mode, current page for server mode) */
  data: TData[]
  /** Stable row ID resolver */
  getRowId?: (row: TData, index: number) => string
  /** Optional loading indicator */
  isLoading?: boolean
  /** Optional custom search bar placeholder */
  searchPlaceholder?: string
  /** Controlled search string (required for server-side filtering) */
  searchValue?: string
  /** Called when the search input changes */
  onSearchChange?: (value: string) => void
  /** Hide the built-in search input */
  hideSearch?: boolean
  /** Optional custom filter controls placed beside the search input */
  toolbarFilters?: React.ReactNode
  /** Optional extra buttons placed beside the primary Create button */
  headerActions?: React.ReactNode
  /** Optional create button handler (shows "Add new" button when provided) */
  onCreate?: () => void
  /** Override create button text */
  createLabel?: string
  /** Standardized row action menu items */
  getRowActions?: (row: TData) => ResourceRowAction[]
  /** Enable server-side manual pagination */
  manualPagination?: boolean
  /** Enable server-side manual sorting */
  manualSorting?: boolean
  /** Enable server-side manual filtering */
  manualFiltering?: boolean
  /** Total row count (used with manualPagination) */
  rowCount?: number
  /** Controlled pagination state */
  pagination?: PaginationState
  /** Pagination change handler */
  onPaginationChange?: OnChangeFn<PaginationState>
  /** Available page sizes */
  pageSizeOptions?: number[]
  /** Controlled sorting state */
  sorting?: SortingState
  /** Sorting change handler */
  onSortingChange?: OnChangeFn<SortingState>
  /** CRUD shell presentation mode */
  crudMode?: "dialog" | "sheet"
  /** Whether the Create/Edit CRUD shell is open */
  crudOpen?: boolean
  /** Called when the CRUD shell opens or closes */
  onCrudOpenChange?: (open: boolean) => void
  /** CRUD shell title */
  crudTitle?: React.ReactNode
  /** CRUD shell description */
  crudDescription?: React.ReactNode
  /** CRUD shell body (consumer form content) */
  crudContent?: React.ReactNode
  /** CRUD shell optional footer */
  crudFooter?: React.ReactNode
  /** Optional i18n label overrides */
  labels?: ResourceDataTableLabels
  /** Optional wrapper className */
  className?: string
}

export function ResourceDataTable<TData>({
  columns,
  data,
  getRowId,
  isLoading = false,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  hideSearch = false,
  toolbarFilters,
  headerActions,
  onCreate,
  createLabel,
  getRowActions,
  manualPagination = false,
  manualSorting = false,
  manualFiltering = false,
  rowCount,
  pagination: controlledPagination,
  onPaginationChange,
  pageSizeOptions = [10, 20, 50],
  sorting: controlledSorting,
  onSortingChange,
  crudMode = "dialog",
  crudOpen = false,
  onCrudOpenChange,
  crudTitle,
  crudDescription,
  crudContent,
  crudFooter,
  labels,
  className,
}: ResourceDataTableProps<TData>) {
  const l = { ...DEFAULT_LABELS, ...labels }

  const [internalSearch, setInternalSearch] = React.useState("")
  const [internalSorting, setInternalSorting] = React.useState<SortingState>([])
  const [internalPagination, setInternalPagination] =
    React.useState<PaginationState>({
      pageIndex: 0,
      pageSize: pageSizeOptions[0] ?? 10,
    })

  const effectiveSearch = searchValue ?? internalSearch
  const effectiveSorting = controlledSorting ?? internalSorting
  const effectivePagination = controlledPagination ?? internalPagination

  const handleSearchChange = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value)
    } else {
      setInternalSearch(value)
    }
    if (!manualPagination) {
      table.setPageIndex(0)
    }
  }

  const allColumns = React.useMemo<ColumnDef<TData, unknown>[]>(() => {
    if (!getRowActions) return columns
    return [
      ...columns,
      {
        id: "__actions",
        header: () => <span className="sr-only">{l.actionsColumn}</span>,
        enableSorting: false,
        cell: ({ row }) => {
          const actions = getRowActions(row.original)
          if (actions.length === 0) return null
          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={l.rowActionsMenu}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto min-w-40">
                  {actions.map((action) => (
                    <React.Fragment key={action.key}>
                      {action.separatorBefore && <DropdownMenuSeparator />}
                      <DropdownMenuItem
                        disabled={action.disabled}
                        variant={
                          action.variant === "destructive"
                            ? "destructive"
                            : "default"
                        }
                        onClick={action.onSelect}
                      >
                        {action.icon && (
                          <span className="mr-2 shrink-0 [&_svg]:size-4">
                            {action.icon}
                          </span>
                        )}
                        {action.label}
                      </DropdownMenuItem>
                    </React.Fragment>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ]
  }, [columns, getRowActions, l.actionsColumn, l.rowActionsMenu])

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId,
    state: {
      sorting: effectiveSorting,
      pagination: effectivePagination,
      ...(manualFiltering ? {} : { globalFilter: effectiveSearch }),
    },
    manualPagination,
    manualSorting,
    manualFiltering,
    rowCount: manualPagination ? rowCount : undefined,
    onSortingChange: onSortingChange ?? setInternalSorting,
    onPaginationChange: onPaginationChange ?? setInternalPagination,
    onGlobalFilterChange: manualFiltering
      ? undefined
      : (value) => {
          const next = typeof value === "string" ? value : ""
          if (onSearchChange) onSearchChange(next)
          else setInternalSearch(next)
        },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getFilteredRowModel: manualFiltering ? undefined : getFilteredRowModel(),
    getPaginationRowModel: manualPagination
      ? undefined
      : getPaginationRowModel(),
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const pageCount = Math.max(1, table.getPageCount())
  const totalCount = manualPagination
    ? (rowCount ?? data.length)
    : table.getFilteredRowModel().rows.length

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {!hideSearch && (
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={effectiveSearch}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={searchPlaceholder ?? l.searchPlaceholder}
                aria-label={searchPlaceholder ?? l.searchPlaceholder}
                className="pl-8"
              />
            </div>
          )}
          {toolbarFilters}
        </div>
        <div className="flex items-center gap-2">
          {headerActions}
          {onCreate && (
            <Button size="sm" onClick={onCreate}>
              <Plus className="size-4" />
              {createLabel ?? l.createLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Table container */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        header.id === "__actions" && "w-12 text-right"
                      )}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="-ml-2 h-8 gap-1 px-2 font-medium"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {sorted === "asc" ? (
                            <ArrowUp className="size-3.5" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="size-3.5" />
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-50" />
                          )}
                        </Button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={allColumns.length}
                  className="h-28 text-center text-muted-foreground"
                >
                  <div className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    <span>{l.loading}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={allColumns.length}
                  className="h-28 text-center"
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm font-medium">{l.emptyTitle}</span>
                    <span className="text-xs text-muted-foreground">
                      {l.emptyDescription}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>{l.totalRows(totalCount)}</span>
          <div className="flex items-center gap-1.5">
            <span>{l.rowsPerPage}</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => {
                if (value) table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={l.rowsPerPage}
                className="w-18 border-border bg-card"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="tabular-nums">
            {l.pageOf(pageIndex + 1, pageCount)}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              aria-label={l.firstPage}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.setPageIndex(0)}
            >
              <ChevronsLeft className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              aria-label={l.prevPage}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              aria-label={l.nextPage}
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              aria-label={l.lastPage}
              disabled={!table.getCanNextPage()}
              onClick={() => table.setPageIndex(pageCount - 1)}
            >
              <ChevronsRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Configurable CRUD Shell: Dialog or Sheet */}
      {crudContent !== undefined &&
        onCrudOpenChange !== undefined &&
        (crudMode === "sheet" ? (
          <Sheet open={crudOpen} onOpenChange={onCrudOpenChange}>
            <SheetContent className="sm:max-w-lg">
              {(crudTitle || crudDescription) && (
                <SheetHeader>
                  {crudTitle && <SheetTitle>{crudTitle}</SheetTitle>}
                  {crudDescription && (
                    <SheetDescription>{crudDescription}</SheetDescription>
                  )}
                </SheetHeader>
              )}
              <div className="flex-1 overflow-y-auto px-4">{crudContent}</div>
              {crudFooter && <SheetFooter>{crudFooter}</SheetFooter>}
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog open={crudOpen} onOpenChange={onCrudOpenChange}>
            <DialogContent className="sm:max-w-lg">
              {(crudTitle || crudDescription) && (
                <DialogHeader>
                  {crudTitle && <DialogTitle>{crudTitle}</DialogTitle>}
                  {crudDescription && (
                    <DialogDescription>{crudDescription}</DialogDescription>
                  )}
                </DialogHeader>
              )}
              <div>{crudContent}</div>
              {crudFooter && <DialogFooter>{crudFooter}</DialogFooter>}
            </DialogContent>
          </Dialog>
        ))}
    </div>
  )
}
