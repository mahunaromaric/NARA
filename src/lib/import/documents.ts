const MAX_SIZE_BYTES = 200 * 1024

const SUPPORTED_EXTENSIONS = new Set([
  ".txt",
  ".md",
  ".markdown",
  ".json",
  ".html",
])

export interface ImportedDocument {
  title: string
  type: string
  content: string
  tags: string[]
}

export function isSupported(name: string): boolean {
  const lower = name.toLowerCase()
  const dot = lower.lastIndexOf(".")
  if (dot === -1) return false
  return SUPPORTED_EXTENSIONS.has(lower.slice(dot))
}

export function detectType(title: string): string {
  const lower = title.toLowerCase()
  if (/(cv|curriculum|resume)/.test(lower)) return "cv"
  if (/(readme)/.test(lower)) return "readme"
  if (/(article|blog)/.test(lower)) return "article"
  return "note"
}

function cleanHtml(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function titleFromName(name: string): string {
  return name.replace(/\.[^.]+$/, "")
}

export async function readTextFile(file: File): Promise<string> {
  const raw = await file.text()
  if (file.name.toLowerCase().endsWith(".html")) {
    return cleanHtml(raw)
  }
  return raw.trim()
}

export async function importFromFiles(files: File[]): Promise<ImportedDocument[]> {
  const docs: ImportedDocument[] = []
  for (const file of files) {
    if (!isSupported(file.name)) continue
    if (file.size > MAX_SIZE_BYTES) continue
    const content = await readTextFile(file)
    if (!content) continue
    docs.push({
      title: titleFromName(file.name),
      type: detectType(file.name),
      content,
      tags: [],
    })
  }
  return docs
}

export interface FolderImportResult {
  documents: ImportedDocument[]
  unsupported: string[]
  tooLarge: string[]
}

interface FileEntryLike {
  kind: "file"
  name: string
  getFile: () => Promise<File>
}

interface DirectoryHandleLike {
  kind: "directory"
  name: string
  values: () => AsyncIterableIterator<FileEntryLike | DirectoryHandleLike>
}

async function walkDirectory(
  dirHandle: DirectoryHandleLike,
  docs: ImportedDocument[],
  unsupported: string[],
  tooLarge: string[]
): Promise<void> {
  for await (const entry of dirHandle.values()) {
    if (entry.kind === "file") {
      const name = entry.name
      if (!isSupported(name)) {
        unsupported.push(name)
        continue
      }
      const file = await entry.getFile()
      if (file.size > MAX_SIZE_BYTES) {
        tooLarge.push(name)
        continue
      }
      const content = await readTextFile(file)
      if (!content) continue
      docs.push({
        title: titleFromName(name),
        type: detectType(name),
        content,
        tags: [],
      })
    } else if (entry.kind === "directory") {
      await walkDirectory(entry, docs, unsupported, tooLarge)
    }
  }
}

interface DirectoryPickerWindow extends Window {
  showDirectoryPicker?: () => Promise<DirectoryHandleLike>
}

export async function importFromFolder(): Promise<FolderImportResult> {
  const picker = (window as DirectoryPickerWindow).showDirectoryPicker
  if (typeof picker !== "function") {
    throw new Error("Non supporté")
  }

  const dirHandle = await picker()
  const documents: ImportedDocument[] = []
  const unsupported: string[] = []
  const tooLarge: string[] = []

  await walkDirectory(dirHandle, documents, unsupported, tooLarge)

  return { documents, unsupported, tooLarge }
}
