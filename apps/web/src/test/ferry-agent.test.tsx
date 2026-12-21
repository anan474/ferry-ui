import { render, screen } from "@testing-library/react"
import { SAMPLE_MRZ_STRINGS } from "@ferry-ui/core"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, test } from "vitest"

import { App } from "@/App"
import { ThemeProvider } from "@/components/theme-provider"

let approveConfirm = false
const agent = createAgent({
  allow: (step) => !step.confirm || approveConfirm,
})

test("an agent can discover all controls, operate ferry workflows, and respect confirmation gates", async () => {
  approveConfirm = false
  render(
    <ThemeProvider defaultTheme="light">
      <App />
    </ThemeProvider>
  )

  const initialComponents = agent
    .snapshot()
    .filter(
      (entry) =>
        !entry.offPage &&
        entry.component !== "more" &&
        entry.component !== "closed"
    )

  for (const entry of initialComponents) {
    expect(
      entry.label,
      `${entry.component} ${entry.ref} has no accessible name`
    ).toBeTruthy()
  }

  const initialLabels = initialComponents.map((entry) => entry.label)
  for (const expected of [
    "Density mode",
    "Display currency",
    "Origin port",
    "Destination port",
    "Swap origin and destination ports",
  ]) {
    expect(
      initialLabels,
      `${expected} is missing from agent snapshot`
    ).toContain(expected)
  }

  // Switch density to Compact, currency to SGD, and swap ports via agent
  const bookingStep = await agent.act({
    steps: [
      { ref: "Density mode", action: "setValue", args: [["compact"]] },
      { ref: "Display currency", action: "setValue", args: [["SGD"]] },
      { ref: "Swap origin and destination ports", action: "press" },
    ],
  })
  expect(bookingStep.ok, bookingStep.error?.message).toBe(true)
  expect(screen.getAllByText("MYPTH → IDBTH").length).toBeGreaterThan(0)

  // Navigate to Passport MRZ Input story and enter a sub-6-month passport MRZ
  const mrzNavStep = await agent.act({
    steps: [{ ref: "Passport MRZ Input", action: "press" }],
  })
  expect(mrzNavStep.ok, mrzNavStep.error?.message).toBe(true)
  const mrzStep = await agent.act({
    steps: [
      {
        ref: "Passport MRZ swipe",
        action: "setValue",
        args: [SAMPLE_MRZ_STRINGS.subSixMonths],
      },
    ],
  })
  expect(mrzStep.ok, mrzStep.error?.message).toBe(true)
  expect(
    screen.getByText(/Manifest blocked: < 6m 11d passport validity/i)
  ).toBeTruthy()

  // Supervisor override must be refused without explicit human approval
  const refusedOverride = await agent.act({
    steps: [{ ref: "Supervisor override", action: "press" }],
  })
  expect(refusedOverride.ok).toBe(false)

  approveConfirm = true
  const approvedOverride = await agent.act({
    steps: [{ ref: "Supervisor override", action: "press" }],
  })
  expect(approvedOverride.ok, approvedOverride.error?.message).toBe(true)
  expect(screen.getByText(/Supervisory override active/i)).toBeTruthy()

  // Navigate to Gate Scan HUD story and verify duplicate scan override guard
  approveConfirm = false
  const terminalStep = await agent.act({
    steps: [
      { ref: "Gate Scan HUD", action: "press" },
      { ref: "Simulate duplicate scan", action: "press" },
    ],
  })
  expect(terminalStep.ok, terminalStep.error?.message).toBe(true)
  expect(screen.getByText("DUPLICATE SCAN")).toBeTruthy()

  const refusedGateOverride = await agent.act({
    steps: [{ ref: "Override gate hold", action: "press" }],
  })
  expect(refusedGateOverride.ok).toBe(false)

  approveConfirm = true
  const approvedGateOverride = await agent.act({
    steps: [{ ref: "Override gate hold", action: "press" }],
  })
  expect(approvedGateOverride.ok, approvedGateOverride.error?.message).toBe(true)
  expect(screen.getByText("SUPERVISOR OVERRIDE APPROVED")).toBeTruthy()
})
