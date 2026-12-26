import type {
  AdvanceBookingPaxRow,
  AdvanceBookingSummary,
  AgentDepositAccount,
  AgentDepositLedgerEntry,
  BaggageTag,
  BerthDefinition,
  BerthStay,
  BoardingPass,
  BunkerDeliveryDraft,
  CashierShiftSummary,
  CheckinRecord,
  CurrencyCode,
  FareBreakdown,
  GateScanResult,
  OccupancyMetrics,
  PidsRow,
  Port,
  ReturnCandidateLeg,
  TenantOperator,
  TenantTerminal,
  TenderAllocation,
  ThermalReceipt,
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

/* -------------------------------------------------------------------------- */
/* Phase 2 Fixtures                                                           */
/* -------------------------------------------------------------------------- */

export const SAMPLE_TENDERS: TenderAllocation[] = [
  {
    id: "tnd-1",
    tender: "cash",
    amount: { amount: 100, currency: "MYR" },
    cashReceived: 120,
    changeDue: 20,
  },
  {
    id: "tnd-2",
    tender: "qr",
    amount: { amount: 52.5, currency: "MYR" },
    reference: "DUITNOW-98314",
  },
]

export const SAMPLE_RECEIPT: ThermalReceipt = {
  receiptNo: "RCP-261222-00418",
  orderNo: "ORD-261222-00812",
  operatorName: "Nusantara Fast Ferry",
  operatorTaxId: "SSM 201901044210 / SST J10-2208",
  terminalName: "Puteri Harbour International Terminal",
  cashierName: "Aina Rahman",
  issuedAt: "2026-12-22T01:12:30Z",
  timezone: "Asia/Kuala_Lumpur",
  lines: [
    {
      id: "ln-fare",
      label: "Adult Two-Way Base Fare",
      kind: "base_fare",
      quantity: 1,
      amount: { amount: 120, currency: "MYR" },
    },
    {
      id: "ln-otx",
      label: "Origin Seaport Tax (MYPTH)",
      kind: "seaport_tax",
      amount: { amount: 22.5, currency: "MYR" },
    },
    {
      id: "ln-dtx",
      label: "Dest. Tax Escrow (IDBTH)",
      kind: "escrow_return_tax",
      amount: { amount: 15, currency: "MYR" },
    },
    {
      id: "ln-disc",
      label: "Early Bird Promo",
      kind: "discount",
      amount: { amount: -5, currency: "MYR" },
    },
  ],
  subtotal: { amount: 120, currency: "MYR" },
  taxTotal: { amount: 37.5, currency: "MYR" },
  discountTotal: { amount: -5, currency: "MYR" },
  total: { amount: 152.5, currency: "MYR" },
  tenders: SAMPLE_TENDERS,
  changeDue: { amount: 20, currency: "MYR" },
  eInvoiceQrPayload: "https://myinvois.hasil.gov.my/uuid/NFF-261222-00418",
  eInvoiceRef: "MYINV-261222-9941A",
}

export const SAMPLE_SHIFT_SUMMARY: CashierShiftSummary = {
  shiftId: "SHF-MYPTH-261222-AM",
  cashierName: "Aina Rahman",
  terminalCode: "MYPTH",
  openedAt: "2026-12-22T00:00:00Z",
  timezone: "Asia/Kuala_Lumpur",
  status: "open",
  currencies: [
    {
      currency: "MYR",
      gross: { amount: 14820, currency: "MYR" },
      tax: { amount: 2140, currency: "MYR" },
      refunds: { amount: 320, currency: "MYR" },
      net: { amount: 14500, currency: "MYR" },
      paxCount: 112,
      tenderTotals: {
        cash: { amount: 5200, currency: "MYR" },
        card: { amount: 4850, currency: "MYR" },
        qr: { amount: 2950, currency: "MYR" },
        agent_deposit: { amount: 1500, currency: "MYR" },
      },
    },
    {
      currency: "SGD",
      gross: { amount: 1640, currency: "SGD" },
      tax: { amount: 220, currency: "SGD" },
      refunds: { amount: 0, currency: "SGD" },
      net: { amount: 1640, currency: "SGD" },
      paxCount: 24,
      tenderTotals: {
        cash: { amount: 940, currency: "SGD" },
        card: { amount: 700, currency: "SGD" },
      },
    },
  ],
  expectedCash: [
    { amount: 5200, currency: "MYR" },
    { amount: 940, currency: "SGD" },
  ],
  countedCash: [
    { amount: 5185, currency: "MYR" },
    { amount: 940, currency: "SGD" },
  ],
  categoryRows: [
    {
      category: "adult",
      count: 98,
      gross: { amount: 12940, currency: "MYR" },
      tax: { amount: 1960, currency: "MYR" },
      refunds: { amount: 220, currency: "MYR" },
      net: { amount: 12720, currency: "MYR" },
    },
    {
      category: "child",
      count: 22,
      gross: { amount: 1380, currency: "MYR" },
      tax: { amount: 150, currency: "MYR" },
      refunds: { amount: 100, currency: "MYR" },
      net: { amount: 1280, currency: "MYR" },
    },
    {
      category: "infant",
      count: 8,
      gross: { amount: 160, currency: "MYR" },
      tax: { amount: 0, currency: "MYR" },
      refunds: { amount: 0, currency: "MYR" },
      net: { amount: 160, currency: "MYR" },
    },
    {
      category: "senior",
      count: 5,
      gross: { amount: 340, currency: "MYR" },
      tax: { amount: 30, currency: "MYR" },
      refunds: { amount: 0, currency: "MYR" },
      net: { amount: 340, currency: "MYR" },
    },
    {
      category: "foc",
      count: 3,
      gross: { amount: 0, currency: "MYR" },
      tax: { amount: 0, currency: "MYR" },
      refunds: { amount: 0, currency: "MYR" },
      net: { amount: 0, currency: "MYR" },
    },
  ],
}

/* -------------------------------------------------------------------------- */
/* Phase 3 Fixtures                                                           */
/* -------------------------------------------------------------------------- */

export const SAMPLE_DEPOSIT_ACCOUNT: AgentDepositAccount = {
  accountId: "dep-htv-01",
  agentCode: "HTV",
  agentName: "Harbour Travel Sdn Bhd",
  currency: "MYR",
  availableBalance: { amount: 4250, currency: "MYR" },
  heldBalance: { amount: 1800, currency: "MYR" },
  creditLimit: { amount: 10000, currency: "MYR" },
  lowBalanceThreshold: { amount: 5000, currency: "MYR" },
}

export const SAMPLE_DEPOSIT_LEDGER: AgentDepositLedgerEntry[] = [
  {
    id: "led-1",
    timestamp: "2026-12-22T01:40:00Z",
    kind: "debit",
    referenceNo: "ORD-261222-00809",
    description: "6 pax NS-204 IDBTH → MYPTH",
    amount: { amount: -915, currency: "MYR" },
    runningBalance: { amount: 4250, currency: "MYR" },
    createdBy: "htv_agent02",
  },
  {
    id: "led-2",
    timestamp: "2026-12-22T00:55:00Z",
    kind: "hold",
    referenceNo: "BK-261222-084",
    description: "Advance block hold (12 seats)",
    amount: { amount: -1800, currency: "MYR" },
    runningBalance: { amount: 5165, currency: "MYR" },
    createdBy: "htv_agent01",
  },
  {
    id: "led-3",
    timestamp: "2026-12-21T09:10:00Z",
    kind: "refund",
    referenceNo: "REF-261221-00014",
    description: "Voided ticket leg TKT-261220-00381",
    amount: { amount: 165, currency: "MYR" },
    runningBalance: { amount: 6965, currency: "MYR" },
    createdBy: "sup_arina",
  },
  {
    id: "led-4",
    timestamp: "2026-12-20T03:00:00Z",
    kind: "topup",
    referenceNo: "TT-20261220-882",
    description: "Bank transfer deposit (Maybank)",
    amount: { amount: 5000, currency: "MYR" },
    runningBalance: { amount: 6800, currency: "MYR" },
    createdBy: "fin_danial",
  },
  {
    id: "led-5",
    timestamp: "2026-12-19T14:25:00Z",
    kind: "release",
    referenceNo: "BK-261218-041",
    description: "Expired block hold auto-release",
    amount: { amount: 900, currency: "MYR" },
    runningBalance: { amount: 1800, currency: "MYR" },
    createdBy: "system",
  },
  {
    id: "led-6",
    timestamp: "2026-12-18T11:00:00Z",
    kind: "adjustment",
    referenceNo: "ADJ-261218-002",
    description: "Rounding reconciliation",
    amount: { amount: 5, currency: "MYR" },
    runningBalance: { amount: 900, currency: "MYR" },
    createdBy: "fin_danial",
  },
]

export const SAMPLE_RETURN_CANDIDATES: ReturnCandidateLeg[] = [
  {
    ticketLegId: "leg-out-101",
    ticketNo: "TKT-261215-00219",
    bookingRef: "NFF-4T81K2",
    passengerName: "PRATAMA / NADIA PUTRI",
    passportNoMasked: "C842•••04",
    originCode: "IDBTH",
    destinationCode: "MYPTH",
    departureDate: "2026-12-15",
    operatorName: "Nusantara Fast Ferry",
    eligibility: "eligible",
    escrowDestTax: { amount: 22.5, currency: "MYR" },
    fareDelta: { amount: 0, currency: "MYR" },
    currency: "MYR",
  },
  {
    ticketLegId: "leg-out-102",
    ticketNo: "TKT-261218-00401",
    bookingRef: "NFF-9P12M5",
    passengerName: "SANTOSO / BUDI",
    passportNoMasked: "E712•••91",
    originCode: "IDBTH",
    destinationCode: "MYPTH",
    departureDate: "2026-12-18",
    operatorName: "Nusantara Fast Ferry",
    eligibility: "eligible",
    escrowDestTax: { amount: 22.5, currency: "MYR" },
    fareDelta: { amount: 15, currency: "MYR" },
    currency: "MYR",
  },
  {
    ticketLegId: "leg-out-103",
    ticketNo: "TKT-261202-00112",
    bookingRef: "NFF-1Q04C7",
    passengerName: "TAN / WEI JIE",
    passportNoMasked: "A591•••34",
    originCode: "SGXHF",
    destinationCode: "MYPTH",
    departureDate: "2026-12-02",
    operatorName: "Strait Transit Lines",
    eligibility: "wrong_route",
    reason: "Outward route SGXHF → MYPTH does not match active terminal pair.",
    currency: "SGD",
  },
  {
    ticketLegId: "leg-out-104",
    ticketNo: "TKT-260901-00084",
    bookingRef: "NFF-2V55L8",
    passengerName: "LIM / SHARON",
    passportNoMasked: "K203•••1B",
    originCode: "IDBTH",
    destinationCode: "MYPTH",
    departureDate: "2026-09-01",
    operatorName: "Nusantara Fast Ferry",
    eligibility: "expired",
    reason: "90-day open return window expired on 2026-11-30.",
    currency: "MYR",
  },
  {
    ticketLegId: "leg-out-105",
    ticketNo: "TKT-261210-00330",
    bookingRef: "NFF-7X19W0",
    passengerName: "WIJAYA / RINA",
    passportNoMasked: "C912•••56",
    originCode: "IDBTH",
    destinationCode: "MYPTH",
    departureDate: "2026-12-10",
    operatorName: "Nusantara Fast Ferry",
    eligibility: "already_redeemed",
    reason: "Return leg already redeemed on 2026-12-14 (NS-205).",
    currency: "MYR",
  },
]

/* -------------------------------------------------------------------------- */
/* Phase 4 Fixtures                                                           */
/* -------------------------------------------------------------------------- */

export const SAMPLE_BERTHS: BerthDefinition[] = [
  { id: "b-1", code: "J1", name: "Jetty 1 (North)", maxLengthMeters: 45 },
  { id: "b-2", code: "J2", name: "Jetty 2 (Main)", maxLengthMeters: 52 },
  { id: "b-3", code: "J3", name: "Jetty 3 (South)", maxLengthMeters: 38 },
]

export const SAMPLE_BERTH_STAYS: BerthStay[] = [
  {
    id: "st-1",
    berthId: "b-1",
    voyageId: "voy-101",
    voyageNumber: "NS-204",
    vesselName: "MV Nusantara Jet 3",
    operatorName: "Nusantara Fast Ferry",
    arrivalTime: "2026-12-22T00:30:00Z",
    departureTime: "2026-12-22T02:00:00Z",
    status: "berthed",
  },
  {
    id: "st-2",
    berthId: "b-1",
    voyageId: "voy-102",
    voyageNumber: "NS-208",
    vesselName: "MV Straits Voyager",
    operatorName: "Nusantara Fast Ferry",
    arrivalTime: "2026-12-22T03:00:00Z",
    departureTime: "2026-12-22T04:30:00Z",
    status: "scheduled",
  },
  {
    id: "st-3",
    berthId: "b-2",
    voyageId: "voy-201",
    voyageNumber: "ST-110",
    vesselName: "MV Strait Express",
    operatorName: "Strait Transit Lines",
    arrivalTime: "2026-12-22T01:15:00Z",
    departureTime: "2026-12-22T03:15:00Z",
    status: "delayed",
  },
  {
    id: "st-4",
    berthId: "b-2",
    voyageId: "voy-202",
    voyageNumber: "JB-019",
    vesselName: "MV Johor Bay 2",
    operatorName: "Johor Bay Express",
    arrivalTime: "2026-12-22T02:30:00Z",
    departureTime: "2026-12-22T04:00:00Z",
    status: "scheduled",
    hasConflict: true,
  },
  {
    id: "st-5",
    berthId: "b-3",
    voyageId: "voy-301",
    voyageNumber: "NS-202",
    vesselName: "MV Nusantara Jet 1",
    operatorName: "Nusantara Fast Ferry",
    arrivalTime: "2026-12-21T22:00:00Z",
    departureTime: "2026-12-21T23:45:00Z",
    status: "departed",
  },
  {
    id: "st-6",
    berthId: "b-3",
    voyageId: "voy-302",
    voyageNumber: "JB-021",
    vesselName: "MV Johor Bay 1",
    operatorName: "Johor Bay Express",
    arrivalTime: "2026-12-22T05:30:00Z",
    departureTime: "2026-12-22T07:00:00Z",
    status: "scheduled",
  },
]

export const SAMPLE_BUNKER_DRAFT: BunkerDeliveryDraft = {
  vesselName: "MV Nusantara Jet 3",
  voyageNumber: "NS-204",
  supplierName: "Johor Marine Fuels Sdn Bhd",
  deliveryNoteNo: "BDN-261222-017",
  fuelGrade: "MGO",
  unit: "L",
  meterStart: 14820,
  meterEnd: 17320,
  density: 0.842,
  temperatureC: 29.5,
  unitRate: { amount: 3.15, currency: "MYR" },
  witnessName: "Capt. Hadi Wijaya",
  notes: "Jetty 1 morning stem prior to NS-208 turnaround.",
}

export const SAMPLE_BAGGAGE_TAG: BaggageTag = {
  tagNo: "BAG-261222-00418-1",
  manifestEntryId: "MAN-992041",
  pieceIndex: 1,
  pieceTotal: 3,
  weightKg: 24.5,
  excessFee: { amount: 25, currency: "MYR" },
  passengerName: "PRATAMA / NADIA PUTRI",
  documentNumberMasked: "C842•••04",
  voyageNumber: "NS-204",
  originCode: "IDBTH",
  destinationCode: "MYPTH",
  departureDate: "2026-12-22",
  qrPayload: "FERRYUI|BAG|BAG-261222-00418-1|MAN-992041|NS-204",
  cabinClass: "Economy",
}

export const SAMPLE_PIDS_ROWS: PidsRow[] = [
  {
    id: "p-1",
    direction: "departure",
    scheduledTime: "2026-12-22T01:30:00Z",
    voyageNumber: "NS-204",
    operatorName: "Nusantara Fast Ferry",
    vesselName: "MV Nusantara Jet 3",
    portCode: "MYPTH",
    portName: "Puteri Harbour",
    gateOrBerth: "B2 / J1",
    status: "boarding",
  },
  {
    id: "p-2",
    direction: "departure",
    scheduledTime: "2026-12-22T01:45:00Z",
    voyageNumber: "ST-110",
    operatorName: "Strait Transit Lines",
    vesselName: "MV Strait Express",
    portCode: "SGXHF",
    portName: "HarbourFront",
    gateOrBerth: "A1 / J2",
    status: "final_call",
  },
  {
    id: "p-3",
    direction: "departure",
    scheduledTime: "2026-12-22T02:15:00Z",
    estimatedTime: "2026-12-22T02:40:00Z",
    voyageNumber: "JB-019",
    operatorName: "Johor Bay Express",
    vesselName: "MV Johor Bay 2",
    portCode: "MYDSU",
    portName: "Desaru Coast",
    gateOrBerth: "B4 / J2",
    status: "delayed",
    delayMinutes: 25,
  },
  {
    id: "p-4",
    direction: "departure",
    scheduledTime: "2026-12-22T03:00:00Z",
    voyageNumber: "NS-208",
    operatorName: "Nusantara Fast Ferry",
    vesselName: "MV Straits Voyager",
    portCode: "MYPTH",
    portName: "Puteri Harbour",
    gateOrBerth: "B2 / J1",
    status: "scheduled",
  },
  {
    id: "p-5",
    direction: "departure",
    scheduledTime: "2026-12-22T03:30:00Z",
    voyageNumber: "ST-114",
    operatorName: "Strait Transit Lines",
    vesselName: "MV Harbour Star",
    portCode: "SGXHF",
    portName: "HarbourFront",
    gateOrBerth: "A3",
    status: "cancelled",
  },
  {
    id: "p-6",
    direction: "departure",
    scheduledTime: "2026-12-22T04:15:00Z",
    voyageNumber: "NS-212",
    operatorName: "Nusantara Fast Ferry",
    vesselName: "MV Nusantara Jet 1",
    portCode: "IDTBK",
    portName: "Karimun",
    gateOrBerth: "C1 / J3",
    status: "scheduled",
  },
  {
    id: "p-7",
    direction: "arrival",
    scheduledTime: "2026-12-22T01:20:00Z",
    voyageNumber: "NS-203",
    operatorName: "Nusantara Fast Ferry",
    vesselName: "MV Nusantara Jet 3",
    portCode: "MYPTH",
    portName: "Puteri Harbour",
    gateOrBerth: "J1",
    status: "departed",
  },
  {
    id: "p-8",
    direction: "arrival",
    scheduledTime: "2026-12-22T02:05:00Z",
    voyageNumber: "ST-109",
    operatorName: "Strait Transit Lines",
    vesselName: "MV Strait Express",
    portCode: "SGXHF",
    portName: "HarbourFront",
    gateOrBerth: "J2",
    status: "boarding",
  },
  {
    id: "p-9",
    direction: "arrival",
    scheduledTime: "2026-12-22T02:50:00Z",
    estimatedTime: "2026-12-22T03:10:00Z",
    voyageNumber: "JB-018",
    operatorName: "Johor Bay Express",
    vesselName: "MV Johor Bay 2",
    portCode: "MYDSU",
    portName: "Desaru Coast",
    gateOrBerth: "J3",
    status: "delayed",
    delayMinutes: 20,
  },
  {
    id: "p-10",
    direction: "arrival",
    scheduledTime: "2026-12-22T03:40:00Z",
    voyageNumber: "NS-207",
    operatorName: "Nusantara Fast Ferry",
    vesselName: "MV Straits Voyager",
    portCode: "MYPTH",
    portName: "Puteri Harbour",
    gateOrBerth: "J1",
    status: "scheduled",
  },
]
