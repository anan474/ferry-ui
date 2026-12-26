import {
  SAMPLE_BAGGAGE_TAG,
  SAMPLE_BERTHS,
  SAMPLE_BERTH_STAYS,
  SAMPLE_BUNKER_DRAFT,
  SAMPLE_DEPOSIT_ACCOUNT,
  SAMPLE_DEPOSIT_LEDGER,
  SAMPLE_PIDS_ROWS,
  SAMPLE_RECEIPT,
  SAMPLE_RETURN_CANDIDATES,
  SAMPLE_SHIFT_SUMMARY,
  SAMPLE_TENDERS,
} from "@ferry-ui/core"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
  AgentDepositLedgerCard,
  BerthTimelineBoard,
  BunkerMeterForm,
  DsrSummaryGrid,
  PaymentTenderPanel,
  PidsDisplayBoard,
  ReturnLegMatcherDialog,
} from "@workspace/ui/blocks"
import {
  BaggageTagLabel,
  ThermalReceipt80mm,
} from "@workspace/ui/components/ferry"
import { describe, expect, it, vi } from "vitest"

describe("Phase 2 — Payments, Receipt & DSR", () => {
  it("PaymentTenderPanel settles balanced split tenders and guards Void/Refund", async () => {
    const user = userEvent.setup()
    const onSettle = vi.fn()
    const onVoidRefund = vi.fn()

    render(
      <PaymentTenderPanel
        orderNo="ORD-1"
        totalDue={{ amount: 152.5, currency: "MYR" }}
        allocations={SAMPLE_TENDERS}
        agentDepositAvailable={{ amount: 50, currency: "MYR" }}
        onSettle={onSettle}
        onVoidRefund={onVoidRefund}
      />
    )

    const settleBtn = screen.getByRole("button", { name: "Settle payment" })
    expect(settleBtn.getAttribute("data-agent-confirm")).toBe("true")
    expect(settleBtn.hasAttribute("disabled")).toBe(false)

    await user.click(settleBtn)
    expect(onSettle).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole("button", { name: "Void / Refund" }))
    await user.type(
      screen.getByLabelText("Reason"),
      "Duplicate counter charge"
    )
    const confirmVoid = screen.getByRole("button", { name: "Confirm void" })
    expect(confirmVoid.getAttribute("data-agent-confirm")).toBe("true")
    await user.click(confirmVoid)
    await waitFor(() => {
      expect(onVoidRefund).toHaveBeenCalledWith(
        expect.objectContaining({
          orderNo: "ORD-1",
          action: "void",
          reason: "Duplicate counter charge",
        })
      )
    })
  })

  it("PaymentTenderPanel blocks settle when agent deposit is insufficient", () => {
    render(
      <PaymentTenderPanel
        orderNo="ORD-2"
        totalDue={{ amount: 200, currency: "MYR" }}
        allocations={[
          {
            id: "dep-1",
            tender: "agent_deposit",
            amount: { amount: 200, currency: "MYR" },
          },
        ]}
        agentDepositAvailable={{ amount: 100, currency: "MYR" }}
        onSettle={vi.fn()}
      />
    )

    expect(screen.getByText("Insufficient agent deposit balance")).toBeTruthy()
    expect(
      screen
        .getByRole("button", { name: "Settle payment" })
        .hasAttribute("disabled")
    ).toBe(true)
  })

  it("ThermalReceipt80mm renders e-invoice QR and watermark", () => {
    render(
      <ThermalReceipt80mm
        receipt={{ ...SAMPLE_RECEIPT, watermark: "REPRINT" }}
      />
    )

    expect(screen.getByText("*** REPRINT ***")).toBeTruthy()
    expect(
      screen.getByRole("img", { name: /E-invoice QR MYINV/ })
    ).toBeTruthy()
  })

  it("DsrSummaryGrid renders multi-currency KPIs and close-shift confirm dialog", async () => {
    const user = userEvent.setup()
    const onCloseShift = vi.fn()

    render(
      <DsrSummaryGrid
        shift={SAMPLE_SHIFT_SUMMARY}
        onCloseShift={onCloseShift}
      />
    )

    expect(screen.getByText("MYR")).toBeTruthy()
    expect(screen.getByText("SGD")).toBeTruthy()
    expect(screen.getByText("BALANCED")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Close shift" }))
    const confirm = screen.getByRole("button", { name: "Confirm close shift" })
    expect(confirm.getAttribute("data-agent-confirm")).toBe("true")
    await user.click(confirm)
    expect(onCloseShift).toHaveBeenCalledWith(SAMPLE_SHIFT_SUMMARY.shiftId)
  })
})

describe("Phase 3 — Deposit Ledger & Return Matcher", () => {
  it("AgentDepositLedgerCard shows low-balance warning and filters entries", async () => {
    const user = userEvent.setup()
    render(
      <AgentDepositLedgerCard
        account={SAMPLE_DEPOSIT_ACCOUNT}
        entries={SAMPLE_DEPOSIT_LEDGER}
      />
    )

    expect(screen.getByText("Low balance")).toBeTruthy()
    await user.type(screen.getByLabelText("Filter ledger entries"), "Maybank")
    expect(screen.getByText("TT-20261220-882")).toBeTruthy()
    expect(screen.queryByText("ORD-261222-00809")).toBeNull()
  })

  it("ReturnLegMatcherDialog disables ineligible legs and confirms eligible match", async () => {
    const user = userEvent.setup()
    const onConfirmMatch = vi.fn()

    render(
      <ReturnLegMatcherDialog
        open
        onOpenChange={vi.fn()}
        candidates={SAMPLE_RETURN_CANDIDATES}
        onConfirmMatch={onConfirmMatch}
      />
    )

    const confirmBtn = screen.getByRole("button", {
      name: /Confirm match \(ARET\)/,
    })
    expect(confirmBtn.getAttribute("data-agent-confirm")).toBe("true")
    expect(confirmBtn.hasAttribute("disabled")).toBe(true)

    const expiredBtn = screen
      .getByText("TKT-260901-00084")
      .closest("button") as HTMLButtonElement
    expect(expiredBtn.disabled).toBe(true)

    await user.click(screen.getByRole("button", { name: /ATRET/ }))
    const eligibleBtn = screen
      .getByText("TKT-261215-00219")
      .closest("button") as HTMLButtonElement
    await user.click(eligibleBtn)
    await user.click(
      screen.getByRole("button", { name: /Confirm match \(ATRET\)/ })
    )

    expect(onConfirmMatch).toHaveBeenCalledWith(
      expect.objectContaining({ ticketNo: "TKT-261215-00219" }),
      "ATRET"
    )
  })
})

describe("Phase 4 — Berth, Bunker, Baggage & PIDS", () => {
  it("BerthTimelineBoard auto-detects overlapping berth conflicts", () => {
    render(
      <BerthTimelineBoard
        berths={SAMPLE_BERTHS}
        stays={SAMPLE_BERTH_STAYS}
        windowStartIso="2026-12-21T22:00:00Z"
        timezone="Asia/Kuala_Lumpur"
      />
    )

    expect(screen.getByText(/overlapping/)).toBeTruthy()
  })

  it("BunkerMeterForm computes net volume and blocks invalid meter readings", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <BunkerMeterForm
        initialDraft={SAMPLE_BUNKER_DRAFT}
        onSubmit={onSubmit}
      />
    )

    expect(screen.getByText("2,500 L")).toBeTruthy()
    const submitBtn = screen.getByRole("button", { name: "Record delivery" })
    expect(submitBtn.getAttribute("data-agent-confirm")).toBe("true")

    await user.click(submitBtn)
    expect(onSubmit).toHaveBeenCalledWith(
      SAMPLE_BUNKER_DRAFT,
      expect.objectContaining({ netVolume: 2500, totalAmount: 7875 })
    )

    const endInput = screen.getByLabelText("Meter end")
    await user.clear(endInput)
    await user.type(endInput, "100")
    expect(
      screen.getByText("End meter reading must be greater than start reading.")
    ).toBeTruthy()
    expect(submitBtn.hasAttribute("disabled")).toBe(true)
  })

  it("BaggageTagLabel renders 58mm width class, piece info, excess fee, and QR", () => {
    const { container } = render(
      <BaggageTagLabel tag={SAMPLE_BAGGAGE_TAG} paperWidth="58mm" />
    )

    expect(container.querySelector(".ferry-ticket-58mm")).toBeTruthy()
    expect(screen.getByText("1 of 3")).toBeTruthy()
    expect(screen.getByText("24.5 kg")).toBeTruthy()
    expect(screen.getByText("EXCESS FEE")).toBeTruthy()
    expect(
      screen.getByRole("img", { name: /Baggage QR BAG-261222-00418-1/ })
    ).toBeTruthy()
  })

  it("PidsDisplayBoard displays port-local clock, mode switching, pagination, and ticker", async () => {
    const user = userEvent.setup()
    render(
      <PidsDisplayBoard
        terminalName="Puteri Harbour"
        terminalCode="MYPTH"
        timezone="Asia/Kuala_Lumpur"
        rows={SAMPLE_PIDS_ROWS}
        pageSize={4}
        rotateIntervalMs={0}
        nowIso="2026-12-22T01:28:15Z"
        announcement="Boarding now at Gate B2."
      />
    )

    expect(screen.getByText("09:28:15")).toBeTruthy()
    expect(screen.getByText("Page 1 / 2")).toBeTruthy()
    expect(screen.getByText("Boarding now at Gate B2.")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Arrivals" }))
    expect(screen.getByText("ARRIVALS")).toBeTruthy()
    expect(screen.getByText("NS-203")).toBeTruthy()
  })
})
