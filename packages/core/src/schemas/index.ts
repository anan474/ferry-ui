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
