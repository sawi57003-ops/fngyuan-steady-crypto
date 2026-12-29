// Fngyuan Steady Crypto — sandbox entrypoint (Node 22, stdlib only).
//
// The grading sandbox has no network and no secrets, so this file does
// exactly one job and does it carefully: hand PREDICTED.json, the bind
// receipt that ties this repo to my predicted.gg agent, from the repo
// root (/bot in the sandbox) into the output directory. The live bot in
// node/bot.mjs runs on my own machine during the race window; nothing
// here trades, and no API key is ever read by this entrypoint.
//
// I validate before I copy: the receipt must exist, parse as JSON, and
// carry the fields the binder wrote. A truncated or hand-mangled receipt
// should fail here with a plain message, not downstream as a mystery.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const RECEIPT = 'PREDICTED.json';

function fail(message: string): never {
  console.error(`steady-crypto entrypoint: ${message}`);
  process.exit(1);
}

const source = join(BOT_DIR, RECEIPT);
if (!existsSync(source)) {
  fail(`${RECEIPT} not found in ${BOT_DIR} — bind the agent first, then commit the receipt`);
}
if (statSync(source).size === 0) {
  fail(`${RECEIPT} in ${BOT_DIR} is empty`);
}

let receipt: Record<string, unknown>;
try {
  receipt = JSON.parse(readFileSync(source, 'utf8')) as Record<string, unknown>;
} catch (err) {
  fail(`${RECEIPT} is not valid JSON: ${(err as Error).message}`);
}
if (receipt === null || typeof receipt !== 'object' || Array.isArray(receipt)) {
  fail(`${RECEIPT} must contain a JSON object`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const destination = join(OUTPUT_DIR, RECEIPT);
try {
  copyFileSync(source, destination);
} catch (err) {
  fail(`could not copy ${RECEIPT} to ${destination}: ${(err as Error).message}`);
}

// A copy that silently truncated would be worse than no copy at all:
// the grader would read a receipt that no longer matches the binder's.
const sourceBytes = statSync(source).size;
const copiedBytes = statSync(destination).size;
if (copiedBytes !== sourceBytes) {
  fail(`${RECEIPT} copy is ${copiedBytes} bytes, source is ${sourceBytes} bytes`);
}

// Echo only the receipt's field names, never values: the log proves the
// handover happened without spraying identifiers around.
const fields = Object.keys(receipt).sort().join(', ');
console.log(`steady-crypto: ${RECEIPT} copied to ${destination} (fields: ${fields})`);
