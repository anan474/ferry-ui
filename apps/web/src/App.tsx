import * as React from "react"
import type { CurrencyCode, FerryDensity } from "@ferry-ui/core"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Separator } from "@workspace/ui/components/separator"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { cn } from "@workspace/ui/lib/utils"
import {
  AnchorIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  PanelLeftIcon,
  SearchIcon,
  ShipIcon,
  XIcon,
} from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import {
  DEFAULT_STORY_ID,
  STORIES,
  STORY_SECTIONS,
  type StoryMeta,
  type StorySection,
} from "@/stories/catalog"
import { StoryCanvas } from "@/stories/story-views"

type DisplayMode = "light" | "dark" | "high-contrast"

function getInitialStoryId(): string {
  if (typeof window === "undefined") return DEFAULT_STORY_ID
  const hash = window.location.hash.replace(/^#/, "")
  return STORIES.some((story) => story.id === hash) ? hash : DEFAULT_STORY_ID
}

function groupBySectionAndFolder(stories: readonly StoryMeta[]) {
  const result = new Map<StorySection, Map<string, StoryMeta[]>>()
  for (const section of STORY_SECTIONS) {
    result.set(section, new Map())
  }
  for (const story of stories) {
    const sectionMap = result.get(story.section)!
    const list = sectionMap.get(story.group) ?? []
    list.push(story)
    sectionMap.set(story.group, list)
  }
  return result
}

export function App() {
  const { setTheme } = useTheme()
  const [density, setDensity] = React.useState<FerryDensity>("default")
  const [currency, setCurrency] = React.useState<CurrencyCode>("MYR")
  const [displayMode, setDisplayMode] = React.useState<DisplayMode>("light")
  const [activeStoryId, setActiveStoryId] =
    React.useState<string>(getInitialStoryId)
  const [query, setQuery] = React.useState("")
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [copiedItem, setCopiedItem] = React.useState<string | null>(null)

  const activeStory =
    STORIES.find((story) => story.id === activeStoryId) ?? STORIES[0]!

  const filteredStories = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return STORIES
    return STORIES.filter(
      (story) =>
        story.title.toLowerCase().includes(q) ||
        story.group.toLowerCase().includes(q) ||
        story.section.toLowerCase().includes(q) ||
        story.registryName.toLowerCase().includes(q)
    )
  }, [query])

  const groupedStories = React.useMemo(
    () => groupBySectionAndFolder(filteredStories),
    [filteredStories]
  )

  const selectStory = React.useCallback((storyId: string) => {
    setActiveStoryId(storyId)
    setSidebarOpen(false)
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${storyId}`)
    }
  }, [])

  const handleDisplayModeChange = (values: string[]) => {
    const next = values[0] as DisplayMode | undefined
    if (!next) return
    setDisplayMode(next)
    setTheme(next === "dark" ? "dark" : "light")
  }

  const copyCommand = async (itemName: string) => {
    const cmd = `pnpm dlx shadcn@latest add anan474/ferry-ui/${itemName}`
    try {
      await navigator.clipboard.writeText(cmd)
      setCopiedItem(itemName)
      window.setTimeout(() => setCopiedItem(null), 1500)
    } catch {
      setCopiedItem(null)
    }
  }

  const installCommand = `pnpm dlx shadcn@latest add anan474/ferry-ui/${activeStory.registryName}`

  return (
    <div
      data-density={density}
      data-contrast={displayMode === "high-contrast" ? "high" : undefined}
      className="flex min-h-svh bg-background text-foreground"
    >
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close stories sidebar"
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Storybook Sidebar */}
      <aside
        aria-label="Storybook navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r bg-card transition-transform duration-150 lg:sticky lg:top-0 lg:h-svh lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShipIcon className="size-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight">
                ferry-ui
              </span>
              <Badge variant="secondary" className="text-[10px]">
                ui-sdk
              </Badge>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="lg:hidden"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <XIcon />
          </Button>
        </div>

        <div className="px-3 pb-3">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Filter stories"
              placeholder="Find components..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        <Separator />

        <nav
          aria-label="Stories"
          className="flex-1 overflow-y-auto px-2.5 py-3"
        >
          {STORY_SECTIONS.map((section) => {
            const folders = groupedStories.get(section)
            if (!folders || folders.size === 0) return null
            return (
              <div key={section} className="mb-4 last:mb-0">
                <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {section}
                </div>
                <div className="flex flex-col gap-2">
                  {Array.from(folders.entries()).map(([group, items]) => (
                    <div key={group} className="flex flex-col gap-0.5">
                      <div className="px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {group}
                      </div>
                      {items.map((story) => {
                        const isActive = story.id === activeStory.id
                        return (
                          <Button
                            key={story.id}
                            type="button"
                            size="sm"
                            variant={isActive ? "default" : "ghost"}
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => selectStory(story.id)}
                            className={cn(
                              "h-7 justify-start px-2.5 text-xs",
                              !isActive && "font-normal text-foreground/85"
                            )}
                          >
                            <span className="truncate">{story.title}</span>
                          </Button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {filteredStories.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              No stories matching &ldquo;{query}&rdquo;
            </p>
          )}
        </nav>

        <Separator />

        <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5 font-mono">
            <AnchorIcon className="size-3" />
            <span>@ferry-ui/core</span>
          </div>
          <Button
            variant="ghost"
            size="xs"
            render={<a href="/llms.txt" target="_blank" rel="noreferrer" />}
          >
            llms.txt
            <ExternalLinkIcon data-icon="inline-end" />
          </Button>
        </div>
      </aside>

      {/* Main Storybook Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Canvas Toolbar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b bg-background/95 px-4 py-2.5 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              className="lg:hidden"
              aria-label="Open stories sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <PanelLeftIcon />
            </Button>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="hidden text-muted-foreground sm:inline">
                {activeStory.section}
              </span>
              <span className="hidden text-muted-foreground sm:inline">/</span>
              <span className="text-muted-foreground">{activeStory.group}</span>
              <span className="text-muted-foreground">/</span>
              <span className="font-semibold text-foreground">
                {activeStory.title}
              </span>
            </div>
            <Badge variant="outline" className="hidden font-mono text-[10px] md:inline-flex">
              {activeStory.registryType.replace("registry:", "")}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              aria-label="Density mode"
              variant="outline"
              size="sm"
              spacing={0}
              deselectable={false}
              value={[density]}
              onValueChange={(values) => {
                const next = values[0] as FerryDensity | undefined
                if (next) setDensity(next)
              }}
            >
              <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
              <ToggleGroupItem value="default">Default</ToggleGroupItem>
              <ToggleGroupItem value="touch">Touch</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              aria-label="Display currency"
              variant="outline"
              size="sm"
              spacing={0}
              deselectable={false}
              value={[currency]}
              onValueChange={(values) => {
                const next = values[0] as CurrencyCode | undefined
                if (next) setCurrency(next)
              }}
            >
              <ToggleGroupItem value="MYR">MYR</ToggleGroupItem>
              <ToggleGroupItem value="SGD">SGD</ToggleGroupItem>
              <ToggleGroupItem value="IDR">IDR</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              aria-label="Surface contrast mode"
              variant="outline"
              size="sm"
              spacing={0}
              deselectable={false}
              value={[displayMode]}
              onValueChange={handleDisplayModeChange}
            >
              <ToggleGroupItem value="light">Light</ToggleGroupItem>
              <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
              <ToggleGroupItem value="high-contrast">Glare</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </header>

        {/* Canvas Header & Stage */}
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="text-xl font-semibold tracking-tight">
                {activeStory.title}
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground">
                {activeStory.description}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <code className="hidden rounded-md bg-muted px-2.5 py-1.5 font-mono text-[11px] xl:inline-block">
                {installCommand}
              </code>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                aria-label={`Copy install command for ${activeStory.registryName}`}
                onClick={() => copyCommand(activeStory.registryName)}
              >
                {copiedItem === activeStory.registryName ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copiedItem === activeStory.registryName
                  ? "Copied"
                  : "Copy add cmd"}
              </Button>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/20 p-4 sm:p-6">
            <StoryCanvas
              storyId={activeStory.id}
              density={density}
              currency={currency}
              copiedItem={copiedItem}
              onCopyCommand={copyCommand}
              onSelectStory={selectStory}
            />
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-[11px] text-muted-foreground">
            <span>source: {activeStory.sourcePath}</span>
            <span>registry: {activeStory.registryName}</span>
          </footer>
        </main>
      </div>
    </div>
  )
}
