import fs from "node:fs"
import path from "node:path"

const REGISTRY_DIR = path.resolve(process.cwd(), "apps/web/public/r")

const CONTENT_REWRITES = [
  [/@workspace\/ui\/components\//g, () => "@/components/ui/"],
  [/@ferry-ui\/core\/schemas/g, () => "@/lib/ferry/schemas"],
  [/@ferry-ui\/core\/utils/g, () => "@/lib/ferry/utils"],
  [/@ferry-ui\/core\/fixtures/g, () => "@/lib/ferry/fixtures"],
  [/from\s+(["'])\.\.\/schemas\1/g, (_m, q) => `from ${q}./schemas${q}`],
  [/from\s+(["'])\.\.\/utils\1/g, (_m, q) => `from ${q}./utils${q}`],
  [/from\s+(["'])\.\.\/fixtures\1/g, (_m, q) => `from ${q}./fixtures${q}`],
]

const FORBIDDEN_PATTERNS = [
  { label: "@workspace/ alias", regex: /@workspace\// },
  { label: "@ferry-ui/ alias", regex: /@ferry-ui\// },
  { label: "broken regex capture token", regex: /from\s+\$1/ },
  {
    label: "unflattened relative core import",
    regex: /from\s+["']\.\.\/(schemas|utils|fixtures)["']/,
  },
]

if (!fs.existsSync(REGISTRY_DIR)) {
  console.error(`Registry output directory not found: ${REGISTRY_DIR}`)
  process.exit(1)
}

const files = fs
  .readdirSync(REGISTRY_DIR)
  .filter((name) => name.endsWith(".json") && name !== "registry.json")
  .sort()

let rewrittenFiles = 0
let totalReplacements = 0
const violations = []

for (const fileName of files) {
  const filePath = path.join(REGISTRY_DIR, fileName)
  const raw = fs.readFileSync(filePath, "utf8")
  const item = JSON.parse(raw)

  if (!Array.isArray(item.files)) continue

  let changed = false
  for (const entry of item.files) {
    if (typeof entry.content !== "string") continue
    const ext = path.extname(entry.path ?? "").toLowerCase()
    const isCodeFile = /\.(ts|tsx|js|jsx|mjs|cjs|css)$/.test(ext)
    if (!isCodeFile) continue

    let next = entry.content
    for (const [pattern, replacer] of CONTENT_REWRITES) {
      next = next.replace(pattern, (...args) => {
        totalReplacements += 1
        return replacer(...args)
      })
    }
    if (next !== entry.content) {
      entry.content = next
      changed = true
    }

    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(entry.content)) {
        violations.push(`${fileName} -> ${entry.path}: remaining ${rule.label}`)
      }
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, JSON.stringify(item, null, 2) + "\n", "utf8")
    rewrittenFiles += 1
  }
}

if (violations.length > 0) {
  console.error("Registry post-build assertion failed:")
  for (const v of violations) console.error(`  - ${v}`)
  process.exit(1)
}

console.log(
  `postbuild-registry: checked ${files.length} items, rewrote ${rewrittenFiles} files (${totalReplacements} imports), 0 forbidden imports remaining.`
)
