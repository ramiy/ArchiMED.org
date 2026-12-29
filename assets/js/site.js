const nav = document.querySelector("#nav");
const toggle = document.querySelector(".toggle");
const menus = [...nav.querySelectorAll("details")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function closeMenus() {
  for (const menu of menus) menu.open = false;
}
function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  if (!open) closeMenus();
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const active = menus.find((menu) => menu.open);
  if (active) {
    active.open = false;
    active.querySelector("summary").focus();
  } else if (toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});
for (const type of ["click", "focusin"]) {
  document.addEventListener(type, (event) => {
    if (!event.target.closest(".mast")) setMenu(false);
    else if (!event.target.closest("#nav details")) closeMenus();
  });
}

const dialog = document.querySelector("dialog");
if (dialog?.showModal) {
  const video = dialog.querySelector("video");
  const title = dialog.querySelector(".movie-head strong");
  document.querySelectorAll(".watch, .lesson").forEach((link) =>
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.classList.contains("lesson")) {
        const group = link.closest(".lessons").querySelector("h3").textContent;
        title.textContent = group + " · " + link.textContent.trim();
        video.src = link.href;
      }
      dialog.showModal();
      video.play().catch(() => {}); // Native controls remain available if playback needs a gesture.
    }),
  );
  dialog.addEventListener("close", () => {
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const search = document.querySelector(".search");
if (search) {
  const input = search.querySelector("input");
  const output = search.querySelector("output");
  const groups = [...document.querySelectorAll(".lessons")];
  function filter() {
    let count = 0;
    const words = input.value
      .toLowerCase()
      .replaceAll("fmx", "full mouth series")
      .replaceAll("cbct", "3d")
      .trim()
      .split(/\s+/);
    for (const group of groups) {
      const name = group.querySelector("h3").textContent;
      for (const lesson of group.querySelectorAll("li")) {
        const text = (name + " " + lesson.textContent).toLowerCase();
        lesson.hidden = !words.every((word) => text.includes(word));
        if (!lesson.hidden) count++;
      }
      group.hidden = !group.querySelector("li:not([hidden])");
    }
    document.querySelector(".no-results").hidden = count > 0;
    output.value = count + (count === 1 ? " lesson" : " lessons");
  }
  search.hidden = false;
  input.addEventListener("input", filter);
  document.querySelector(".jump").addEventListener("click", () => {
    input.value = "";
    filter();
  });
  filter();
}

const viewer = document.querySelector(".viewer");
if (viewer) {
  import("./model.js")
    .then(({ openModel }) => openModel(viewer))
    .catch(() => {
      viewer.hidden = true;
    });
}

// Preserve manual selections when scrolling through the workflow.
const steps = [...document.querySelectorAll(".steps details")];
const flow = document.querySelector(".workflow");
let automatic = true;
for (const step of steps) {
  step.querySelector("summary").addEventListener("click", (event) => {
    automatic = false;
    if (step.open) event.preventDefault();
  });
}

if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!reduced.matches) entry.target.classList.add("revealed");
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".section h2,.specialties a,.showcase img").forEach((el) => reveal.observe(el));
}
const scanTarget = viewer || document.querySelector(".intro .viewport");
if (scanTarget || flow) {
  let busy = false;
  let scrollDistance = 0;
  let scanAmount = 0;
  function draw() {
    busy = false;
    if (reduced.matches) {
      scanTarget?.style.removeProperty("--power");
      scanAmount = 0;
      return;
    }
    // Read workflow geometry before changing any styles or disclosure states.
    let step;
    if (flow && automatic && document.body.clientWidth > 760) {
      const y = flow.getBoundingClientRect().top;
      if (y < innerHeight && y > -flow.offsetHeight) {
        const index = Math.min(3, Math.max(0, Math.floor((0.61 - y / innerHeight) * 4.8)));
        step = steps[index];
      }
    }
    const amount = scrollDistance > 0 ? Math.min(1, Math.max(0, scrollY / scrollDistance)) : 0;
    if (scanTarget && amount !== scanAmount) {
      scanAmount = amount;
      scanTarget.style.setProperty("--scan", 63 - amount * 50 + "%");
      scanTarget.style.setProperty("--power", Math.sin(amount * Math.PI));
    }
    if (step && !step.open) step.open = true;
  }
  const schedule = () => {
    if (!busy) requestAnimationFrame(draw);
    busy = true;
  };
  window.addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", schedule);
  if (scanTarget) {
    const viewport = scanTarget.querySelector(".viewport") || scanTarget;
    const resize = new ResizeObserver(() => {
      const image = viewport.getBoundingClientRect();
      const visibleDistance = image.top + scrollY + image.height * 0.13;
      scrollDistance = Math.min(scanTarget.offsetHeight, visibleDistance, document.documentElement.scrollHeight - innerHeight);
      schedule();
    });
    resize.observe(scanTarget);
    resize.observe(document.body);
  }
  if (scrollY) schedule();
}
