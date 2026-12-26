"use client"

import * as React from "react"
import { cn } from "cn"
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  FileSpreadsheetIcon,
  UploadIcon,
} from "lucide-react"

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

export interface ManifestImportRowError {
  rowIndex: number
  field: string
  message: string
}

export interface ManifestImportPreviewRow {
  rowIndex: number
  fullName: string
  passportNo: string
  nationality?: string
  category?: string
  errors?: ManifestImportRowError[]
}

export interface ManifestImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  accept?: string
  fileName?: string | null
  rows: ManifestImportPreviewRow[]
  isParsing?: boolean
  isImporting?: boolean
  onFileSelected: (file: File) => void
  onConfirmImport: () => void
  onDownloadTemplate?: () => void
  className?: string
}

export function ManifestImportDialog({
  open,
  onOpenChange,
  title = "Import group manifest",
  description = "Upload an Excel or CSV passenger list to validate before check-in.",
  accept = ".xlsx,.xls,.csv",
  fileName,
  rows,
  isParsing = false,
  isImporting = false,
  onFileSelected,
  onConfirmImport,
  onDownloadTemplate,
  className,
}: ManifestImportDialogProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const { validCount, errorCount } = React.useMemo(() => {
    let valid = 0
    let invalid = 0
    for (const row of rows) {
      if (row.errors && row.errors.length > 0) invalid += 1
      else valid += 1
    }
    return { validCount: valid, errorCount: invalid }
  }, [rows])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="manifest-import-dialog"
        className={cn("sm:max-w-2xl", className)}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheetIcon className="size-5 text-muted-foreground" />
            <span>{title}</span>
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed bg-muted/30 p-3">
          <div className="flex min-w-0 items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) onFileSelected(file)
                event.target.value = ""
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isParsing}
              onClick={() => inputRef.current?.click()}
            >
              <UploadIcon className="size-4" />
              {isParsing ? "Parsing…" : "Choose file"}
            </Button>
            <span className="truncate font-mono text-xs text-muted-foreground">
              {fileName || "No file selected"}
            </span>
          </div>

          {onDownloadTemplate ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDownloadTemplate}
            >
              Download template
            </Button>
          ) : null}
        </div>

        {rows.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="secondary" className="gap-1">
                <CheckCircle2Icon className="size-3.5" />
                {validCount} valid
              </Badge>
              {errorCount > 0 ? (
                <Badge variant="destructive" className="gap-1">
                  <AlertCircleIcon className="size-3.5" />
                  {errorCount} with errors
                </Badge>
              ) : null}
            </div>

            <div className="max-h-72 overflow-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Passenger</TableHead>
                    <TableHead>Passport</TableHead>
                    <TableHead>Nat.</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const hasErrors = Boolean(row.errors?.length)
                    return (
                      <TableRow
                        key={`${row.rowIndex}-${row.passportNo}`}
                        className={cn(hasErrors && "bg-destructive/5")}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {row.rowIndex}
                        </TableCell>
                        <TableCell className="font-medium">
                          {row.fullName}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {row.passportNo}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {row.nationality ?? "—"}
                        </TableCell>
                        <TableCell className="text-xs">
                          {hasErrors ? (
                            <span className="font-medium text-destructive">
                              {row.errors!
                                .map((err) => `${err.field}: ${err.message}`)
                                .join("; ")}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Ready</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-agent-confirm="manifest-import"
            disabled={isImporting || validCount === 0}
            onClick={onConfirmImport}
          >
            {isImporting
              ? "Importing…"
              : `Import ${validCount} valid ${validCount === 1 ? "row" : "rows"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
