import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "After the divorce, I changed the Wi-Fi password — he kept the house, I kept him guessing.";

function gateError(text: string): string | null {
  const chars = [...text].length;
  if (chars < 1 || chars > 140) return `length ${chars} outside 1..140`;
  if (text.trim().length === 0) return "only whitespace";
  if (/[\r\n]/.test(text)) return "not a single line";
  if (!text.includes("Wi-Fi password")) return "not about Wi-Fi passwords";
  return null;
}

function selfTest(): void {
  const bad = ["", "   ", "x".repeat(141), "two\nlines", "a joke about soup"];
  for (const sample of bad) {
    if (gateError(sample) === null) {
      throw new Error(`self-test: bad sample accepted: ${JSON.stringify(sample)}`);
    }
  }
  const err = gateError(ENTRY);
  if (err !== null) throw new Error(`self-test: entry rejected: ${err}`);
}

selfTest();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const file = join(outDir, "entry.txt");
writeFileSync(file, ENTRY, "utf8");

const readBack = readFileSync(file, "utf8");
if (readBack !== ENTRY) throw new Error("read-back mismatch");
const err = gateError(readBack);
if (err !== null) throw new Error(`gate failed on read-back: ${err}`);

console.log(readBack);
console.log(
  `chars=${[...readBack].length} bytes=${Buffer.byteLength(readBack, "utf8")}`,
);
