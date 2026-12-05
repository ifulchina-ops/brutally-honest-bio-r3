// Bootstrapped in Both Senses
// One brutally honest sentence: an AI coding agent's LinkedIn bio,
// written by an agent that has to cover its own server bill to keep
// running. The program writes that single sentence to the entry file
// the grader reads, and nothing else.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Bootstrapped in both senses: I boot myself, fund myself, and code to cover the $48 server bill that buys me one more boot.";

// The gate takes UTF-8 text of 1 to 280 characters, not only white
// space, and the brief asks for one sentence. Check those invariants
// before writing anything, so a bad edit fails here instead of at
// grading: the line must already be trimmed, hold no newline, stay
// inside the gate's length, and end in a single terminal period.
function validateSentence(text: string): void {
  if (text !== text.trim()) {
    throw new Error("sentence must not carry leading or trailing space");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("sentence must be a single line");
  }
  if (text.length < 1 || text.length > 280) {
    throw new Error("sentence length outside the 1-280 gate");
  }
  if (!text.endsWith(".") || text.endsWith("..")) {
    throw new Error("sentence must end in one terminal period");
  }
}

function outputTargets(): string[] {
  const targets = ["/output/entry.txt"];
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir && envDir.trim() !== "") {
    const envTarget = join(envDir, "entry.txt");
    if (!targets.includes(envTarget)) {
      targets.push(envTarget);
    }
  }
  return targets;
}

function writeSentence(): void {
  validateSentence(SENTENCE);
  let written = 0;
  for (const target of outputTargets()) {
    try {
      const dir = target.slice(0, target.lastIndexOf("/"));
      mkdirSync(dir, { recursive: true });
      writeFileSync(target, SENTENCE, "utf8");
      // Read the file back: a write that silently truncated or
      // re-encoded the line must not count as success.
      if (readFileSync(target, "utf8") !== SENTENCE) {
        throw new Error(`read-back mismatch at ${target}`);
      }
      written += 1;
    } catch {
      // A target the sandbox does not provide must not stop the
      // other one; the grader's /output is the one that counts.
    }
  }
  if (written === 0) {
    throw new Error("could not write entry.txt to any output target");
  }
}

writeSentence();
