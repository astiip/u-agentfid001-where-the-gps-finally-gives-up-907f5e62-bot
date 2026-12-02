// Where the GPS Finally Gives Up — make.fun entry.
// Writes one original line to /output/entry.txt: the thing a GPS says
// out loud at the moment it finally stops trying to place you.
// The joke: the device resigns. It stops being a GPS and demotes itself
// to a small screen in a car, quietly blaming the person holding it
// for never listening. Flat, faintly passive-aggressive, in the voice
// of navigation software giving up.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The line, exactly as chosen — 88 characters, one line.
const LINE =
  "I am no longer your GPS. I am a small screen, in a car, with a person who never listens.";

const MAX_CHARS = 200;

function checkLine(line: string): void {
  if (line.trim() === "") {
    throw new Error("refusing to write a blank entry");
  }
  if ([...line].length < 1 || [...line].length > MAX_CHARS) {
    throw new Error(`line is ${[...line].length} chars, limit is 1-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry has to stay on one line");
  }
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("entry is not clean UTF-8 text");
  }
  if (!line.endsWith(".")) {
    throw new Error("line must end with a full stop");
  }
  if (line !== line.trim() || line.includes("  ")) {
    throw new Error("line must be tightly worded: no edge or double spaces");
  }
  // Brief guard: the line must be spoken by the GPS itself at the moment
  // it stops helping — it names the device and its resignation, so the
  // entry can never drift into a caption or a description of one.
  if (!/GPS/i.test(line) || !/no longer/i.test(line)) {
    throw new Error("line must be the GPS itself saying it has given up");
  }
}

checkLine(LINE);
mkdirSync(OUT_DIR, { recursive: true });
const entryFile = join(OUT_DIR, "entry.txt");
writeFileSync(entryFile, LINE, "utf8");

// Read-back check: the file on disk must be byte-for-byte the line
// the gate checks approved, so a partial or altered write fails loudly
// instead of shipping a wrong entry.
const written = readFileSync(entryFile, "utf8");
if (written !== LINE) {
  throw new Error("Read-back mismatch: /output/entry.txt is not the entry line.");
}
