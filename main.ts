import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Final note: two sandwiches, one of them for the friend who is never
// hungry until someone else opens lunch. The care is in the packing,
// "love" carries the warmth, and "again" gives it a history — the
// punchline stays in the last words, where a sticky note lands it.
function assertEntryLineShape(line: string): string {
  const chars = [...line].length;
  const words = line.trim().split(/\s+/).filter(Boolean).length;
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (chars > 120) {
    throw new Error(`entry too long: ${chars} chars (max 120)`);
  }
  if (words > 25) {
    throw new Error(`entry too many words: ${words} words (max 25)`);
  }
  if (line !== line.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  return line;
}

const entry =
  "Two sandwiches in your bag, love: one for you, one for whoever swore they weren't hungry again.";

function validate(text: string): { chars: number; words: number } {
  const chars = [...text].length;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (chars < 1 || chars > 140) {
    throw new Error(`entry must be 1-140 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  return { chars, words };
}

function resolveOutputDir(): string {
  const preferred = process.env.MAKEFUN_OUTPUT_DIR;
  if (preferred) {
    mkdirSync(preferred, { recursive: true });
    return preferred;
  }
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    const fallback = join(process.cwd(), "out");
    mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

function assertEntryLine(text: string): void {
  // Self-check before writing: the note must stay one clean line, so a
  // stray edit cannot silently ship a broken or multi-line file.
  if (text.trim().length === 0) {
    throw new Error("assertEntryLine: entry must not be blank");
  }
  const chars = [...text].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`assertEntryLine: entry must be 1-140 characters, got ${chars}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("assertEntryLine: entry must be a single line");
  }
  if (/\s{2,}/.test(text)) {
    throw new Error("assertEntryLine: entry must not contain repeated whitespace");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("assertEntryLine: entry must end with sentence punctuation");
  }
  const sentenceEnds = text.match(/[.!?](?=\s|$)/g) ?? [];
  if (sentenceEnds.length !== 1) {
    throw new Error(
      `assertEntryLine: entry must be exactly one sentence, got ${sentenceEnds.length}`,
    );
  }
}

const { chars, words } = validate(entry);
assertEntryLine(entry);
assertEntryLineShape(entry);
const outDir = resolveOutputDir();
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");
console.log(entry);
console.log(
  `${chars} characters, ${words} words, ${Buffer.byteLength(entry, "utf8")} bytes -> ${outPath}`,
);
