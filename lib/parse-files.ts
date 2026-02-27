export interface ParsedFile {
  path: string;
  content: string;
}

export function parseFilesFromStream(text: string): ParsedFile[] {
  const files: ParsedFile[] = [];
  const regex = /===FILE:\s*(.+?)===\n([\s\S]*?)===END===/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    files.push({ path: match[1].trim(), content: match[2].trimEnd() });
  }
  return files;
}

export function getCurrentFile(text: string): string | null {
  const lastFileStart = text.lastIndexOf("===FILE:");
  if (lastFileStart === -1) return null;
  const lastFileEnd = text.indexOf("===END===", lastFileStart);
  if (lastFileEnd !== -1) return null;
  const nameEnd = text.indexOf("===\n", lastFileStart);
  if (nameEnd === -1) return null;
  return text.slice(lastFileStart + 8, nameEnd).trim();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
}
