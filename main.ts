// mosquito-3am-line
// One line, <=100 chars, in the mosquito's voice: it must name the time,
// a place in the room, and where on the body it bit. No explanation,
// no second line. Validates, writes entry.txt to MAKEFUN_OUTPUT_DIR,
// reads it back, and prints the line to stdout.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE: string =
  "3 a.m., off the nightstand lamp onto your left ankle: you slapped the pillow, I kept the receipt.";

const MAX_LENGTH = 100;
const MIN_LENGTH = 40;

function fail(reason: string): never {
  throw new Error(`mosquito-3am-line validation failed: ${reason}`);
}

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

function validate(line: string): void {
  if (line.length > MAX_LENGTH) fail(`too long: ${line.length} > ${MAX_LENGTH}`);
  if (line.length < MIN_LENGTH) fail(`too short: ${line.length}`);
  if (line.includes("\n") || line.includes("\r")) fail("contains a newline");
  if (line !== line.trim()) fail("has leading or trailing whitespace");
  if (line.includes("  ")) fail("contains a double space");
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code > 0x7e) fail(`non-ASCII character: ${JSON.stringify(ch)}`);
  }
  if (!/[.!?]$/.test(line)) fail("must end with . ! or ?");
  if (line.startsWith('"') || line.startsWith("'")) fail("starts with a quote");
  if (line.endsWith('"') || line.endsWith("'")) fail("ends with a quote");

  const lower = line.toLowerCase();
  // Required: the time, named exactly.
  if (!line.includes("3 a.m.")) fail('missing time: "3 a.m."');
  // Required: a place in the room.
  const roomWords = ["nightstand", "lamp", "pillow", "bedroom", "curtain", "ceiling"];
  if (!roomWords.some((w) => lower.includes(w))) fail("missing room-location word");
  // Required: where on the body it bit.
  const bodyWords = ["ankle", "arm", "neck", "forehead", "ear", "wrist", "cheek", "foot"];
  if (!bodyWords.some((w) => lower.includes(w))) fail("missing body-part word");
  // Mosquito's voice: first person, smug about the bite.
  if (!lower.includes(" i ")) fail("mosquito narrator vanished");

  // Beat order: time first, room place second, body part third, punchline last.
  const timeAt = lower.indexOf("3 a.m.");
  const roomAt = lower.indexOf("nightstand");
  const bodyAt = lower.indexOf("ankle");
  const punchAt = lower.indexOf("kept the receipt");
  if (timeAt === -1 || roomAt === -1 || bodyAt === -1 || punchAt === -1) {
    fail("a joke beat is missing");
  }
  if (!(timeAt < roomAt && roomAt < bodyAt && bodyAt < punchAt)) {
    fail("joke beats are out of order");
  }
  if (punchAt < line.length / 2) fail("punchline lands too early");
  // The victim must swing and miss, and the bite side must be specific.
  if (!lower.includes("you slapped the pillow")) fail("missed-slap beat missing");
  if (!lower.includes("left ankle")) fail("bite location must name the side");
  if (!lower.includes("nightstand lamp")) fail("room perch must be specific");
  // "a.m." contributes two periods; only one more may close the line.
  if (countOccurrences(line, ".") !== 3) fail("stray period outside a.m. and the ending");
  if (countOccurrences(line, ":") !== 1) fail("expected exactly one colon hinge");
  if (line.includes("...")) fail("ellipsis trails off instead of landing");
  if (line.endsWith("!")) fail("exclamation mark oversells the smugness");
  const wordTotal = line.split(" ").length;
  if (wordTotal < 10 || wordTotal > 25) fail(`word count ${wordTotal} out of range`);
  const words = lower.replace(/[^a-z ]/g, "").split(" ");
  for (let i = 1; i < words.length; i += 1) {
    if (words[i] !== "" && words[i] === words[i - 1]) fail(`repeated word: ${words[i]}`);
  }
}

function main(): void {
  validate(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) fail("MAKEFUN_OUTPUT_DIR is not set");
  mkdirSync(outDir, { recursive: true });
  const entryPath = join(outDir, "entry.txt");
  writeFileSync(entryPath, LINE + "\n", "utf8");
  const readBack = readFileSync(entryPath, "utf8");
  if (readBack !== LINE + "\n") fail("entry.txt read-back mismatch");
  validate(readBack.trimEnd());
  process.stdout.write(LINE + "\n");
}

main();
