/* Whole Donuts — Universal Entry engine.
   Powers universal-entry.html: draws the stick figures, holds the five
   private choices in memory only, and routes youth to The Table and
   adults to The Counter by high-school graduation year.

   The promise, same as every engine page: nothing is stored, sent, or
   collected. No storage, no cookies, no network calls — the sequence
   lives in this page's memory and ends when the visitor leaves it. */
"use strict";

/* ---- Figure drawing -------------------------------------------------
   One line figure, many poses. Coordinates follow the shared figure
   style (viewBox 0 0 54 110, round caps): head circle, torso, arms,
   legs. Youth figures are the same drawing at a smaller scale;
   the woman/girl figures add a simple skirt. */
const FIGURE_POSES = {
  "adult-man":    { arms: [[27, 48, 14, 62], [27, 48, 40, 62]], legs: [[27, 74, 18, 98], [27, 74, 36, 98]] },
  "adult-woman":  { arms: [[27, 48, 14, 62], [27, 48, 40, 62]], legs: [[22, 78, 18, 98], [32, 78, 36, 98]], skirt: true },
  "youth-boy":    { arms: [[27, 48, 14, 62], [27, 48, 40, 62]], legs: [[27, 74, 18, 98], [27, 74, 36, 98]], scale: 0.82 },
  "youth-girl":   { arms: [[27, 48, 14, 62], [27, 48, 40, 62]], legs: [[22, 78, 18, 98], [32, 78, 36, 98]], skirt: true, scale: 0.82 },
  calm:           { arms: [[27, 48, 15, 66], [27, 48, 39, 66]], legs: [[27, 74, 18, 98], [27, 74, 36, 98]] },
  overwhelmed:    { arms: [[27, 48, 16, 30], [27, 48, 38, 30]], legs: [[27, 74, 14, 98], [27, 74, 40, 98]] },
  hopeful:        { arms: [[27, 48, 15, 64], [27, 48, 40, 32]], legs: [[27, 74, 18, 98], [27, 74, 36, 98]] },
  steady:         { arms: [[27, 48, 12, 50], [27, 48, 42, 50]], legs: [[27, 74, 18, 98], [27, 74, 36, 98]] },
  proud:          { arms: [[27, 48, 13, 30], [27, 48, 41, 30]], legs: [[27, 74, 19, 98], [27, 74, 35, 98]] },
  peaceful:       { arms: [[27, 48, 20, 68], [27, 48, 34, 68]], legs: [[27, 74, 19, 98], [27, 74, 35, 98]] }
};

function figureSVG(key) {
  const pose = FIGURE_POSES[key] || FIGURE_POSES["adult-man"];
  const line = (pts) => `<line x1="${pts[0]}" y1="${pts[1]}" x2="${pts[2]}" y2="${pts[3]}"></line>`;
  let body = `<circle cx="27" cy="18" r="10"></circle>` + line([27, 28, 27, 74]);
  if (pose.skirt) {
    body += line([27, 56, 18, 78]) + line([27, 56, 36, 78]) + line([18, 78, 36, 78]);
  }
  body += line(pose.arms[0]) + line(pose.arms[1]) + line(pose.legs[0]) + line(pose.legs[1]);
  if (pose.scale) {
    body = `<g transform="translate(27 110) scale(${pose.scale}) translate(-27 -110)">${body}</g>`;
  }
  return `<svg viewBox="0 0 54 110" role="presentation" focusable="false" aria-hidden="true">${body}</svg>`;
}

/* ---- The lane decision (pure; tested in tests/universal-entry.test.js)
   The graduation year selects the lane, as the page says: a year still
   ahead means the under-college path — The Table — and asks for the
   on-page confirmation. A year reached or passed means The Counter. */
const MIN_GRAD_YEAR = 1900;
const MAX_YEARS_AHEAD = 15;

function decideLane(input, currentYear) {
  const missing = [];
  if (!input.base) missing.push("choose your stick figure in step 1");
  if (!input.present) missing.push("choose how you feel right now in step 2");
  if (!input.future) missing.push("choose how you hope to feel in step 3");

  const year = Number.parseInt(input.gradYear, 10);
  const yearValid = Number.isInteger(year) && year >= MIN_GRAD_YEAR && year <= currentYear + MAX_YEARS_AHEAD;
  if (!yearValid) missing.push("add your high school graduation year in step 4");

  let lane = null;
  let destination = null;
  let needsConfirm = false;
  if (yearValid) {
    if (year > currentYear) {
      lane = "youth";
      destination = "table.html";
      needsConfirm = true;
    } else {
      lane = "adult";
      destination = "counter.html";
    }
  }
  if (needsConfirm && !input.underCollegeConfirmed) {
    missing.push("tick the under-college confirmation in step 5");
  }
  return { missing, lane, destination, needsConfirm };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { decideLane, figureSVG, FIGURE_POSES, MIN_GRAD_YEAR, MAX_YEARS_AHEAD };
}

/* ---- Page wiring (browser only) ------------------------------------ */
if (typeof document !== "undefined") {
  const state = { base: null, present: null, future: null, gradYear: "", underCollegeConfirmed: false };

  const drawFigures = () => {
    document.querySelectorAll(".figure-card, .emotion-card").forEach((card) => {
      const key = card.dataset.base || card.dataset.present || card.dataset.future;
      const slot = card.querySelector(".stick-figure");
      if (key && slot) slot.innerHTML = figureSVG(key);
    });
  };

  const wireGroup = (selector, field) => {
    const cards = Array.from(document.querySelectorAll(selector));
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        cards.forEach((c) => { c.classList.remove("selected"); c.setAttribute("aria-pressed", "false"); });
        card.classList.add("selected");
        card.setAttribute("aria-pressed", "true");
        state[field] = card.dataset.base || card.dataset.present || card.dataset.future;
      });
    });
  };

  const init = () => {
    drawFigures();
    wireGroup(".figure-card", "base");
    wireGroup("#present-emotions .emotion-card", "present");
    wireGroup("#future-emotions .emotion-card", "future");

    const yearInput = document.getElementById("gradYear");
    const confirmation = document.getElementById("collegeConfirmation");
    const confirmBox = document.getElementById("underCollegeConfirmed");
    const routeButton = document.getElementById("routeButton");
    const routeMessage = document.getElementById("routeMessage");
    if (!yearInput || !routeButton || !routeMessage) return;

    const refreshConfirmation = () => {
      state.gradYear = yearInput.value;
      const { needsConfirm } = decideLane(state, new Date().getFullYear());
      if (confirmation) confirmation.hidden = !needsConfirm;
    };
    yearInput.addEventListener("input", refreshConfirmation);
    if (confirmBox) {
      confirmBox.addEventListener("change", () => { state.underCollegeConfirmed = confirmBox.checked; });
    }

    routeButton.addEventListener("click", () => {
      state.gradYear = yearInput.value;
      state.underCollegeConfirmed = confirmBox ? confirmBox.checked : false;
      const result = decideLane(state, new Date().getFullYear());
      if (result.missing.length) {
        routeMessage.textContent = "One more crumb: " + result.missing[0] + ". Take your time — your lane is here when you are ready.";
        return;
      }
      const place = result.lane === "youth" ? "The Table" : "The Counter";
      routeMessage.textContent = "Your lane is open — taking you to " + place + ". Just try, and pass it on.";
       if (typeof window.WDEntryComplete === "function") window.WDEntryComplete();
      window.setTimeout(() => { window.location.assign("pass.html"); }, 700);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}
