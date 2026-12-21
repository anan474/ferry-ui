import {
  SAMPLE_ADVANCE_BOOKING,
  SAMPLE_ADVANCE_BOOKING_PAX,
  SAMPLE_CHECKIN_RECORDS,
  SAMPLE_OCCUPANCY,
  createSampleVoyages,
} from "@ferry-ui/core"
import { render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import {
  BookingWorkspace,
  CheckinDesk,
  PrintManifestDialog,
} from "@workspace/ui/blocks"
import { describe, expect, test } from "vitest"

describe("Counter POS blocks", () => {
  test("CheckinDesk renders 9-metric barometer, unsynced banner, and filters rows", () => {
    const voyages = createSampleVoyages("MYR")
    render(
      <CheckinDesk
        date="2026-12-22"
        onDateChange={() => {}}
        voyages={voyages}
        selectedVoyageId={voyages[0]!.id}
        onVoyageChange={() => {}}
        occupancy={SAMPLE_OCCUPANCY}
        records={SAMPLE_CHECKIN_RECORDS}
        onResendAllUnsynced={() => {}}
        onOpenManifest={() => {}}
      />
    )

    expect(screen.getByText("Occupancy Barometer")).toBeTruthy()
    expect(screen.getByText("Turnstile sync pending")).toBeTruthy()
    expect(screen.getByText("PRATAMA / NADIA PUTRI")).toBeTruthy()

    const agent = createAgent()
    const unnamed = agent
      .snapshot()
      .filter(
        (entry) =>
          !entry.offPage &&
          entry.component !== "more" &&
          entry.component !== "closed" &&
          !entry.label
      )
    expect(unnamed).toEqual([])
  })

  test("BookingWorkspace renders operational header and switches tabs cleanly", async () => {
    render(
      <BookingWorkspace
        booking={SAMPLE_ADVANCE_BOOKING}
        passengers={SAMPLE_ADVANCE_BOOKING_PAX}
      />
    )

    expect(screen.getByText(SAMPLE_ADVANCE_BOOKING.bookingNo)).toBeTruthy()
    expect(screen.getByText("BLOCKED")).toBeTruthy()

    const agent = createAgent()
    const step = await agent.act({
      steps: [
        {
          ref: "Advance booking workspace sections",
          action: "setValue",
          args: ["Capacity"],
        },
      ],
    })
    expect(step.ok, step.error?.message).toBe(true)
    expect(screen.getByText("Allocated seats")).toBeTruthy()
  })

  test("PrintManifestDialog disables manifest print buttons until a voyage is selected", () => {
    const voyages = createSampleVoyages("MYR")

    const { rerender } = render(
      <PrintManifestDialog
        open
        onOpenChange={() => {}}
        date="2026-12-22"
        onDateChange={() => {}}
        voyages={voyages}
        selectedVoyageId=""
        onVoyageChange={() => {}}
      />
    )
    expect(
      (screen.getByRole("button", { name: /^Pre-Boarded$/i }) as HTMLButtonElement)
        .disabled
    ).toBe(true)
    expect(
      (screen.getByRole("button", { name: /Boarded Manifest/i }) as HTMLButtonElement)
        .disabled
    ).toBe(true)

    rerender(
      <PrintManifestDialog
        open
        onOpenChange={() => {}}
        date="2026-12-22"
        onDateChange={() => {}}
        voyages={voyages}
        selectedVoyageId={voyages[0]!.id}
        onVoyageChange={() => {}}
      />
    )
    expect(
      (screen.getByRole("button", { name: /^Pre-Boarded$/i }) as HTMLButtonElement)
        .disabled
    ).toBe(false)
    expect(
      (screen.getByRole("button", { name: /Boarded Manifest/i }) as HTMLButtonElement)
        .disabled
    ).toBe(false)
  })
})
