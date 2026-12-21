import type {
  AdvanceBookingPaxRow,
  AdvanceBookingSummary,
  BoardingPass,
  CheckinRecord,
  CurrencyCode,
  FareBreakdown,
  GateScanResult,
  OccupancyMetrics,
  Port,
  TenantOperator,
  TenantTerminal,
  TravelClearanceState,
  Voyage,
} from "../schemas"
import { computeMrzCheckDigit } from "../utils"

export const SAMPLE_PORTS: Port[] = [
  {
    code: "IDBTH",
    name: "Batam Centre",
    terminal: "International Ferry Terminal",
    city: "Batam",
    countryCode: "ID",
    timezone: "Asia/Jakarta",
  },
  {
    code: "MYPTH",
    name: "Puteri Harbour",
    terminal: "International Ferry Terminal",
    city: "Iskandar Puteri",
    countryCode: "MY",
    timezone: "Asia/Kuala_Lumpur",
  },
  {
    code: "SGXHF",
    name: "HarbourFront",
    terminal: "Singapore Cruise Centre",
    city: "Singapore",
    countryCode: "SG",
    timezone: "Asia/Singapore",
  },
  {
    code: "MYDSU",
    name: "Desaru Coast",
    terminal: "Desaru Ferry Terminal",
    city: "Desaru",
    countryCode: "MY",
    timezone: "Asia/Kuala_Lumpur",
  },
  {
    code: "IDTBK",
    name: "Tanjung Balai Karimun",
    terminal: "Domestic & International Pier",
    city: "Karimun",
    countryCode: "ID",
    timezone: "Asia/Jakarta",
  },
]

const CURRENCY_RATE_FROM_MYR: Record<string, number> = {
  MYR: 1,
  SGD: 0.31,
  IDR: 3650,
}

function convertFromMyr(amountMyr: number, currency: CurrencyCode): number {
  const rate = CURRENCY_RATE_FROM_MYR[currency] ?? 1
  const converted = amountMyr * rate
  return currency === "IDR" ? Math.round(converted / 1000) * 1000 : Math.round(converted * 100) / 100
}

export function createSampleVoyages(currency: CurrencyCode = "MYR"): Voyage[] {
  const batam = SAMPLE_PORTS[0]!
  const puteri = SAMPLE_PORTS[1]!
  const harbourFront = SAMPLE_PORTS[2]!
  const desaru = SAMPLE_PORTS[3]!

  return [
    {
      id: "voy-101",
      voyageNumber: "NS-204",
      operatorName: "Nusantara Fast Ferry",
      vesselName: "MV Nusantara Jet 3",
      origin: batam,
      destination: puteri,
      departureTime: "2026-12-22T01:30:00Z",
      arrivalTime: "2026-12-22T03:00:00Z",
      durationMinutes: 90,
      gate: "Gate B2",
      status: "boarding",
      assignedSeating: false,
      cabins: [
        {
          id: "eco",
          name: "Economy",
          available: 38,
          capacity: 180,
          fare: { amount: convertFromMyr(95, currency), currency },
        },
        {
          id: "exec",
          name: "Executive Deck",
          available: 6,
          capacity: 32,
          fare: { amount: convertFromMyr(145, currency), currency },
        },
      ],
    },
    {
      id: "voy-102",
      voyageNumber: "NS-208",
      operatorName: "Nusantara Fast Ferry",
      vesselName: "MV Straits Voyager",
      origin: batam,
      destination: puteri,
      departureTime: "2026-12-22T03:45:00Z",
      arrivalTime: "2026-12-22T05:15:00Z",
      durationMinutes: 90,
      gate: "Gate B4",
      status: "scheduled",
      assignedSeating: true,
      cabins: [
        {
          id: "eco",
          name: "Economy",
          available: 112,
          capacity: 200,
          fare: { amount: convertFromMyr(95, currency), currency },
        },
        {
          id: "vip",
          name: "VIP Lounge",
          available: 12,
          capacity: 20,
          fare: { amount: convertFromMyr(190, currency), currency },
        },
      ],
    },
    {
      id: "voy-103",
      voyageNumber: "SE-412",
      operatorName: "Straits Express",
      vesselName: "MV Horizon Catamaran",
      origin: puteri,
      destination: batam,
      departureTime: "2026-12-22T02:15:00Z",
      arrivalTime: "2026-12-22T03:45:00Z",
      durationMinutes: 90,
      gate: "Gate A1",
      status: "final_call",
      assignedSeating: false,
      cabins: [
        {
          id: "eco",
          name: "Economy",
          available: 4,
          capacity: 160,
          fare: { amount: convertFromMyr(105, currency), currency },
        },
      ],
    },
    {
      id: "voy-104",
      voyageNumber: "SE-510",
      operatorName: "Straits Express",
      vesselName: "MV Desaru Link",
      origin: harbourFront,
      destination: desaru,
      departureTime: "2026-12-22T04:30:00Z",
      arrivalTime: "2026-12-22T06:00:00Z",
      durationMinutes: 90,
      gate: "Gate C1",
      status: "delayed",
      delayMinutes: 25,
      assignedSeating: true,
      cabins: [
        {
          id: "eco",
          name: "Standard",
          available: 64,
          capacity: 180,
          fare: { amount: convertFromMyr(130, currency), currency },
        },
      ],
    },
  ]
}

export function createSampleFareBreakdown(
  currency: CurrencyCode = "MYR"
): FareBreakdown {
  const base = convertFromMyr(165, currency)
  const originTax = convertFromMyr(25, currency)
  const insurance = convertFromMyr(8, currency)
  const escrowTax = convertFromMyr(32, currency)

  return {
    ticketType: "two_way_all_in",
    items: [
      {
        id: "base",
        label: "Adult Two-Way Open Return (ATWA)",
        kind: "base_fare",
        quantity: 1,
        amount: { amount: base, currency },
      },
      {
        id: "port-tax-out",
        label: "Departure Seaport Tax (IDBTH)",
        kind: "seaport_tax",
        amount: { amount: originTax, currency },
      },
      {
        id: "insurance",
        label: "Mandatory Maritime Passenger Insurance",
        kind: "insurance",
        amount: { amount: insurance, currency },
      },
      {
        id: "return-tax-escrow",
        label: "Return Port Tax Escrow (MYPTH)",
        kind: "escrow_return_tax",
        amount: { amount: escrowTax, currency },
        note: "Held in multi-currency escrow until return check-in",
      },
    ],
    total: {
      amount: base + originTax + insurance + escrowTax,
      currency,
    },
  }
}

function buildValidTD3(params: {
  issuingCountry: string
  surname: string
  givenNames: string
  docNumber: string
  nationality: string
  dob: string
  sex: "M" | "F" | "X"
  expiry: string
}): string {
  const nameField = `${params.surname.toUpperCase()}<<${params.givenNames
    .toUpperCase()
    .replace(/\s+/g, "<")}`.padEnd(39, "<").slice(0, 39)
  const line1 = `P<${params.issuingCountry.toUpperCase().slice(0, 3)}${nameField}`

  const doc = params.docNumber.toUpperCase().padEnd(9, "<").slice(0, 9)
  const docCd = computeMrzCheckDigit(doc)
  const dobCd = computeMrzCheckDigit(params.dob)
  const expCd = computeMrzCheckDigit(params.expiry)
  const optional = "<<<<<<<<<<<<<<"
  const optCd = computeMrzCheckDigit(optional)
  const compositeCd = computeMrzCheckDigit(
    `${doc}${docCd}${params.dob}${dobCd}${params.expiry}${expCd}${optional}${optCd}`
  )
  const line2 = `${doc}${docCd}${params.nationality.toUpperCase().slice(0, 3)}${params.dob}${dobCd}${params.sex}${params.expiry}${expCd}${optional}${optCd}${compositeCd}`
  return `${line1}\n${line2}`
}

export const SAMPLE_MRZ_STRINGS = {
  /** Valid passport (> 3 years remaining from 2026-12-22) */
  valid: buildValidTD3({
    issuingCountry: "IDN",
    surname: "PRATAMA",
    givenNames: "NADIA PUTRI",
    docNumber: "C8429104",
    nationality: "IDN",
    dob: "940615",
    sex: "F",
    expiry: "300820",
  }),
  /** Sub-6m 11d validity (expires 2027-03-10 vs sailing 2026-12-22) — triggers strict floor override */
  subSixMonths: buildValidTD3({
    issuingCountry: "MYS",
    surname: "TAN",
    givenNames: "WEI JIE",
    docNumber: "A59102834",
    nationality: "MYS",
    dob: "881103",
    sex: "M",
    expiry: "270310",
  }),
  /** Advisory NTL buffer (expires 2027-07-18 vs sailing 2026-12-22, ~6.9m) — triggers staff NTL ack */
  advisoryNtl: buildValidTD3({
    issuingCountry: "IDN",
    surname: "SANTOSO",
    givenNames: "BUDI",
    docNumber: "E7120491",
    nationality: "IDN",
    dob: "850412",
    sex: "M",
    expiry: "270718",
  }),
  /** Already expired passport */
  expired: buildValidTD3({
    issuingCountry: "SGP",
    surname: "LIM",
    givenNames: "SHARON",
    docNumber: "K2039481B",
    nationality: "SGP",
    dob: "910224",
    sex: "F",
    expiry: "260901",
  }),
}

export const SAMPLE_BOARDING_PASS: BoardingPass = {
  bookingReference: "NFF-8K29Q4",
  ticketNumber: "TKT-261222-00418",
  qrPayload: "FERRYUI|TKT-261222-00418|NS-204|IDBTH-MYPTH|2026-12-22",
  voyage: {
    voyageNumber: "NS-204",
    operatorName: "Nusantara Fast Ferry",
    vesselName: "MV Nusantara Jet 3",
    origin: SAMPLE_PORTS[0]!,
    destination: SAMPLE_PORTS[1]!,
    departureTime: "2026-12-22T01:30:00Z",
    gate: "Gate B2",
  },
  passengerName: "PRATAMA / NADIA PUTRI",
  documentNumberMasked: "C842•••04",
  cabinClass: "Economy",
  seatNumber: "OPEN",
  ticketTypeLabel: "ATWA • All-In Two Way",
  issuedAt: "2026-12-22T00:52:14Z",
  counterCode: "POS-IDBTH-03",
}

export const SAMPLE_GATE_SCANS: Record<
  "valid" | "duplicate" | "wrong_sailing" | "expired",
  GateScanResult
> = {
  valid: {
    verdict: "valid",
    headline: "BOARDING APPROVED",
    detail: "Gate opened — passenger logged on IMO FAL manifest.",
    scannedAt: "08:58:12 WIB",
    gateLabel: "Autogate B2-01",
    ticketNumber: "TKT-261222-00418",
    passengerName: "PRATAMA / NADIA PUTRI",
    voyageNumber: "NS-204",
    cabinClass: "Economy",
    seatNumber: "OPEN",
  },
  duplicate: {
    verdict: "duplicate",
    headline: "DUPLICATE SCAN",
    detail: "This boarding pass was already scanned at Autogate B2-01.",
    scannedAt: "08:59:04 WIB",
    gateLabel: "Autogate B2-01",
    ticketNumber: "TKT-261222-00418",
    passengerName: "PRATAMA / NADIA PUTRI",
    voyageNumber: "NS-204",
    previousScanAt: "08:58:12 WIB",
    canOverride: true,
  },
  wrong_sailing: {
    verdict: "wrong_sailing",
    headline: "WRONG SAILING",
    detail: "Ticket is for NS-208 (10:45 WIB) at Gate B4. Current gate is boarding NS-204.",
    scannedAt: "09:01:22 WIB",
    gateLabel: "Autogate B2-01",
    ticketNumber: "TKT-261222-00511",
    passengerName: "LIM / SHARON",
    voyageNumber: "NS-208",
    canOverride: false,
  },
  expired: {
    verdict: "expired",
    headline: "TICKET EXPIRED",
    detail: "Open return window closed on 2026-12-15. Direct passenger to Counter POS.",
    scannedAt: "09:02:40 WIB",
    gateLabel: "Autogate B2-01",
    ticketNumber: "TKT-260915-00102",
    passengerName: "TAN / WEI JIE",
    voyageNumber: "NS-204",
    canOverride: false,
  },
}

export const SAMPLE_OCCUPANCY: OccupancyMetrics = {
  totalSeat: 212,
  available: 44,
  checkedIn: 118,
  boarded: 76,
  cancelled: 9,
  advanceBooked: 26,
  travelAgent: 64,
  internal: 8,
  online: 46,
}

export const SAMPLE_CHECKIN_RECORDS: CheckinRecord[] = [
  {
    id: "chk-1",
    boardingPassNo: "BP-261222-0418",
    terminalSyncStatus: "synced",
    ticketNo: "TKT-261222-00418",
    passengerName: "PRATAMA / NADIA PUTRI",
    passportNo: "C8429104",
    nationality: "IDN",
    agentName: undefined,
    channel: "direct",
    status: "boarded",
    category: "adult",
  },
  {
    id: "chk-2",
    boardingPassNo: "BP-261222-0419",
    terminalSyncStatus: "pending",
    ticketNo: "TKT-261222-00419",
    passengerName: "TAN / WEI JIE",
    passportNo: "A59102834",
    nationality: "MYS",
    agentName: "Harbour Travel (HTV)",
    channel: "agent",
    status: "checked_in",
    category: "adult",
  },
  {
    id: "chk-3",
    boardingPassNo: "BP-261222-0420",
    terminalSyncStatus: "failed",
    ticketNo: "TKT-261222-00420",
    passengerName: "LIM / SHARON",
    passportNo: "K2039481B",
    nationality: "SGP",
    agentName: "Online Booking",
    channel: "online",
    status: "checked_in",
    category: "adult",
  },
  {
    id: "chk-4",
    boardingPassNo: "BP-261222-0421",
    terminalSyncStatus: "synced",
    ticketNo: "TKT-261222-00421",
    passengerName: "SANTOSO / BUDI",
    passportNo: "E7120491",
    nationality: "IDN",
    agentName: "Harbour Travel (HTV)",
    channel: "agent",
    status: "checked_in",
    category: "child",
  },
  {
    id: "chk-5",
    boardingPassNo: "BP-261222-0402",
    terminalSyncStatus: "synced",
    ticketNo: "TKT-261222-00402",
    passengerName: "RAHMAN / AZIZ",
    passportNo: "A48201129",
    nationality: "MYS",
    agentName: undefined,
    channel: "internal",
    status: "cancelled",
    category: "foc",
  },
]

export const SAMPLE_TRAVEL_CLEARANCES: Record<
  "none" | "voa_advisory" | "visa_required",
  TravelClearanceState
> = {
  none: { type: "none", acknowledged: false },
  voa_advisory: {
    type: "voa_advisory",
    acknowledged: false,
    message:
      "Passenger nationality is eligible for Visa on Arrival (VoA) at the destination port and must settle the VoA fee on arrival.",
  },
  visa_required: {
    type: "visa_required",
    acknowledged: false,
    docType: "",
    referenceNo: "",
    message:
      "Passenger requires a valid visa or stay permit exemption for the destination port. Supervisor verification required.",
  },
}

export const SAMPLE_ADVANCE_BOOKING: AdvanceBookingSummary = {
  bookingNo: "BK-261222-084",
  tripType: "TWO_WAY",
  status: "BLOCKED",
  routeLabel: "IDBTH → MYPTH",
  departureDate: "2026-12-22",
  allocatedSeats: 12,
  namedPaxCount: 4,
  checkedInCount: 1,
  holdExpiresAt: "2026-12-22T00:45:00Z",
  agentName: "Harbour Travel (HTV)",
  createdBy: "counter_03",
  createdAt: "2026-12-21 16:20",
  updatedBy: "sup_arina",
  updatedAt: "2026-12-21 18:05",
}

export const SAMPLE_ADVANCE_BOOKING_PAX: AdvanceBookingPaxRow[] = [
  {
    id: "abp-1",
    seatNumber: 1,
    passengerName: "PRATAMA / NADIA PUTRI",
    passportNo: "C8429104",
    nationality: "IDN",
    category: "adult",
    validityTier: "valid",
    status: "checked_in",
  },
  {
    id: "abp-2",
    seatNumber: 2,
    passengerName: "SANTOSO / BUDI",
    passportNo: "E7120491",
    nationality: "IDN",
    category: "adult",
    validityTier: "advisory_ntl",
    status: "named",
  },
  {
    id: "abp-3",
    seatNumber: 3,
    passengerName: "TAN / WEI JIE",
    passportNo: "A59102834",
    nationality: "MYS",
    category: "adult",
    validityTier: "strict_floor",
    status: "named",
  },
  {
    id: "abp-4",
    seatNumber: 4,
    passengerName: "WIJAYA / RINA",
    passportNo: "C9123456",
    nationality: "IDN",
    category: "child",
    validityTier: "valid",
    status: "named",
  },
  {
    id: "abp-5",
    seatNumber: 5,
    category: "adult",
    validityTier: "incomplete",
    status: "unnamed",
  },
]

export const SAMPLE_TERMINALS: TenantTerminal[] = [
  {
    id: "term-bth",
    code: "IDBTH",
    name: "Batam Centre Ferry Terminal",
    countryCode: "ID",
    timezone: "Asia/Jakarta",
  },
  {
    id: "term-skp",
    code: "IDSKP",
    name: "Sekupang Ferry Terminal",
    countryCode: "ID",
    timezone: "Asia/Jakarta",
  },
  {
    id: "term-pth",
    code: "MYPTH",
    name: "Puteri Harbour Ferry Terminal",
    countryCode: "MY",
    timezone: "Asia/Kuala_Lumpur",
  },
]

export const SAMPLE_OPERATORS: TenantOperator[] = [
  { id: "op-nff", code: "NFF", name: "Nusantara Fast Ferry" },
  { id: "op-stf", code: "STF", name: "Strait Transit Lines" },
  { id: "op-jbe", code: "JBE", name: "Johor Bay Express" },
]
