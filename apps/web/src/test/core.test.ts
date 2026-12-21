import {
  SAMPLE_MRZ_STRINGS,
  checkPassportExpiry,
  formatMoney,
  formatPortTime,
  parseMrzTD3,
} from "@ferry-ui/core"
import { describe, expect, test } from "vitest"

describe("@ferry-ui/core domain utilities", () => {
  test("parses valid 2-line and 88-char single-line TD3 passport MRZ", () => {
    const parsed = parseMrzTD3(SAMPLE_MRZ_STRINGS.valid)
    expect(parsed.valid).toBe(true)
    expect(parsed.errors).toEqual([])
    expect(parsed.surname).toBe("PRATAMA")
    expect(parsed.givenNames).toBe("NADIA PUTRI")
    expect(parsed.documentNumber).toBe("C8429104")
    expect(parsed.nationality).toBe("IDN")
    expect(parsed.dateOfBirth).toBe("1994-06-15")
    expect(parsed.documentExpiry).toBe("2030-08-20")
    expect(parsed.sex).toBe("F")

    const singleLine = SAMPLE_MRZ_STRINGS.valid.replace(/\n/g, "")
    const fromSwipe = parseMrzTD3(singleLine)
    expect(fromSwipe.valid).toBe(true)
    expect(fromSwipe.documentNumber).toBe("C8429104")
  })

  test("rejects corrupted MRZ check digits", () => {
    const broken = SAMPLE_MRZ_STRINGS.valid.replace("C8429104", "C8429105")
    const parsed = parseMrzTD3(broken)
    expect(parsed.valid).toBe(false)
    expect(parsed.errors.some((e) => e.includes("Document number"))).toBe(true)
  })

  test("enforces two-tier cross-border passport validity barrier (6m 11d strict / 7m 16d NTL advisory)", () => {
    const validCheck = checkPassportExpiry("2030-08-20", "2026-12-22")
    expect(validCheck.status).toBe("valid")
    expect(validCheck.tier).toBe("valid")
    expect(validCheck.requiresOverride).toBe(false)
    expect(validCheck.requiresAdvisoryAck).toBe(false)

    // 2027-07-18 vs 2026-12-22 -> ~6m 26d (passes 6m 11d strict floor, inside 7m 16d NTL buffer)
    const advisoryCheck = checkPassportExpiry("2027-07-18", "2026-12-22")
    expect(advisoryCheck.status).toBe("warning")
    expect(advisoryCheck.tier).toBe("advisory_ntl")
    expect(advisoryCheck.requiresOverride).toBe(false)
    expect(advisoryCheck.requiresAdvisoryAck).toBe(true)

    const repatriationCheck = checkPassportExpiry("2027-07-18", "2026-12-22", {
      isOneWayReturningCitizen: true,
    })
    expect(repatriationCheck.tier).toBe("repatriation_exempt")
    expect(repatriationCheck.status).toBe("valid")

    const incompleteCheck = checkPassportExpiry("2030-08-20", "2026-12-22", {
      issueDate: "",
    })
    expect(incompleteCheck.tier).toBe("incomplete")

    const blockedCheck = checkPassportExpiry("2027-03-10", "2026-12-22")
    expect(blockedCheck.status).toBe("blocked")
    expect(blockedCheck.tier).toBe("strict_floor")
    expect(blockedCheck.requiresOverride).toBe(true)

    const expiredCheck = checkPassportExpiry("2026-09-01", "2026-12-22")
    expect(expiredCheck.status).toBe("expired")
    expect(expiredCheck.tier).toBe("expired")
    expect(expiredCheck.requiresOverride).toBe(true)
  })

  test("formats multi-currency fares and port-local times cleanly", () => {
    expect(formatMoney({ amount: 350000, currency: "IDR" }, "en-SG")).toContain(
      "350,000"
    )
    expect(formatMoney({ amount: 95, currency: "MYR" }, "en-SG")).toContain(
      "95.00"
    )
    expect(formatPortTime("2026-12-22T01:30:00Z", "Asia/Jakarta")).toBe("08:30")
    expect(formatPortTime("2026-12-22T01:30:00Z", "Asia/Kuala_Lumpur")).toBe(
      "09:30"
    )
  })
})
