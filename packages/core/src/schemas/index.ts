export type FerryDensity = "compact" | "default" | "touch"

export type CurrencyCode = "IDR" | "MYR" | "SGD" | "USD" | (string & {})

export interface Money {
  /** Amount in major currency units (or integer minor units if caller prefers; formatted with Intl.NumberFormat). */
  amount: number
  currency: CurrencyCode
}

export interface Port {
  /** Official UN/LOCODE (e.g. "IDBTH", "MYPTH", "SGXHF") */
  code: string
  name: string
  terminal?: string
  city: string
  /** ISO 3166-1 alpha-2 country code (e.g. "ID", "MY", "SG") */
  countryCode: string
  /** IANA timezone identifier (e.g. "Asia/Jakarta", "Asia/Kuala_Lumpur", "Asia/Singapore") */
  timezone: string
}

export type VoyageStatus =
  | "scheduled"
  | "boarding"
  | "final_call"
  | "delayed"
  | "departed"
  | "cancelled"

export interface CabinQuota {
  id: string
  name: string
  available: number
  capacity: number
  fare: Money
}

export interface Voyage {
  id: string
  voyageNumber: string
  operatorName: string
  vesselName: string
  origin: Port
  destination: Port
  /** ISO 8601 timestamp with offset or UTC */
  departureTime: string
  /** ISO 8601 timestamp with offset or UTC */
  arrivalTime: string
  durationMinutes: number
  gate?: string
  status: VoyageStatus
  delayMinutes?: number
  cabins: CabinQuota[]
  /** Whether the operator uses assigned seating (true) or open cabin quota pools (false) */
  assignedSeating?: boolean
}

export type PassengerCategory = "adult" | "child" | "infant" | "foc" | "senior"

export interface Passenger {
  id: string
  surname: string
  givenNames: string
  documentNumber: string
  documentType: "passport" | "national_id"
  /** ISO 3166-1 alpha-3 nationality code (e.g. "IDN", "MYS", "SGP") */
  nationality: string
  /** ISO date YYYY-MM-DD */
  dateOfBirth: string
  /** ISO date YYYY-MM-DD */
  documentExpiry: string
  sex: "M" | "F" | "X"
  category: PassengerCategory
  seatNumber?: string
}

export interface MrzParseResult {
  valid: boolean
  errors: string[]
  documentType?: "passport"
  issuingCountry?: string
  surname?: string
  givenNames?: string
  documentNumber?: string
  nationality?: string
  /** ISO date YYYY-MM-DD */
  dateOfBirth?: string
  sex?: "M" | "F" | "X"
  /** ISO date YYYY-MM-DD */
  documentExpiry?: string
  rawLine1?: string
  rawLine2?: string
}

export type PassportValidityTier =
  | "valid"
  | "advisory_ntl"
  | "strict_floor"
  | "expired"
  | "repatriation_exempt"
  | "incomplete"

export interface PassportExpiryOptions {
  /** Strict floor months before sailing (default 6) */
  strictMonths?: number
  /** Strict floor extra days before sailing (default 11 — battle-tested cross-border buffer) */
  strictDays?: number
  /** Advisory NTL risk buffer months before sailing (default 7) */
  advisoryMonths?: number
  /** Advisory NTL risk buffer extra days before sailing (default 16) */
  advisoryDays?: number
  /** True when passenger is returning home one-way to their country of citizenship */
  isOneWayReturningCitizen?: boolean
  /** Optional passport issue date (YYYY-MM-DD); marks tier "incomplete" when explicitly passed as empty/null */
  issueDate?: string | null
}

export interface PassportExpiryCheck {
  status: "valid" | "warning" | "blocked" | "expired"
  tier: PassportValidityTier
  monthsRemaining: number
  daysRemaining: number
  /** True when remaining validity fails strict floor or is expired (requires Supervisor/Admin override) */
  requiresOverride: boolean
  /** True when remaining validity is inside the NTL advisory buffer (requires staff confirmation) */
  requiresAdvisoryAck: boolean
}

export type FareLineKind =
  | "base_fare"
  | "seaport_tax"
  | "insurance"
  | "escrow_return_tax"
  | "agent_fee"
  | "discount"

export interface FareLineItem {
  id: string
  label: string
  kind: FareLineKind
  quantity?: number
  amount: Money
  note?: string
}

export interface FareBreakdown {
  ticketType: "one_way" | "two_way_standard" | "two_way_all_in"
  items: FareLineItem[]
  total: Money
  /** Optional secondary settlement amounts (e.g. destination port tax collected at return counter) */
  collectedAtCounter?: Money[]
}

export interface BoardingPass {
  bookingReference: string
  ticketNumber: string
  qrPayload: string
  voyage: Pick<
    Voyage,
    | "voyageNumber"
    | "operatorName"
    | "vesselName"
    | "origin"
    | "destination"
    | "departureTime"
    | "gate"
  >
  passengerName: string
  documentNumberMasked: string
  cabinClass: string
  seatNumber?: string
  ticketTypeLabel: string
  issuedAt: string
  counterCode?: string
}

export type GateScanVerdict =
  | "valid"
  | "duplicate"
  | "wrong_sailing"
  | "expired"
  | "invalid"

export interface GateScanResult {
  verdict: GateScanVerdict
  headline: string
  detail: string
  scannedAt: string
  gateLabel: string
  ticketNumber?: string
  passengerName?: string
  voyageNumber?: string
  cabinClass?: string
  seatNumber?: string
  previousScanAt?: string
  /** Whether a supervisor can override this verdict at the terminal gate */
  canOverride?: boolean
}

export interface OccupancyMetrics {
  totalSeat: number
  available: number
  checkedIn: number
  boarded: number
  cancelled: number
  advanceBooked: number
  travelAgent: number
  internal: number
  online: number
}

export type TravelClearanceType = "none" | "voa_advisory" | "visa_required"

export type VisaExemptionDocType =
  | "EVISA"
  | "SINGAPORE_PR"
  | "KITAS_KITAP"
  | "MALAYSIA_EP"
  | "IMMIGRATION_PORT_WAIVER"

export interface TravelClearanceState {
  type: TravelClearanceType
  acknowledged: boolean
  docType?: VisaExemptionDocType | ""
  referenceNo?: string
  approvedBy?: string
  message?: string
}

export type CheckinStatus = "checked_in" | "boarded" | "cancelled"

export type BookingChannel = "direct" | "agent" | "online" | "internal"

export type TerminalSyncStatus = "synced" | "pending" | "failed"

export interface CheckinRecord {
  id: string
  boardingPassNo: string
  terminalSyncStatus: TerminalSyncStatus
  ticketNo: string
  passengerName: string
  passportNo: string
  nationality: string
  agentName?: string
  channel: BookingChannel
  status: CheckinStatus
  category?: PassengerCategory
}

export type AdvanceBookingStatus =
  | "BLOCKED"
  | "CONFIRMED"
  | "CANCELLED"
  | "EXPIRED"

export interface AdvanceBookingPaxRow {
  id: string
  seatNumber: number
  passengerName?: string
  passportNo?: string
  nationality?: string
  category: PassengerCategory
  validityTier: PassportValidityTier
  status: "unnamed" | "named" | "checked_in" | "cancelled"
}

export interface AdvanceBookingSummary {
  bookingNo: string
  tripType: "ONE_WAY" | "TWO_WAY"
  status: AdvanceBookingStatus
  routeLabel: string
  departureDate: string
  allocatedSeats: number
  namedPaxCount: number
  checkedInCount: number
  holdExpiresAt?: string
  agentName?: string
  createdBy: string
  createdAt: string
  updatedBy?: string
  updatedAt?: string
}

export interface TenantTerminal {
  id: string
  code: string
  name: string
  countryCode?: string
  timezone?: string
}

export interface TenantOperator {
  id: string
  code: string
  name: string
}

/* -------------------------------------------------------------------------- */
/* Phase 2: Payments, Thermal Receipts, DSR & Cashier Shift                   */
/* -------------------------------------------------------------------------- */

export type PaymentTender =
  | "cash"
  | "card"
  | "qr"
  | "agent_deposit"
  | "gateway"

export interface TenderAllocation {
  id: string
  tender: PaymentTender
  amount: Money
  reference?: string
  /** Cash handed over by passenger (for change calculation) */
  cashReceived?: number
  changeDue?: number
}

export interface VoidRefundRequest {
  orderNo: string
  action: "void" | "refund"
  reason: string
  supervisorCode?: string
  approvedBy?: string
  refundAmount?: Money
}

export interface ThermalReceipt {
  receiptNo: string
  orderNo: string
  operatorName: string
  operatorTaxId?: string
  terminalName: string
  cashierName?: string
  /** ISO 8601 timestamp */
  issuedAt: string
  /** IANA timezone for port-local timestamp display */
  timezone: string
  lines: FareLineItem[]
  subtotal: Money
  taxTotal: Money
  discountTotal?: Money
  total: Money
  tenders: TenderAllocation[]
  changeDue?: Money
  /** Optional fiscal e-invoice QR payload (e.g. LHDN MyInvois) */
  eInvoiceQrPayload?: string
  eInvoiceRef?: string
  watermark?: "COPY" | "REPRINT" | "VOIDED"
}

export interface DsrCurrencySummary {
  currency: CurrencyCode
  gross: Money
  tax: Money
  refunds: Money
  net: Money
  paxCount: number
  tenderTotals: Partial<Record<PaymentTender, Money>>
}

export interface DsrCategoryRow {
  category: PassengerCategory
  count: number
  gross: Money
  tax: Money
  refunds: Money
  net: Money
}

export interface CashierShiftSummary {
  shiftId: string
  cashierName: string
  terminalCode: string
  openedAt: string
  closedAt?: string
  timezone: string
  status: "open" | "closed"
  currencies: DsrCurrencySummary[]
  expectedCash?: Money[]
  countedCash?: Money[]
  categoryRows: DsrCategoryRow[]
}

/* -------------------------------------------------------------------------- */
/* Phase 3: Agent Deposit Ledger & Return Leg Matcher                         */
/* -------------------------------------------------------------------------- */

export type DepositLedgerEntryKind =
  | "topup"
  | "debit"
  | "refund"
  | "hold"
  | "release"
  | "adjustment"

export interface AgentDepositAccount {
  accountId: string
  agentCode: string
  agentName: string
  currency: CurrencyCode
  availableBalance: Money
  heldBalance: Money
  creditLimit: Money
  lowBalanceThreshold: Money
}

export interface AgentDepositLedgerEntry {
  id: string
  timestamp: string
  kind: DepositLedgerEntryKind
  referenceNo: string
  description: string
  amount: Money
  runningBalance: Money
  createdBy: string
}

export type ReturnMatchMode = "ARET" | "ATRET" | "XCH"

export type ReturnCandidateEligibility =
  | "eligible"
  | "wrong_route"
  | "expired"
  | "already_redeemed"
  | "voided"

export interface ReturnCandidateLeg {
  ticketLegId: string
  ticketNo: string
  bookingRef: string
  passengerName: string
  passportNoMasked: string
  originCode: string
  destinationCode: string
  departureDate: string
  operatorName: string
  eligibility: ReturnCandidateEligibility
  reason?: string
  escrowDestTax?: Money
  fareDelta?: Money
  currency: CurrencyCode
}

/* -------------------------------------------------------------------------- */
/* Phase 4: Berth Timeline, Bunker Metering, Baggage Tags, PIDS Display       */
/* -------------------------------------------------------------------------- */

export interface BerthDefinition {
  id: string
  code: string
  name: string
  maxLengthMeters?: number
}

export type BerthStayStatus =
  | "scheduled"
  | "berthed"
  | "delayed"
  | "departed"
  | "cancelled"

export interface BerthStay {
  id: string
  berthId: string
  voyageId: string
  voyageNumber: string
  vesselName: string
  operatorName: string
  /** ISO 8601 timestamp */
  arrivalTime: string
  /** ISO 8601 timestamp */
  departureTime: string
  status: BerthStayStatus
  hasConflict?: boolean
}

export type BunkerFuelGrade = "MGO" | "HSD" | "VLSFO" | "LNG" | (string & {})

export type BunkerUnit = "L" | "MT"

export interface BunkerDeliveryDraft {
  vesselName: string
  voyageNumber?: string
  supplierName: string
  deliveryNoteNo: string
  fuelGrade: BunkerFuelGrade
  unit: BunkerUnit
  meterStart: number
  meterEnd: number
  density?: number
  temperatureC?: number
  unitRate: Money
  witnessName?: string
  notes?: string
}

export interface BaggageTag {
  tagNo: string
  manifestEntryId: string
  pieceIndex: number
  pieceTotal: number
  weightKg: number
  excessFee?: Money
  passengerName: string
  documentNumberMasked: string
  voyageNumber: string
  originCode: string
  destinationCode: string
  departureDate: string
  qrPayload: string
  cabinClass?: string
}

export type PidsBoardMode = "departures" | "arrivals" | "combined"

export interface PidsRow {
  id: string
  direction: "departure" | "arrival"
  /** ISO 8601 timestamp */
  scheduledTime: string
  /** ISO 8601 timestamp */
  estimatedTime?: string
  voyageNumber: string
  operatorName: string
  vesselName: string
  /** Origin UN/LOCODE (for arrivals) or Destination UN/LOCODE (for departures) */
  portCode: string
  portName: string
  gateOrBerth?: string
  status: VoyageStatus
  delayMinutes?: number
}
