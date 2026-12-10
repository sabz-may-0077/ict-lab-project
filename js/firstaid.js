/* =========================================================
   Person 2 JavaScript: firstaid.html + cpr.html
   Each block only runs if its elements exist on the page.
   ========================================================= */

/* ---------- 1. Mobile menu ---------- */
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");
if (menuBtn) {
  menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
}

/* ---------- 2. Show / hide each first-aid topic ---------- */
const topics = document.querySelectorAll(".topic");
topics.forEach((topic) => {
  const head = topic.querySelector(".topic-head");
  head.addEventListener("click", () => {
    topic.classList.toggle("open");
    head.setAttribute("aria-expanded", topic.classList.contains("open"));
  });
});

/* Open all / close all buttons */
const openAll = document.getElementById("openAll");
const closeAll = document.getElementById("closeAll");
if (openAll) openAll.addEventListener("click", () => topics.forEach((t) => t.classList.add("open")));
if (closeAll) closeAll.addEventListener("click", () => topics.forEach((t) => t.classList.remove("open")));

/* ---------- 3. Search box + filter chips ---------- */
const searchInput = document.getElementById("search");
const chips = document.querySelectorAll(".chip");
const noResults = document.querySelector(".no-results");
let activeFilter = "all";

function filterTopics() {
  const text = searchInput ? searchInput.value.toLowerCase().trim() : "";
  let shown = 0;

  topics.forEach((topic) => {
    const matchesText = topic.textContent.toLowerCase().includes(text);
    const matchesChip = activeFilter === "all" || topic.dataset.topic === activeFilter;
    const show = matchesText && matchesChip;
    topic.style.display = show ? "" : "none";
    if (show) shown++;
  });

  if (noResults) noResults.style.display = shown === 0 ? "block" : "none";
}

if (searchInput) searchInput.addEventListener("input", filterTopics);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    filterTopics();
  });
});

/* ---------- 4. First-aid kit checklist with progress bar ---------- */
const kitItems = document.querySelectorAll(".kit-item input");
const kitBar = document.getElementById("kitBar");
const kitText = document.getElementById("kitText");

function updateKit() {
  let done = 0;
  kitItems.forEach((box) => {
    box.parentElement.classList.toggle("done", box.checked);
    if (box.checked) done++;
  });
  const percent = Math.round((done / kitItems.length) * 100);
  kitBar.style.width = percent + "%";
  kitText.textContent = done + " of " + kitItems.length + " items ready (" + percent + "%)";
}
if (kitItems.length) {
  kitItems.forEach((box) => box.addEventListener("change", updateKit));
  updateKit();
}

/* ---------- 5. CPR compression trainer (cpr.html) ---------- */
const startBtn = document.getElementById("startCpr");
if (startBtn) {
  const stopBtn = document.getElementById("stopCpr");
  const pulse = document.querySelector(".pulse");
  const countEl = document.getElementById("count");
  const phaseEl = document.getElementById("phase");
  const modeBtns = document.querySelectorAll("[data-mode]");

  const BPM = 110;                 // guideline: 100-120 per minute
  const beatTime = 60000 / BPM;    // milliseconds between pushes
  let timer = null;
  let count = 0;
  let mode = "hands";              // "hands" = hands-only, "breaths" = 30:2
  let audio = null;

  // Short "beep" made with the Web Audio API (no sound file needed)
  function beep(freq) {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.07);
    } catch (e) { /* sound not supported, carry on silently */ }
  }

  function tick() {
    count++;
    countEl.textContent = count;
    pulse.classList.add("beat");
    setTimeout(() => pulse.classList.remove("beat"), 120);
    beep(count === 30 ? 1100 : 750);

    if (mode === "breaths" && count === 30) {
      // pause for 2 rescue breaths, then start again
      clearInterval(timer);
      phaseEl.textContent = "Give 2 rescue breaths";
      setTimeout(() => {
        if (timer === null) return;   // stopped during the pause
        count = 0;
        countEl.textContent = 0;
        phaseEl.textContent = "Push hard and fast";
        timer = setInterval(tick, beatTime);
      }, 4000);
    } else if (mode === "hands" && count === 30) {
      count = 0; // keep counting in sets of 30
    }
  }

  startBtn.addEventListener("click", () => {
    if (timer !== null) return;
    count = 0;
    countEl.textContent = 0;
    phaseEl.textContent = "Push hard and fast";
    timer = setInterval(tick, beatTime);
  });

  stopBtn.addEventListener("click", () => {
    clearInterval(timer);
    timer = null;
    phaseEl.textContent = "Stopped";
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.mode;
    });
  });
}

/* ---------- 6. Print button ---------- */
const printBtn = document.getElementById("printBtn");
if (printBtn) printBtn.addEventListener("click", () => window.print());

/* ---------- 7. Back-to-top button ---------- */
const backTop = document.querySelector(".back-top");
if (backTop) {
  window.addEventListener("scroll", () => backTop.classList.toggle("show", window.scrollY > 500));
  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- 8. Fade-in animation when sections scroll into view ---------- */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("visible"));
}

/* ---------- 9. Open a topic directly from a link like firstaid.html#burns ---------- */
if (location.hash) {
  const target = document.querySelector(location.hash);
  if (target && target.classList.contains("topic")) target.classList.add("open");
}
