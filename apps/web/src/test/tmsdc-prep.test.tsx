import {
  SAMPLE_OPERATORS,
  SAMPLE_PORTS,
  SAMPLE_TERMINALS,
  type Port,
} from "@ferry-ui/core"
import type { ColumnDef } from "@tanstack/react-table"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ResourceDataTable } from "@workspace/ui/blocks"
import { TerminalAppShell } from "@workspace/ui/layouts"
import { describe, expect, it, vi } from "vitest"

const PORT_COLUMNS: ColumnDef<Port, unknown>[] = [
  { accessorKey: "code", header: "Code" },
  { accessorKey: "name", header: "Name" },
  { accessorKey: "city", header: "City" },
]

describe("TerminalAppShell", () => {
  it("renders read-only operator badge when operatorLocked is true", () => {
    render(
      <TerminalAppShell
        terminals={SAMPLE_TERMINALS}
        activeTerminalId={SAMPLE_TERMINALS[0]!.id}
        onTerminalChange={vi.fn()}
        operators={SAMPLE_OPERATORS}
        activeOperatorId={SAMPLE_OPERATORS[0]!.id}
        onOperatorChange={vi.fn()}
        operatorLocked
        activeNavKey="voyages"
        onNavSelect={vi.fn()}
        navSections={[
          {
            title: "Ops",
            items: [{ key: "voyages", label: "Voyages" }],
          },
        ]}
      >
        <div>Workspace Content</div>
      </TerminalAppShell>
    )

    expect(screen.getByText("Nusantara Fast Ferry")).toBeTruthy()
    expect(screen.getByText("Workspace Content")).toBeTruthy()
  })

  it("opens dirty-draft confirm Dialog before switching nav when isDirty is true", async () => {
    const user = userEvent.setup()
    const onNavSelect = vi.fn()

    render(
      <TerminalAppShell
        terminals={SAMPLE_TERMINALS}
        activeTerminalId={SAMPLE_TERMINALS[0]!.id}
        onTerminalChange={vi.fn()}
        isDirty
        activeNavKey="voyages"
        onNavSelect={onNavSelect}
        navSections={[
          {
            title: "Ops",
            items: [
              { key: "voyages", label: "Voyages" },
              { key: "ports", label: "Ports" },
            ],
          },
        ]}
      >
        <div>Form</div>
      </TerminalAppShell>
    )

    await user.click(screen.getByRole("button", { name: "Ports" }))
    expect(onNavSelect).not.toHaveBeenCalled()
    expect(screen.getByText("Unsaved changes")).toBeTruthy()

    const confirmBtn = screen.getByRole("button", { name: "Discard & switch" })
    expect(confirmBtn.getAttribute("data-agent-confirm")).toBe("true")

    await user.click(confirmBtn)
    await waitFor(() => {
      expect(onNavSelect).toHaveBeenCalledWith("ports")
    })
  })
})

describe("ResourceDataTable", () => {
  it("filters rows via search input and triggers CRUD create callback", async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn()

    render(
      <ResourceDataTable
        columns={PORT_COLUMNS}
        data={SAMPLE_PORTS}
        getRowId={(row) => row.code}
        onCreate={onCreate}
        createLabel="Add port"
      />
    )

    expect(screen.getByText("IDBTH")).toBeTruthy()
    expect(screen.getByText("MYPTH")).toBeTruthy()

    const search = screen.getByPlaceholderText("Search records...")
    await user.type(search, "Puteri")

    expect(screen.getByText("MYPTH")).toBeTruthy()
    expect(screen.queryByText("IDBTH")).toBeNull()

    await user.click(screen.getByRole("button", { name: "Add port" }))
    expect(onCreate).toHaveBeenCalledTimes(1)
  })
})
