const nav = document.querySelector("#nav");
const toggle = document.querySelector(".toggle");
const menus = [...nav.querySelectorAll("details")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function closeMenus(except) {
  for (const menu of menus) if (menu !== except) menu.open = false;
}
function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  if (!open) closeMenus();
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menus.forEach((menu) =>
  menu.addEventListener("toggle", () => {
    if (menu.open) closeMenus(menu);
  }),
);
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
  document.querySelectorAll(".watch").forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      dialog.showModal();
      video.play().catch(() => {}); // Native controls remain available if playback needs a gesture.
    }),
  );
  dialog.addEventListener("close", () => video.pause());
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
if (viewer && window.WebGLRenderingContext && window.DecompressionStream) {
  const launch = viewer.querySelector(".launch");
  const status = viewer.querySelector(".model-note");
  launch.hidden = false;
  launch.addEventListener("click", async () => {
    launch.disabled = true;
    status.textContent = "Loading model…";
    try {
      const { openModel } = await import("./model.js");
      await openModel(viewer);
    } catch {
      status.textContent = "3D unavailable. Showing the illustration.";
    } finally {
      launch.disabled = false;
    }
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
    else
      steps.forEach((other) => {
        if (step !== other) other.open = false;
      });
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
  function draw() {
    busy = false;
    if (reduced.matches) {
      scanTarget?.style.removeProperty("--power");
      return;
    }
    if (scanTarget) {
      const rect = scanTarget.getBoundingClientRect();
      const viewport = scanTarget.querySelector(".viewport") || scanTarget;
      const image = viewport.getBoundingClientRect();
      const visibleDistance = image.top + scrollY + image.height * 0.13;
      const scrollDistance = Math.min(rect.height, visibleDistance, document.documentElement.scrollHeight - innerHeight);
      const amount = scrollDistance > 0 ? Math.min(1, Math.max(0, scrollY / scrollDistance)) : 0;
      scanTarget.style.setProperty("--scan", 63 - amount * 50 + "%");
      scanTarget.style.setProperty("--power", Math.sin(amount * Math.PI));
    }
    if (flow && automatic && document.body.clientWidth > 760) {
      const y = flow.getBoundingClientRect().top;
      if (y < innerHeight && y > -flow.offsetHeight) {
        const index = Math.min(3, Math.max(0, Math.floor((0.61 - y / innerHeight) * 4.8)));
        if (!steps[index].open) steps[index].open = true;
      }
    }
  }
  const schedule = () => {
    if (!busy) requestAnimationFrame(draw);
    busy = true;
  };
  window.addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", schedule);
  draw();
}
