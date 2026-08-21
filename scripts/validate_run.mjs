#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const runArg = process.argv[2];
if (!runArg) {
  console.error("Usage: validate_run.mjs /absolute/or/relative/run-directory");
  process.exit(2);
}

const runDir = path.resolve(runArg);
const errors = [];
const warnings = [];
const passes = [];

function pass(message) { passes.push(`✓ ${message}`); }
function fail(message) { errors.push(`✗ ${message}`); }
function warn(message) { warnings.push(`! ${message}`); }

function requireFile(relativePath, label = relativePath) {
  const absolutePath = path.join(runDir, relativePath);
  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    fail(`${label} missing: ${relativePath}`);
    return null;
  }
  pass(`${label}: ${relativePath}`);
  return absolutePath;
}

function readPngSize(filePath) {
  const buffer = Buffer.alloc(24);
  const handle = fs.openSync(filePath, "r");
  try {
    fs.readSync(handle, buffer, 0, 24, 0);
  } finally {
    fs.closeSync(handle);
  }
  if (buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error("invalid PNG signature");
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

if (!fs.existsSync(runDir) || !fs.statSync(runDir).isDirectory()) {
  console.error(`Run directory not found: ${runDir}`);
  process.exit(2);
}

const manifestPath = requireFile("run-manifest.json");
let manifest = null;
if (manifestPath) {
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    pass("run-manifest.json is valid JSON");
  } catch (error) {
    fail(`manifest parse error: ${error.message}`);
  }
}

if (!manifest) {
  for (const message of passes) console.log(message);
  for (const message of errors) console.error(message);
  process.exit(1);
}

const states = [
  "intake",
  "researched",
  "awaiting-content-confirmation",
  "content-confirmed",
  "awaiting-visual-confirmation",
  "visual-confirmed",
  "prompts-ready",
  "anchor-generated",
  "anchor-approved",
  "rendering",
  "qa",
  "released",
];
const stateIndex = states.indexOf(manifest.state);
if (stateIndex === -1) fail(`unknown state: ${manifest.state}`);
else pass(`state: ${manifest.state}`);

if (!Array.isArray(manifest.source_files) || manifest.source_files.length === 0) {
  fail("manifest.source_files must contain at least one input");
} else {
  for (const relativePath of manifest.source_files) requireFile(relativePath, "source input");
}

for (const relativePath of [
  manifest.brand?.lock || "refs/brand-lock.md",
  "refs/character-concept.png",
  "refs/approved-cover-anchor.png",
  "refs/cap-color-reference.jpg",
]) {
  requireFile(relativePath, "brand asset");
}

function atLeast(state) {
  return stateIndex >= states.indexOf(state);
}

if (atLeast("researched")) {
  requireFile("extraction.md");
  requireFile("claims.md");
  requireFile("sources.md");
  requireFile(`source-${manifest.slug}.md`);
  requireFile("post-copy.md");
  if (manifest.gates?.source_extracted === true) pass("gate passed: source_extracted");
  else fail("gate not passed: source_extracted");
  if (manifest.gates?.evidence_reviewed === true) pass("gate passed: evidence_reviewed");
  else fail("gate not passed: evidence_reviewed");
}

if (atLeast("content-confirmed")) {
  if (manifest.gates?.content_confirmed === true) pass("gate passed: content_confirmed");
  else fail("gate not passed: content_confirmed");
}

if (atLeast("awaiting-visual-confirmation")) requireFile("analysis.md");

if (atLeast("visual-confirmed")) {
  requireFile("outline.md");
  if (manifest.gates?.visual_plan_confirmed === true) pass("gate passed: visual_plan_confirmed");
  else fail("gate not passed: visual_plan_confirmed");
}

if (atLeast("prompts-ready")) {
  if (!Array.isArray(manifest.cards) || manifest.cards.length === 0) {
    fail("manifest.cards must be non-empty at prompts-ready or later");
  } else {
    const numbers = manifest.cards.map((card) => card.number);
    const expected = manifest.cards.map((_, index) => index + 1);
    if (JSON.stringify(numbers) === JSON.stringify(expected)) pass("card numbers are continuous");
    else fail(`card numbers are not continuous: ${numbers.join(", ")}`);
    for (const card of manifest.cards) requireFile(card.prompt, `card ${card.number} prompt`);
  }
}

if (atLeast("anchor-generated")) {
  const first = manifest.cards?.[0];
  if (!first?.image) fail("card 1 image path missing");
  else requireFile(first.image, "cover anchor image");
}

if (atLeast("anchor-approved")) {
  if (manifest.gates?.anchor_approved === true) pass("gate passed: anchor_approved");
  else fail("gate not passed: anchor_approved");
}

if (atLeast("qa")) {
  const expectedRatio = 3 / 4;
  for (const card of manifest.cards || []) {
    if (card.status !== "accepted") fail(`card ${card.number} status is not accepted`);
    else pass(`card ${card.number} accepted`);
    const imagePath = card.image ? requireFile(card.image, `card ${card.number} image`) : null;
    if (imagePath) {
      try {
        const { width, height } = readPngSize(imagePath);
        if (Math.abs(width / height - expectedRatio) > 0.005) {
          fail(`card ${card.number} ratio ${width}:${height} is not 3:4`);
        } else {
          pass(`card ${card.number} dimensions ${width}×${height}`);
        }
      } catch (error) {
        fail(`card ${card.number} image error: ${error.message}`);
      }
    }
  }
}

if (manifest.state === "released") {
  for (const gate of [
    "source_extracted",
    "evidence_reviewed",
    "content_confirmed",
    "visual_plan_confirmed",
    "anchor_approved",
    "manual_visual_qa",
    "automatic_qa",
  ]) {
    if (manifest.gates?.[gate] === true) pass(`release gate passed: ${gate}`);
    else fail(`release gate not passed: ${gate}`);
  }
} else if (manifest.gates?.automatic_qa === true) {
  warn("automatic_qa is true before released state");
}

for (const message of passes) console.log(message);
for (const message of warnings) console.warn(message);
for (const message of errors) console.error(message);

if (errors.length > 0) {
  console.error(`\nValidation failed: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}
console.log(`\nValidation passed: ${passes.length} checks, ${warnings.length} warning(s).`);
