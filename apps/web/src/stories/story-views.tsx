import * as React from "react"
import {
  SAMPLE_ADVANCE_BOOKING,
  SAMPLE_ADVANCE_BOOKING_PAX,
  SAMPLE_BAGGAGE_TAG,
  SAMPLE_BERTHS,
  SAMPLE_BERTH_STAYS,
  SAMPLE_BOARDING_PASS,
  SAMPLE_BUNKER_DRAFT,
  SAMPLE_CHECKIN_RECORDS,
  SAMPLE_DEPOSIT_ACCOUNT,
  SAMPLE_DEPOSIT_LEDGER,
  SAMPLE_GATE_SCANS,
  SAMPLE_MRZ_STRINGS,
  SAMPLE_OCCUPANCY,
  SAMPLE_OPERATORS,
  SAMPLE_PIDS_ROWS,
  SAMPLE_PORTS,
  SAMPLE_RECEIPT,
  SAMPLE_RETURN_CANDIDATES,
  SAMPLE_SHIFT_SUMMARY,
  SAMPLE_TENDERS,
  SAMPLE_TERMINALS,
  SAMPLE_TRAVEL_CLEARANCES,
  createSampleFareBreakdown,
  createSampleVoyages,
  type BerthStay,
  type CurrencyCode,
  type FerryDensity,
  type GateScanResult,
  type MrzParseResult,
  type PassengerCategory,
  type Port,
  type TenderAllocation,
  type ThermalReceipt,
  type TravelClearanceState,
  type VoyageStatus,
} from "@ferry-ui/core"
import type { ColumnDef } from "@tanstack/react-table"
import {
  AgentDepositLedgerCard,
  BerthTimelineBoard,
  BookingWorkspace,
  BunkerMeterForm,
  CheckinDesk,
  DsrSummaryGrid,
  PassengerIntakePanel,
  PaymentTenderPanel,
  PidsDisplayBoard,
  PrintManifestDialog,
  ResourceDataTable,
  ReturnLegMatcherDialog,
  type PassengerIntakeValue,
} from "@workspace/ui/blocks"
import { TerminalAppShell, type SurfaceMode } from "@workspace/ui/layouts"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  BaggageTagLabel,
  BoardingPass80mm,
  FareTaxBreakdown,
  GateScanHud,
  OccupancyBarometer,
  PassengerCategoryToggle,
  PassportMrzInput,
  RouteSwapBar,
  SyncHealthBanner,
  ThermalReceipt80mm,
  TravelClearancePanel,
  TripSelectorBar,
  VoyageCard,
  VoyageStatusBadge,
} from "@workspace/ui/components/ferry"
import {
  AnchorIcon,
  CheckIcon,
  CopyIcon,
  PencilIcon,
  PrinterIcon,
  ShipIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react"

import { REGISTRY_ITEMS, type RegistryItemType } from "./catalog"

type ScanScenario = keyof typeof SAMPLE_GATE_SCANS

const ALL_STATUSES: VoyageStatus[] = [
  "scheduled",
  "boarding",
  "final_call",
  "delayed",
  "departed",
  "cancelled",
]

const REGISTRY_TYPE_LABEL: Record<RegistryItemType, string> = {
  "registry:file": "file",
  "registry:lib": "lib",
  "registry:component": "component",
  "registry:block": "block",
}

const TOKEN_SWATCHES = [
  { name: "background", className: "bg-background border" },
  { name: "card", className: "bg-card border" },
  { name: "muted", className: "bg-muted border" },
  { name: "primary", className: "bg-primary text-primary-foreground" },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "destructive", className: "bg-destructive text-destructive-foreground" },
] as const

export interface StoryCanvasProps {
  storyId: string
  density: FerryDensity
  currency: CurrencyCode
  copiedItem: string | null
  onCopyCommand: (itemName: string) => void
  onSelectStory: (storyId: string) => void
}

function ControlsBar({
  title = "Controls",
  children,
}: {
  title?: string
  children: React.ReactNode
}) {
  return (
    <Card size="sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2">
        {children}
      </CardContent>
    </Card>
  )
}

export function StoryCanvas({
  storyId,
  density,
  currency,
  copiedItem,
  onCopyCommand,
  onSelectStory,
}: StoryCanvasProps) {
  const [originCode, setOriginCode] = React.useState<string | null>("IDBTH")
  const [destinationCode, setDestinationCode] = React.useState<string | null>(
    "MYPTH"
  )
  const [selectedVoyageId, setSelectedVoyageId] = React.useState("voy-101")
  const [posDate, setPosDate] = React.useState("2026-12-22")

  const [mrzInput, setMrzInput] = React.useState(SAMPLE_MRZ_STRINGS.valid)
  const [parsedMrz, setParsedMrz] = React.useState<MrzParseResult | null>(null)
  const [passportOverride, setPassportOverride] = React.useState(false)

  const [scanScenario, setScanScenario] = React.useState<ScanScenario>("valid")
  const [scanResult, setScanResult] = React.useState<GateScanResult>(
    SAMPLE_GATE_SCANS.valid
  )

  const [clearance, setClearance] = React.useState<TravelClearanceState>(
    SAMPLE_TRAVEL_CLEARANCES.voa_advisory
  )

  const [category, setCategory] = React.useState<PassengerCategory>("adult")
  const [overbooked, setOverbooked] = React.useState(true)
  const [unsyncedCount, setUnsyncedCount] = React.useState(4)
  const [manifestOpen, setManifestOpen] = React.useState(false)
  const [manifestVoyageId, setManifestVoyageId] = React.useState("")
  const [isPastTrip, setIsPastTrip] = React.useState(false)

  const [shellTerminalId, setShellTerminalId] = React.useState(
    SAMPLE_TERMINALS[0]!.id
  )
  const [shellOperatorId, setShellOperatorId] = React.useState<string | null>(
    null
  )
  const [shellNavKey, setShellNavKey] = React.useState("voyages")
  const [shellDirty, setShellDirty] = React.useState(false)
  const [shellOperatorLocked, setShellOperatorLocked] = React.useState(false)
  const [shellSurface, setShellSurface] = React.useState<SurfaceMode>("light")

  const [tableCrudMode, setTableCrudMode] = React.useState<"dialog" | "sheet">(
    "sheet"
  )
  const [tableCrudOpen, setTableCrudOpen] = React.useState(false)
  const [selectedPort, setSelectedPort] = React.useState<Port | null>(null)

  const [tenders, setTenders] =
    React.useState<TenderAllocation[]>(SAMPLE_TENDERS)
  const [receiptWatermark, setReceiptWatermark] =
    React.useState<ThermalReceipt["watermark"]>(undefined)
  const [baggageWidth, setBaggageWidth] = React.useState<"80mm" | "58mm">("80mm")
  const [returnMatcherOpen, setReturnMatcherOpen] = React.useState(false)
  const [berthStays, setBerthStays] = React.useState<BerthStay[]>(
    SAMPLE_BERTH_STAYS
  )
  const [pidsTheme, setPidsTheme] = React.useState<"dark" | "light" | "high">(
    "dark"
  )
  const [lastActionNote, setLastActionNote] = React.useState<string | null>(null)

  const portColumns = React.useMemo<ColumnDef<Port, unknown>[]>(
    () => [
      {
        accessorKey: "code",
        header: "UN/LOCODE",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold">
            {row.original.code}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Port Name",
      },
      {
        accessorKey: "city",
        header: "City",
      },
      {
        accessorKey: "countryCode",
        header: "Country",
        cell: ({ row }) => (
          <Badge variant="outline">{row.original.countryCode}</Badge>
        ),
      },
      {
        accessorKey: "timezone",
        header: "Timezone",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.timezone}
          </span>
        ),
      },
    ],
    []
  )

  const [intakeOverride, setIntakeOverride] = React.useState(false)
  const [intakeAdvisoryAck, setIntakeAdvisoryAck] = React.useState(false)
  const [intakeClearance, setIntakeClearance] =
    React.useState<TravelClearanceState>(SAMPLE_TRAVEL_CLEARANCES.voa_advisory)
  const [intakeValue, setIntakeValue] = React.useState<PassengerIntakeValue>({
    passportNo: "A59102834",
    placeOfIssue: "MYS",
    issueDate: "2022-03-10",
    expiryDate: "2027-03-10",
    fullName: "TAN / WEI JIE",
    gender: "M",
    dateOfBirth: "1988-11-03",
    nationality: "MYS",
    phone: "+60 12-555 0148",
    email: "weijie.tan@example.com",
    category: "adult",
  })

  const voyages = React.useMemo(
    () => createSampleVoyages(currency),
    [currency]
  )
  const fareBreakdown = React.useMemo(
    () => createSampleFareBreakdown(currency),
    [currency]
  )

  const matchingVoyages = React.useMemo(() => {
    const filtered = voyages.filter((voyage) => {
      const originMatch = !originCode || voyage.origin.code === originCode
      const destMatch =
        !destinationCode || voyage.destination.code === destinationCode
      return originMatch && destMatch
    })
    return filtered.length > 0 ? filtered : voyages
  }, [voyages, originCode, destinationCode])

  const selectedVoyage =
    voyages.find((voyage) => voyage.id === selectedVoyageId) ?? voyages[0]!

  const activeBoardingPass = React.useMemo(() => {
    const passengerName =
      parsedMrz?.valid && parsedMrz.surname
        ? `${parsedMrz.surname} / ${parsedMrz.givenNames ?? ""}`.trim()
        : SAMPLE_BOARDING_PASS.passengerName

    const docMasked =
      parsedMrz?.valid && parsedMrz.documentNumber
        ? `${parsedMrz.documentNumber.slice(0, 4)}•••${parsedMrz.documentNumber.slice(-2)}`
        : SAMPLE_BOARDING_PASS.documentNumberMasked

    return {
      ...SAMPLE_BOARDING_PASS,
      passengerName,
      documentNumberMasked: docMasked,
      voyage: {
        voyageNumber: selectedVoyage.voyageNumber,
        operatorName: selectedVoyage.operatorName,
        vesselName: selectedVoyage.vesselName,
        origin: selectedVoyage.origin,
        destination: selectedVoyage.destination,
        departureTime: selectedVoyage.departureTime,
        gate: selectedVoyage.gate,
      },
    }
  }, [parsedMrz, selectedVoyage])

  const handleScanScenario = (scenario: ScanScenario) => {
    setScanScenario(scenario)
    setScanResult(SAMPLE_GATE_SCANS[scenario])
  }

  switch (storyId) {
    case "overview-registry":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          {REGISTRY_ITEMS.map((item) => (
            <Card key={item.name} size="sm">
              <CardHeader className="gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="font-mono text-sm">
                    {item.name}
                  </CardTitle>
                  <Badge variant="outline" className="text-[10px] font-mono">
                    {REGISTRY_TYPE_LABEL[item.type]}
                  </Badge>
                </div>
                <CardDescription>{item.summary}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2">
                <code className="truncate rounded-md bg-muted px-2 py-1 text-xs">
                  pnpm dlx shadcn@latest add anan474/ferry-ui/{item.name}
                </code>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  aria-label={`Copy install command for ${item.name}`}
                  onClick={() => onCopyCommand(item.name)}
                >
                  {copiedItem === item.name ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  {copiedItem === item.name ? "Copied" : "Copy"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )

    case "overview-tokens":
      return (
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Voyage Status Token Matrix</CardTitle>
              <CardDescription>
                Subtle and solid variants powered strictly by semantic CSS
                variables. Toggle Outdoor Glare in the toolbar to check pier
                legibility.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {ALL_STATUSES.map((status) => (
                  <VoyageStatusBadge
                    key={`subtle-${status}`}
                    status={status}
                    delayMinutes={status === "delayed" ? 25 : undefined}
                    emphasis="subtle"
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_STATUSES.map((status) => (
                  <VoyageStatusBadge
                    key={`solid-${status}`}
                    status={status}
                    delayMinutes={status === "delayed" ? 25 : undefined}
                    emphasis="solid"
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Core Surface Tokens</CardTitle>
              <CardDescription>
                Semantic surface palette shared across Light, Dark, and Outdoor
                Glare modes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {TOKEN_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className={`flex h-20 items-end rounded-lg p-2.5 font-mono text-xs ${swatch.className}`}
                >
                  --{swatch.name}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )

    case "block-checkin-desk":
      return (
        <div className="flex flex-col gap-4">
          <CheckinDesk
            date={posDate}
            onDateChange={setPosDate}
            voyages={voyages}
            selectedVoyageId={selectedVoyageId}
            onVoyageChange={setSelectedVoyageId}
            occupancy={SAMPLE_OCCUPANCY}
            records={SAMPLE_CHECKIN_RECORDS}
            agents={[
              { id: "htv", label: "Harbour Travel (HTV)" },
              { id: "onl", label: "Online Booking" },
            ]}
            onSyncSchedules={() => {}}
            onReconcile={() => {}}
            onResendAllUnsynced={() => {}}
            onResendRow={() => {}}
            onReturnCheckin={() => {}}
            onScanPassport={() => onSelectStory("block-passenger-intake")}
            onNewReservation={() => onSelectStory("block-booking-workspace")}
            onOpenManifest={() => {
              setManifestVoyageId(selectedVoyageId)
              setManifestOpen(true)
            }}
            onRefresh={() => {}}
            onSelectRow={() => {}}
            onPrintRow={() => onSelectStory("comp-boarding-pass")}
            density={density}
          />
          <PrintManifestDialog
            open={manifestOpen}
            onOpenChange={setManifestOpen}
            date={posDate}
            onDateChange={setPosDate}
            voyages={voyages}
            selectedVoyageId={manifestVoyageId}
            onVoyageChange={setManifestVoyageId}
            onPrintPreBoarded={() => setManifestOpen(false)}
            onPrintPreBoardedAll={() => setManifestOpen(false)}
            onPrintBoarded={() => setManifestOpen(false)}
          />
        </div>
      )

    case "block-passenger-intake":
      return (
        <div className="flex flex-col gap-4">
          <ControlsBar title="Clearance Scenarios">
            <Button
              type="button"
              size="xs"
              variant={
                intakeClearance.type === "voa_advisory" ? "default" : "outline"
              }
              onClick={() =>
                setIntakeClearance(SAMPLE_TRAVEL_CLEARANCES.voa_advisory)
              }
            >
              Demo VoA advisory
            </Button>
            <Button
              type="button"
              size="xs"
              variant={
                intakeClearance.type === "visa_required" ? "default" : "outline"
              }
              onClick={() =>
                setIntakeClearance(SAMPLE_TRAVEL_CLEARANCES.visa_required)
              }
            >
              Demo Visa Override
            </Button>
            <Button
              type="button"
              size="xs"
              variant={intakeClearance.type === "none" ? "default" : "outline"}
              onClick={() => setIntakeClearance(SAMPLE_TRAVEL_CLEARANCES.none)}
            >
              Visa Free
            </Button>
          </ControlsBar>

          <PassengerIntakePanel
            value={intakeValue}
            onChange={setIntakeValue}
            travelDate={selectedVoyage.departureTime}
            seatBadge="Seat #3"
            bookingCodeBadge={SAMPLE_ADVANCE_BOOKING.bookingNo}
            lookupStatus="found"
            clearance={intakeClearance}
            onClearanceChange={setIntakeClearance}
            canSupervisorOverride
            supervisorName="sup_arina"
            overrideGranted={intakeOverride}
            onSupervisorOverride={() => setIntakeOverride(true)}
            advisoryAcknowledged={intakeAdvisoryAck}
            onAdvisoryAckChange={setIntakeAdvisoryAck}
            onRetrieveScan={() => {}}
            density={density}
          />
        </div>
      )

    case "block-booking-workspace":
      return (
        <BookingWorkspace
          booking={SAMPLE_ADVANCE_BOOKING}
          passengers={SAMPLE_ADVANCE_BOOKING_PAX}
          onBack={() => onSelectStory("block-checkin-desk")}
          onExportDocx={() => {}}
          onExportExcel={() => {}}
          onImportExcel={() => {}}
          onEditPassenger={() => {}}
          onResizeCapacity={() => {}}
          density={density}
        />
      )

    case "block-print-manifest":
      return (
        <div className="flex flex-col items-start gap-4">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed bg-card p-6">
            <Button
              type="button"
              onClick={() => {
                setManifestVoyageId("")
                setManifestOpen(true)
              }}
            >
              <PrinterIcon data-icon="inline-start" />
              Open Print Manifest Dialog (empty)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setManifestVoyageId(selectedVoyageId)
                setManifestOpen(true)
              }}
            >
              Open with {selectedVoyage.voyageNumber} selected
            </Button>
          </div>
          <PrintManifestDialog
            open={manifestOpen}
            onOpenChange={setManifestOpen}
            date={posDate}
            onDateChange={setPosDate}
            voyages={voyages}
            selectedVoyageId={manifestVoyageId}
            onVoyageChange={setManifestVoyageId}
            onPrintPreBoarded={() => setManifestOpen(false)}
            onPrintPreBoardedAll={() => setManifestOpen(false)}
            onPrintBoarded={() => setManifestOpen(false)}
          />
        </div>
      )

    case "comp-port-selector":
      return (
        <div className="flex flex-col gap-5">
          <RouteSwapBar
            ports={SAMPLE_PORTS}
            originCode={originCode}
            destinationCode={destinationCode}
            onOriginChange={setOriginCode}
            onDestinationChange={setDestinationCode}
            density={density}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Matching sailings ({matchingVoyages.length})
            </span>
            <Badge variant="outline" className="font-mono">
              {originCode ?? "ANY"} → {destinationCode ?? "ANY"}
            </Badge>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {matchingVoyages.map((voyage) => (
              <VoyageCard
                key={voyage.id}
                voyage={voyage}
                density={density}
                selected={selectedVoyage.id === voyage.id}
                onSelect={(picked) => setSelectedVoyageId(picked.id)}
              />
            ))}
          </div>
        </div>
      )

    case "comp-trip-selector":
      return (
        <div className="flex flex-col gap-4">
          <TripSelectorBar
            date={posDate}
            onDateChange={setPosDate}
            voyages={voyages}
            selectedVoyageId={selectedVoyageId}
            onVoyageChange={setSelectedVoyageId}
            isPastTrip={isPastTrip}
            showSync
            onSync={() => {}}
            showReconcile
            onReconcile={() => {}}
            density={density}
          />
          <ControlsBar>
            <Button
              type="button"
              size="xs"
              variant={isPastTrip ? "default" : "outline"}
              onClick={() => setIsPastTrip((prev) => !prev)}
            >
              {isPastTrip ? "Hide past-trip guard" : "Simulate past trip"}
            </Button>
          </ControlsBar>
        </div>
      )

    case "comp-occupancy-barometer":
      return (
        <div className="rounded-lg border bg-card p-5">
          <OccupancyBarometer metrics={SAMPLE_OCCUPANCY} />
        </div>
      )

    case "comp-voyage-card":
      return (
        <div className="grid gap-4 lg:grid-cols-2">
          {voyages.map((voyage) => (
            <VoyageCard
              key={voyage.id}
              voyage={voyage}
              density={density}
              selected={selectedVoyage.id === voyage.id}
              onSelect={(picked) => setSelectedVoyageId(picked.id)}
            />
          ))}
        </div>
      )

    case "comp-voyage-status-badge":
      return (
        <Card>
          <CardHeader>
            <CardTitle>Emphasis Variants</CardTitle>
            <CardDescription>
              Subtle (table rows & cards) and Solid (terminal displays & headers).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {ALL_STATUSES.map((status) => (
                <VoyageStatusBadge
                  key={`subtle-${status}`}
                  status={status}
                  delayMinutes={status === "delayed" ? 25 : undefined}
                  emphasis="subtle"
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ALL_STATUSES.map((status) => (
                <VoyageStatusBadge
                  key={`solid-${status}`}
                  status={status}
                  delayMinutes={status === "delayed" ? 25 : undefined}
                  emphasis="solid"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )

    case "comp-passport-mrz":
      return (
        <div className="flex flex-col gap-4">
          <ControlsBar title="MRZ Samples">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => {
                setPassportOverride(false)
                setMrzInput(SAMPLE_MRZ_STRINGS.valid)
              }}
            >
              Load valid passport
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => {
                setPassportOverride(false)
                setMrzInput(SAMPLE_MRZ_STRINGS.advisoryNtl)
              }}
            >
              Load NTL advisory passport
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => {
                setPassportOverride(false)
                setMrzInput(SAMPLE_MRZ_STRINGS.subSixMonths)
              }}
            >
              Load sub-6-month passport
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => {
                setPassportOverride(false)
                setMrzInput(SAMPLE_MRZ_STRINGS.expired)
              }}
            >
              Load expired passport
            </Button>
          </ControlsBar>

          <Card>
            <CardContent className="pt-6">
              <PassportMrzInput
                value={mrzInput}
                onValueChange={(next) => {
                  setPassportOverride(false)
                  setMrzInput(next)
                }}
                onParsed={setParsedMrz}
                travelDate={selectedVoyage.departureTime}
                overrideGranted={passportOverride}
                onSupervisorOverride={() => setPassportOverride(true)}
                density={density}
              />
            </CardContent>
          </Card>
        </div>
      )

    case "comp-travel-clearance":
      return (
        <div className="flex flex-col gap-4">
          <ControlsBar title="Clearance State">
            <Button
              type="button"
              size="xs"
              variant={
                clearance.type === "voa_advisory" ? "default" : "outline"
              }
              onClick={() => {
                setClearance(SAMPLE_TRAVEL_CLEARANCES.voa_advisory)
              }}
            >
              VoA / e-VoA Advisory
            </Button>
            <Button
              type="button"
              size="xs"
              variant={
                clearance.type === "visa_required" ? "default" : "outline"
              }
              onClick={() => {
                setClearance(SAMPLE_TRAVEL_CLEARANCES.visa_required)
              }}
            >
              Visa Required (Override)
            </Button>
            <Button
              type="button"
              size="xs"
              variant={clearance.type === "none" ? "default" : "outline"}
              onClick={() => setClearance(SAMPLE_TRAVEL_CLEARANCES.none)}
            >
              None
            </Button>
          </ControlsBar>
          <div className="max-w-xl">
            <TravelClearancePanel
              clearance={clearance}
              onChange={setClearance}
              canOverride
              supervisorName="sup_arina"
            />
          </div>
        </div>
      )

    case "comp-passenger-category":
      return (
        <div className="flex flex-col items-start gap-4 rounded-lg border bg-card p-6">
          <PassengerCategoryToggle
            value={category}
            onValueChange={setCategory}
          />
          <p className="font-mono text-xs text-muted-foreground">
            Selected category: <strong className="text-foreground">{category}</strong>
          </p>
        </div>
      )

    case "comp-fare-tax":
      return (
        <div className="max-w-md">
          <FareTaxBreakdown breakdown={fareBreakdown} density={density} />
        </div>
      )

    case "comp-boarding-pass":
      return (
        <div className="flex flex-col items-start gap-3">
          <BoardingPass80mm pass={activeBoardingPass} />
          <p className="text-xs text-muted-foreground">
            Tip: Swipe or load a passport in{" "}
            <button
              type="button"
              className="underline underline-offset-4 hover:text-foreground"
              onClick={() => onSelectStory("comp-passport-mrz")}
            >
              Passport MRZ Input
            </button>{" "}
            to see passenger name and masked doc number update live.
          </p>
        </div>
      )

    case "comp-gate-scan-hud":
      return (
        <div className="flex flex-col gap-4">
          <ControlsBar title="Scan Verdict Simulator">
            <Button
              type="button"
              size="sm"
              variant={scanScenario === "valid" ? "default" : "outline"}
              onClick={() => handleScanScenario("valid")}
            >
              Simulate valid scan
            </Button>
            <Button
              type="button"
              size="sm"
              variant={scanScenario === "duplicate" ? "default" : "outline"}
              onClick={() => handleScanScenario("duplicate")}
            >
              Simulate duplicate scan
            </Button>
            <Button
              type="button"
              size="sm"
              variant={scanScenario === "wrong_sailing" ? "default" : "outline"}
              onClick={() => handleScanScenario("wrong_sailing")}
            >
              Simulate wrong sailing
            </Button>
            <Button
              type="button"
              size="sm"
              variant={scanScenario === "expired" ? "default" : "outline"}
              onClick={() => handleScanScenario("expired")}
            >
              Simulate expired ticket
            </Button>
          </ControlsBar>

          <GateScanHud
            result={scanResult}
            onSupervisorOverride={(blocked) =>
              setScanResult({
                ...blocked,
                verdict: "valid",
                headline: "SUPERVISOR OVERRIDE APPROVED",
                detail:
                  "Manual boarding clearance logged with supervisor audit trail.",
                canOverride: false,
              })
            }
            onNextScan={() => handleScanScenario("valid")}
          />
        </div>
      )

    case "comp-sync-health-banner":
      return (
        <div className="flex flex-col gap-4">
          <SyncHealthBanner
            overbookedExcess={overbooked ? 3 : 0}
            seatCapacity={200}
            totalRegistered={overbooked ? 203 : 185}
            unsyncedCount={unsyncedCount}
            onResendAll={() => setUnsyncedCount(0)}
          />
          {!overbooked && unsyncedCount === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Banner hidden (no overbooking and all terminal boarding passes synced).
            </div>
          )}
          <ControlsBar title="Alert Toggles">
            <Button
              type="button"
              size="xs"
              variant={overbooked ? "default" : "outline"}
              onClick={() => setOverbooked((prev) => !prev)}
            >
              Toggle overbooked ({overbooked ? "on" : "off"})
            </Button>
            <Button
              type="button"
              size="xs"
              variant={unsyncedCount > 0 ? "default" : "outline"}
              onClick={() => setUnsyncedCount((prev) => (prev > 0 ? 0 : 4))}
            >
              Unsynced BPs: {unsyncedCount}
            </Button>
          </ControlsBar>
        </div>
      )

    case "block-terminal-app-shell":
      return (
        <div className="flex w-full flex-col gap-4">
          <ControlsBar title="Shell Controls">
            <Button
              type="button"
              size="xs"
              variant={shellDirty ? "destructive" : "outline"}
              onClick={() => setShellDirty((v) => !v)}
            >
              Dirty Draft Guard: {shellDirty ? "ON" : "OFF"}
            </Button>
            <Button
              type="button"
              size="xs"
              variant={shellOperatorLocked ? "default" : "outline"}
              onClick={() => {
                setShellOperatorLocked((v) => {
                  const next = !v
                  if (next && !shellOperatorId) {
                    setShellOperatorId(SAMPLE_OPERATORS[0]!.id)
                  }
                  return next
                })
              }}
            >
              Operator Locked: {shellOperatorLocked ? "YES" : "NO"}
            </Button>
          </ControlsBar>
          <div className="overflow-hidden rounded-xl border border-border shadow-sm">
            <TerminalAppShell
              className="min-h-[420px]"
              terminals={SAMPLE_TERMINALS}
              activeTerminalId={shellTerminalId}
              onTerminalChange={setShellTerminalId}
              operators={SAMPLE_OPERATORS}
              activeOperatorId={shellOperatorId}
              onOperatorChange={setShellOperatorId}
              operatorLocked={shellOperatorLocked}
              isDirty={shellDirty}
              surface={shellSurface}
              onSurfaceChange={setShellSurface}
              activeNavKey={shellNavKey}
              onNavSelect={(key) => {
                setShellNavKey(key)
                setShellDirty(false)
              }}
              navSections={[
                {
                  title: "Terminal Ops",
                  items: [
                    {
                      key: "voyages",
                      label: "Voyages",
                      icon: <ShipIcon />,
                      badge: 12,
                    },
                    {
                      key: "manifest",
                      label: "Gate Manifest",
                      icon: <UsersIcon />,
                    },
                  ],
                },
                {
                  title: "Master Data",
                  items: [
                    {
                      key: "ports",
                      label: "Ports & Terminals",
                      icon: <AnchorIcon />,
                    },
                  ],
                },
              ]}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="capitalize">{shellNavKey} Workspace</CardTitle>
                  <CardDescription>
                    Terminal: <strong>{shellTerminalId}</strong> · Operator:{" "}
                    <strong>{shellOperatorId ?? "All Operators"}</strong>
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {shellDirty
                    ? "Dirty draft is active — try switching Terminal, Operator, or Sidebar workspace to trigger the confirm Dialog."
                    : "Toggle Dirty Draft Guard ON above to test the unsaved-changes confirmation Dialog."}
                </CardContent>
              </Card>
            </TerminalAppShell>
          </div>
        </div>
      )

    case "block-resource-data-table":
      return (
        <div className="flex w-full flex-col gap-4">
          <ControlsBar title="CRUD Shell Mode">
            <Button
              type="button"
              size="xs"
              variant={tableCrudMode === "sheet" ? "default" : "outline"}
              onClick={() => setTableCrudMode("sheet")}
            >
              Sheet (slide-over)
            </Button>
            <Button
              type="button"
              size="xs"
              variant={tableCrudMode === "dialog" ? "default" : "outline"}
              onClick={() => setTableCrudMode("dialog")}
            >
              Dialog (modal)
            </Button>
          </ControlsBar>
          <ResourceDataTable
            columns={portColumns}
            data={SAMPLE_PORTS}
            getRowId={(row) => row.code}
            searchPlaceholder="Search ports by code, name, or city..."
            createLabel="Add port"
            onCreate={() => {
              setSelectedPort(null)
              setTableCrudOpen(true)
            }}
            getRowActions={(row) => [
              {
                key: "edit",
                label: "Edit port",
                icon: <PencilIcon />,
                onSelect: () => {
                  setSelectedPort(row)
                  setTableCrudOpen(true)
                },
              },
              {
                key: "delete",
                label: "Delete",
                icon: <Trash2Icon />,
                variant: "destructive",
                separatorBefore: true,
                onSelect: () => {},
              },
            ]}
            crudMode={tableCrudMode}
            crudOpen={tableCrudOpen}
            onCrudOpenChange={setTableCrudOpen}
            crudTitle={selectedPort ? `Edit ${selectedPort.code}` : "Create Port"}
            crudDescription="Schema-driven CRUD shell powered by ResourceDataTable."
            crudContent={
              <div className="flex flex-col gap-3 py-2 text-sm">
                <div className="rounded-md border border-dashed p-3 text-muted-foreground">
                  {selectedPort
                    ? `Editing ${selectedPort.name} (${selectedPort.city}, ${selectedPort.countryCode}) — ${selectedPort.timezone}`
                    : "Drop your React Hook Form + Zod form here."}
                </div>
              </div>
            }
            crudFooter={
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setTableCrudOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={() => setTableCrudOpen(false)}>Save</Button>
              </div>
            }
          />
        </div>
      )

    case "block-payment-tender":
      return (
        <div className="flex max-w-3xl flex-col gap-3">
          <PaymentTenderPanel
            orderNo="ORD-261222-00812"
            totalDue={{ amount: 152.5, currency: "MYR" }}
            allocations={tenders}
            onAllocationsChange={setTenders}
            agentDepositAvailable={SAMPLE_DEPOSIT_ACCOUNT.availableBalance}
            onSettle={(items) =>
              setLastActionNote(`Settled ${items.length} tender line(s).`)
            }
            onVoidRefund={(req) =>
              setLastActionNote(
                `${req.action.toUpperCase()} requested: ${req.reason}`
              )
            }
            density={density}
          />
          {lastActionNote ? (
            <p className="font-mono text-xs text-muted-foreground">
              {lastActionNote}
            </p>
          ) : null}
        </div>
      )

    case "comp-thermal-receipt":
      return (
        <div className="flex flex-col items-start gap-4">
          <ControlsBar title="Watermark">
            {(["none", "COPY", "REPRINT", "VOIDED"] as const).map((wm) => (
              <Button
                key={wm}
                type="button"
                size="xs"
                variant={
                  (receiptWatermark ?? "none") === wm ? "default" : "outline"
                }
                onClick={() =>
                  setReceiptWatermark(wm === "none" ? undefined : wm)
                }
              >
                {wm === "none" ? "Original" : wm}
              </Button>
            ))}
          </ControlsBar>
          <ThermalReceipt80mm
            receipt={{ ...SAMPLE_RECEIPT, watermark: receiptWatermark }}
          />
        </div>
      )

    case "block-dsr-summary":
      return (
        <DsrSummaryGrid
          shift={SAMPLE_SHIFT_SUMMARY}
          onPrint={() => setLastActionNote("Printed DSR snapshot.")}
          onExportCsv={() => setLastActionNote("Exported DSR CSV.")}
          onCloseShift={(id) => setLastActionNote(`Closed shift ${id}.`)}
          density={density}
        />
      )

    case "block-agent-deposit-ledger":
      return (
        <AgentDepositLedgerCard
          account={SAMPLE_DEPOSIT_ACCOUNT}
          entries={SAMPLE_DEPOSIT_LEDGER}
          onTopUp={() => setLastActionNote("Opened top-up dialog.")}
          onAdjust={() => setLastActionNote("Opened balance adjustment dialog.")}
          density={density}
        />
      )

    case "block-return-leg-matcher":
      return (
        <div className="flex flex-col items-start gap-3">
          <Button type="button" onClick={() => setReturnMatcherOpen(true)}>
            Open return leg matcher
          </Button>
          {lastActionNote ? (
            <p className="font-mono text-xs text-muted-foreground">
              {lastActionNote}
            </p>
          ) : null}
          <ReturnLegMatcherDialog
            open={returnMatcherOpen}
            onOpenChange={setReturnMatcherOpen}
            candidates={SAMPLE_RETURN_CANDIDATES}
            onConfirmMatch={(leg, mode) =>
              setLastActionNote(`Matched ${leg.ticketNo} via ${mode}`)
            }
          />
        </div>
      )

    case "block-berth-timeline":
      return (
        <BerthTimelineBoard
          berths={SAMPLE_BERTHS}
          stays={berthStays}
          windowStartIso="2026-12-21T22:00:00Z"
          nowIso="2026-12-22T02:15:00Z"
          timezone="Asia/Kuala_Lumpur"
          density={density}
          onReassignBerth={(stayId, targetBerthId) =>
            setBerthStays((prev) =>
              prev.map((stay) =>
                stay.id === stayId
                  ? { ...stay, berthId: targetBerthId, hasConflict: false }
                  : stay
              )
            )
          }
        />
      )

    case "block-bunker-meter":
      return (
        <div className="max-w-3xl">
          <BunkerMeterForm
            initialDraft={SAMPLE_BUNKER_DRAFT}
            onSubmit={(draft, computed) =>
              setLastActionNote(
                `Recorded ${computed.netVolume} ${draft.unit} for ${draft.vesselName}`
              )
            }
            density={density}
          />
        </div>
      )

    case "comp-baggage-tag":
      return (
        <div className="flex flex-col items-start gap-4">
          <ControlsBar title="Paper Width">
            {(["80mm", "58mm"] as const).map((w) => (
              <Button
                key={w}
                type="button"
                size="xs"
                variant={baggageWidth === w ? "default" : "outline"}
                onClick={() => setBaggageWidth(w)}
              >
                {w}
              </Button>
            ))}
          </ControlsBar>
          <BaggageTagLabel tag={SAMPLE_BAGGAGE_TAG} paperWidth={baggageWidth} />
        </div>
      )

    case "block-pids-display":
      return (
        <div className="flex flex-col gap-4">
          <ControlsBar title="Kiosk Theme">
            {(["dark", "light", "high"] as const).map((t) => (
              <Button
                key={t}
                type="button"
                size="xs"
                variant={pidsTheme === t ? "default" : "outline"}
                onClick={() => setPidsTheme(t)}
              >
                {t}
              </Button>
            ))}
          </ControlsBar>
          <PidsDisplayBoard
            terminalName="Puteri Harbour International Terminal"
            terminalCode="MYPTH"
            timezone="Asia/Kuala_Lumpur"
            rows={SAMPLE_PIDS_ROWS}
            theme={pidsTheme}
            pageSize={5}
            rotateIntervalMs={0}
            nowIso="2026-12-22T01:28:15Z"
            announcement="NS-204 to Batam Centre is now boarding at Gate B2 / Jetty 1."
          />
        </div>
      )

    default:
      return null
  }
}
