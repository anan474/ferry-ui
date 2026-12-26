import type {
  Money,
  MrzParseResult,
  PassportExpiryCheck,
  PassportExpiryOptions,
} from "../schemas"

const MRZ_WEIGHTS = [7, 3, 1] as const

function mrzCharValue(char: string): number {
  if (char === "<") return 0
  const code = char.charCodeAt(0)
  if (code >= 48 && code <= 57) return code - 48
  if (code >= 65 && code <= 90) return code - 55
  return 0
}

export function computeMrzCheckDigit(input: string): string {
  let sum = 0
  for (let i = 0; i < input.length; i++) {
    sum += mrzCharValue(input[i]!) * MRZ_WEIGHTS[i % 3]!
  }
  return String(sum % 10)
}

function parseMrzDate(yymmdd: string, kind: "dob" | "expiry"): string | null {
  if (!/^\d{6}$/.test(yymmdd)) return null
  const yy = Number(yymmdd.slice(0, 2))
  const mm = Number(yymmdd.slice(2, 4))
  const dd = Number(yymmdd.slice(4, 6))
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null

  const currentYearTwoDigit = new Date().getUTCFullYear() % 100
  const century =
    kind === "dob"
      ? yy > currentYearTwoDigit
        ? 1900
        : 2000
      : yy >= 80
        ? 1900
        : 2000

  const year = century + yy
  return `${year}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`
}

/**
 * Parses an ICAO 9303 TD3 passport Machine Readable Zone (2 lines x 44 chars).
 * Accepts either two newline-separated lines or a single 88-character swipe string.
 */
export function parseMrzTD3(rawInput: string): MrzParseResult {
  const cleanedLines = rawInput
    .toUpperCase()
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, ""))
    .filter(Boolean)

  let line1 = ""
  let line2 = ""

  if (cleanedLines.length >= 2) {
    line1 = cleanedLines[0]!
    line2 = cleanedLines[1]!
  } else if (cleanedLines.length === 1 && cleanedLines[0]!.length >= 88) {
    line1 = cleanedLines[0]!.slice(0, 44)
    line2 = cleanedLines[0]!.slice(44, 88)
  } else {
    return {
      valid: false,
      errors: ["Expected 2 lines of 44 characters (ICAO TD3 passport MRZ)."],
    }
  }

  const errors: string[] = []
  if (line1.length !== 44) {
    errors.push(`Line 1 must be 44 characters (received ${line1.length}).`)
  }
  if (line2.length !== 44) {
    errors.push(`Line 2 must be 44 characters (received ${line2.length}).`)
  }
  if (!line1.startsWith("P")) {
    errors.push("Line 1 must start with 'P' for passport TD3 documents.")
  }

  if (errors.length > 0) {
    return { valid: false, errors, rawLine1: line1, rawLine2: line2 }
  }

  const issuingCountry = line1.slice(2, 5).replace(/</g, "")
  const nameSection = line1.slice(5)
  const [rawSurname = "", rawGiven = ""] = nameSection.split("<<")
  const surname = rawSurname.replace(/<+/g, " ").trim()
  const givenNames = rawGiven.replace(/<+/g, " ").trim()

  const rawDocNumber = line2.slice(0, 9)
  const docCheckDigit = line2.slice(9, 10)
  const nationality = line2.slice(10, 13).replace(/</g, "")
  const rawDob = line2.slice(13, 19)
  const dobCheckDigit = line2.slice(19, 20)
  const rawSex = line2.slice(20, 21)
  const rawExpiry = line2.slice(21, 27)
  const expiryCheckDigit = line2.slice(27, 28)

  if (computeMrzCheckDigit(rawDocNumber) !== docCheckDigit) {
    errors.push("Document number check digit failed.")
  }
  if (computeMrzCheckDigit(rawDob) !== dobCheckDigit) {
    errors.push("Date of birth check digit failed.")
  }
  if (computeMrzCheckDigit(rawExpiry) !== expiryCheckDigit) {
    errors.push("Expiry date check digit failed.")
  }

  const dateOfBirth = parseMrzDate(rawDob, "dob")
  const documentExpiry = parseMrzDate(rawExpiry, "expiry")
  if (!dateOfBirth) errors.push("Invalid date of birth in MRZ.")
  if (!documentExpiry) errors.push("Invalid expiry date in MRZ.")

  const sex: "M" | "F" | "X" =
    rawSex === "M" ? "M" : rawSex === "F" ? "F" : "X"

  return {
    valid: errors.length === 0,
    errors,
    documentType: "passport",
    issuingCountry,
    surname,
    givenNames,
    documentNumber: rawDocNumber.replace(/</g, ""),
    nationality,
    dateOfBirth: dateOfBirth ?? undefined,
    sex,
    documentExpiry: documentExpiry ?? undefined,
    rawLine1: line1,
    rawLine2: line2,
  }
}

function addMonthsAndDays(base: Date, months: number, days: number): Date {
  const result = new Date(base)
  result.setUTCMonth(result.getUTCMonth() + months)
  result.setUTCDate(result.getUTCDate() + days)
  return result
}

/**
 * Evaluates cross-border passport validity against the sailing date using
 * a battle-tested two-tier model:
 * - Expired: expiry <= travelDate
 * - Strict Floor (default 6m 11d): blocked; Supervisor/Admin override required
 * - Advisory NTL Buffer (default 7m 16d): warning; staff acknowledgment required
 * - Repatriation Exempt: one-way returning citizen allowed inside buffer
 * - Incomplete: issueDate explicitly missing (empty string or null)
 */
export function checkPassportExpiry(
  expiryIsoDate: string,
  travelIsoDate: string,
  minMonthsOrOptions: number | PassportExpiryOptions = {}
): PassportExpiryCheck {
  const options: PassportExpiryOptions =
    typeof minMonthsOrOptions === "number"
      ? {
          strictMonths: minMonthsOrOptions,
          strictDays: 0,
          advisoryMonths: minMonthsOrOptions + 1,
          advisoryDays: 0,
        }
      : minMonthsOrOptions

  const strictMonths = options.strictMonths ?? 6
  const strictDays = options.strictDays ?? 11
  const advisoryMonths = options.advisoryMonths ?? 7
  const advisoryDays = options.advisoryDays ?? 16

  const expiry = new Date(`${expiryIsoDate.slice(0, 10)}T00:00:00Z`)
  const travel = new Date(`${travelIsoDate.slice(0, 10)}T00:00:00Z`)
  const msPerDay = 86_400_000
  const daysRemaining = Math.floor((expiry.getTime() - travel.getTime()) / msPerDay)
  const monthsRemaining = Number((daysRemaining / 30.4375).toFixed(1))

  if (daysRemaining <= 0) {
    return {
      status: "expired",
      tier: "expired",
      monthsRemaining,
      daysRemaining,
      requiresOverride: true,
      requiresAdvisoryAck: false,
    }
  }

  if (options.issueDate !== undefined && !options.issueDate) {
    return {
      status: "warning",
      tier: "incomplete",
      monthsRemaining,
      daysRemaining,
      requiresOverride: false,
      requiresAdvisoryAck: false,
    }
  }

  const strictThreshold = addMonthsAndDays(travel, strictMonths, strictDays)
  const advisoryThreshold = addMonthsAndDays(travel, advisoryMonths, advisoryDays)

  if (
    options.isOneWayReturningCitizen &&
    expiry.getTime() < advisoryThreshold.getTime()
  ) {
    return {
      status: "valid",
      tier: "repatriation_exempt",
      monthsRemaining,
      daysRemaining,
      requiresOverride: false,
      requiresAdvisoryAck: false,
    }
  }

  if (expiry.getTime() < strictThreshold.getTime()) {
    return {
      status: "blocked",
      tier: "strict_floor",
      monthsRemaining,
      daysRemaining,
      requiresOverride: true,
      requiresAdvisoryAck: false,
    }
  }

  if (expiry.getTime() < advisoryThreshold.getTime()) {
    return {
      status: "warning",
      tier: "advisory_ntl",
      monthsRemaining,
      daysRemaining,
      requiresOverride: false,
      requiresAdvisoryAck: true,
    }
  }

  return {
    status: "valid",
    tier: "valid",
    monthsRemaining,
    daysRemaining,
    requiresOverride: false,
    requiresAdvisoryAck: false,
  }
}

export function formatMoney(
  money: Money,
  locale = "en-SG"
): string {
  const zeroDecimalCurrencies = new Set(["IDR", "JPY", "KRW", "VND"])
  const fractionDigits = zeroDecimalCurrencies.has(money.currency) ? 0 : 2
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: money.currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(money.amount)
  } catch {
    return `${money.currency} ${money.amount.toFixed(fractionDigits)}`
  }
}

export function formatPortTime(
  isoTimestamp: string,
  timezone: string,
  locale = "en-GB"
): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: timezone,
    }).format(new Date(isoTimestamp))
  } catch {
    return isoTimestamp.slice(11, 16)
  }
}

export function formatPortDateTime(
  isoTimestamp: string,
  timezone: string,
  locale = "en-GB"
): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: timezone,
    }).format(new Date(isoTimestamp))
  } catch {
    return isoTimestamp.slice(0, 16).replace("T", " ")
  }
}

/**
 * Generates a deterministic monochrome QR-style matrix suitable for
 * thermal ticket, receipt, and baggage tag previews.
 */
export function buildQrMatrix(payload: string, size = 21): boolean[] {
  let hash = 2166136261
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const cells: boolean[] = new Array(size * size).fill(false)
  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7
    const inTopRight = r < 7 && c >= size - 7
    const inBottomLeft = r >= size - 7 && c < 7
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null

    const lr = r >= size - 7 ? r - (size - 7) : r
    const lc = c >= size - 7 ? c - (size - 7) : c
    const onOuter = lr === 0 || lr === 6 || lc === 0 || lc === 6
    const inCenter = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4
    return onOuter || inCenter
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finder = isFinder(r, c)
      if (finder !== null) {
        cells[r * size + c] = finder
        continue
      }
      hash ^= (r * 31 + c * 17) & 0xff
      hash = Math.imul(hash, 16777619)
      cells[r * size + c] = (hash & 1) === 1
    }
  }
  return cells
}
