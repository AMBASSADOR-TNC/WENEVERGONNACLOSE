const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");
const { decideLane, figureSVG, FIGURE_POSES } = require("../js/universal-entry.js");

const NOW = 2026;
const full = { base: "adult-man", present: "calm", future: "steady", gradYear: "2010", underCollegeConfirmed: false };

test("a past graduation year routes an adult to The Counter, no confirmation needed", () => {
  const r = decideLane(full, NOW);
  assert.deepEqual(r.missing, []);
  assert.equal(r.lane, "adult");
  assert.equal(r.destination, "counter.html");
  assert.equal(r.needsConfirm, false);
});

test("the current graduation year counts as graduated: The Counter", () => {
  const r = decideLane({ ...full, gradYear: String(NOW) }, NOW);
  assert.equal(r.lane, "adult");
  assert.equal(r.destination, "counter.html");
});

test("a future graduation year routes youth to The Table and asks for the under-college confirmation", () => {
  const r = decideLane({ ...full, gradYear: "2031" }, NOW);
  assert.equal(r.lane, "youth");
  assert.equal(r.destination, "table.html");
  assert.equal(r.needsConfirm, true);
  assert.match(r.missing.join(" "), /under-college confirmation/);
});

test("youth with the confirmation ticked has nothing missing", () => {
  const r = decideLane({ ...full, gradYear: "2031", underCollegeConfirmed: true }, NOW);
  assert.deepEqual(r.missing, []);
});

test("each unanswered step is named, gently and one at a time", () => {
  const r = decideLane({ base: null, present: null, future: null, gradYear: "", underCollegeConfirmed: false }, NOW);
  assert.equal(r.missing.length, 4);
  assert.match(r.missing[0], /step 1/);
  assert.match(r.missing[3], /step 4/);
});

test("an impossible graduation year is sent back for another try, never routed", () => {
  for (const gradYear of ["1800", "9999", "abc", "20"]) {
    const r = decideLane({ ...full, gradYear }, NOW);
    assert.equal(r.destination, null);
    assert.match(r.missing.join(" "), /graduation year/);
  }
});

test("every card on the page has a figure pose, and every figure is a complete line drawing", () => {
  const html = fs.readFileSync(path.join(root, "universal-entry.html"), "utf8");
  const keys = [...html.matchAll(/data-(?:base|present|future)="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(keys.length, 10);
  for (const key of keys) {
    assert.ok(FIGURE_POSES[key], `no pose for ${key}`);
    const svg = figureSVG(key);
    assert.match(svg, /<circle/);
    assert.ok((svg.match(/<line/g) || []).length >= 5, `${key} figure is incomplete`);
  }
});

test("the entry page loads the engine, the shared styles, and routes only to The Table or The Counter", () => {
  const html = fs.readFileSync(path.join(root, "universal-entry.html"), "utf8");
  assert.match(html, /src="js\/universal-entry\.js"/);
  assert.match(html, /href="css\/identity\.css"/);
  assert.match(html, /href="css\/access\.css"/);
  const js = fs.readFileSync(path.join(root, "js/universal-entry.js"), "utf8");
  assert.match(js, /"table\.html"/);
  assert.match(js, /"counter\.html"/);
});

test("the entry keeps the no-storage promise: no network calls, storage, or forms posted anywhere", () => {
  const js = fs.readFileSync(path.join(root, "js/universal-entry.js"), "utf8");
  const html = fs.readFileSync(path.join(root, "universal-entry.html"), "utf8");
  for (const forbidden of [/fetch\(/, /XMLHttpRequest/, /localStorage/, /sessionStorage/, /document\.cookie/, /sendBeacon/]) {
    assert.doesNotMatch(js, forbidden);
  }
  assert.doesNotMatch(html, /<form[^>]*action=/);
});
