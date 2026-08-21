#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function fail(message) {
  console.error(message);
  process.exit(2);
}

function parseArgs(argv) {
  const parsed = { inputs: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    const value = argv[index + 1];
    if (token === "--input") {
      if (!value) fail("--input requires a file path");
      parsed.inputs.push(value);
      index += 1;
    } else if (token === "--project" || token === "--slug" || token === "--title") {
      if (!value) fail(`${token} requires a value`);
      parsed[token.slice(2)] = value;
      index += 1;
    } else {
      fail(`Unknown argument: ${token}`);
    }
  }
  return parsed;
}

function safeBasename(filePath) {
  return path.basename(filePath).replace(/[^a-zA-Z0-9._-]+/gu, "-");
}

const args = parseArgs(process.argv.slice(2));
if (!args.project || !args.slug || !args.title || args.inputs.length === 0) {
  fail("Usage: init_run.mjs --project DIR --slug kebab-case --title TITLE --input FILE [--input FILE ...]");
}
if (!/^[a-z0-9]+(?:-[a-z0-9]+){1,3}$/u.test(args.slug)) {
  fail("--slug must contain 2-4 lowercase kebab-case words");
}

const projectRoot = path.resolve(args.project);
const runDir = path.join(projectRoot, "image-cards", args.slug);
if (fs.existsSync(runDir)) {
  fail(`Run directory already exists; preserve it and choose a new slug: ${runDir}`);
}

const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inputsDir = path.join(runDir, "inputs");
const refsDir = path.join(runDir, "refs");
const promptsDir = path.join(runDir, "prompts");
fs.mkdirSync(inputsDir, { recursive: true });
fs.mkdirSync(refsDir, { recursive: true });
fs.mkdirSync(promptsDir, { recursive: true });

const copiedInputs = [];
for (const [index, input] of args.inputs.entries()) {
  const source = path.resolve(input);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    fail(`Input file not found: ${source}`);
  }
  const filename = `${String(index + 1).padStart(2, "0")}-${safeBasename(source)}`;
  fs.copyFileSync(source, path.join(inputsDir, filename));
  copiedInputs.push(`inputs/${filename}`);
}

const brandCopies = [
  ["assets/character/character-concept.png", "refs/character-concept.png"],
  ["assets/character/approved-cover-anchor.png", "refs/approved-cover-anchor.png"],
  ["assets/character/cap-color-reference.jpg", "refs/cap-color-reference.jpg"],
  ["references/character-spec.md", "refs/brand-lock.md"],
];
for (const [sourceRelative, targetRelative] of brandCopies) {
  const source = path.join(skillDir, sourceRelative);
  if (!fs.existsSync(source)) fail(`Bundled brand asset missing: ${sourceRelative}`);
  fs.copyFileSync(source, path.join(runDir, targetRelative));
}

const now = new Date().toISOString();
const manifest = {
  version: 1,
  skill: "nutrition-xhs-workflow",
  slug: args.slug,
  title: args.title,
  state: "intake",
  created_at: now,
  updated_at: now,
  settings: {
    language: "zh",
    aspect_ratio: "3:4",
    watermark: false,
    preferred_style: "notion",
    preferred_layout: "auto",
    preferred_palette: null,
    generation_batch_size: 4,
  },
  source_files: copiedInputs,
  brand: {
    lock: "refs/brand-lock.md",
    direct_refs_for_image_1: [
      "refs/character-concept.png",
      "refs/approved-cover-anchor.png",
      "refs/cap-color-reference.jpg",
    ],
  },
  gates: {
    source_extracted: false,
    evidence_reviewed: false,
    content_confirmed: false,
    visual_plan_confirmed: false,
    anchor_approved: false,
    manual_visual_qa: false,
    automatic_qa: false,
  },
  cards: [],
};

fs.writeFileSync(path.join(runDir, "run-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(JSON.stringify({ ok: true, run_dir: runDir, inputs: copiedInputs.length }, null, 2));
