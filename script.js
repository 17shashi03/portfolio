// Firebase setup: paste your web app config below (see README). These values are public identifiers, not secrets.

const firebaseConfig = { apiKey: "YOUR_API_KEY", authDomain: "YOUR_PROJECT.firebaseapp.com", projectId: "YOUR_PROJECT_ID", appId: "YOUR_APP_ID" };
const firebaseReady = !Object.values(firebaseConfig).some(v => v.startsWith("YOUR_"));
let db = null, fs = null;
async function loadFirebase() { // loaded only when configured, so the page works without it
  if (!firebaseReady || db) return;
  const V = "https://www.gstatic.com/firebasejs/10.12.2/";
  const [{ initializeApp }, store] = await Promise.all([import(V + "firebase-app.js"), import(V + "firebase-firestore.js")]);
  fs = store; db = store.getFirestore(initializeApp(firebaseConfig));
}

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Theme
const root = document.documentElement, themeBtn = $("#themeBtn");
function setTheme(t) {
  root.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch (e) {}
  themeBtn.textContent = t === "dark" ? "Light" : "Dark";
  themeBtn.setAttribute("aria-label", `Switch to ${t === "dark" ? "light" : "dark"} mode`);
}
setTheme(root.dataset.theme || "dark");
themeBtn.onclick = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");

// Typing animation (hero)
const typed = $("#typed");
if (typed) {
  const lines = ["Python, cybersecurity, IoT and DevOps basics", "Android apps and web projects", "Gaming, PCs and digital media"];
  if (reduce) typed.textContent = lines[0];
  else {
    let l = 0, c = 0, del = false;
    (function tick() {
      const t = lines[l];
      typed.textContent = t.slice(0, c);
      if (!del && c === t.length) { del = true; return setTimeout(tick, 1600); }
      if (del && c === 0) { del = false; l = (l + 1) % lines.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 25 : 55);
    })();
  }
}

// Mobile menu
const menu = $("#menu"), menuBtn = $("#menuBtn");
menuBtn.onclick = () => menuBtn.setAttribute("aria-expanded", menu.classList.toggle("open"));
$$("#menu a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

// Active nav link
const links = $$("#menu a");
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting &&
  links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id))), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

// Project filter
$$(".filters .chip").forEach(b => b.onclick = () => {
  $$(".filters .chip").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
  $$(".proj").forEach(p => p.hidden = b.dataset.f !== "all" && p.dataset.cat !== b.dataset.f);
});

// Image preview (lightbox), shared by certificates and screenshots
const lb = $("#lb"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
function openPreview(src, alt, caption) {
  lbImg.src = src; lbImg.alt = alt; lbCap.textContent = caption; lb.showModal();
}
$("#lbClose").onclick = () => lb.close();
lb.addEventListener("click", e => e.target === lb && lb.close());

// Certificates (shown as achievements; the trophy icon comes from CSS)
// IMG_DIR: images sit next to index.html. If you move them (e.g. to "assets/certificates/"), put that path here.
const IMG_DIR = "";
const certs = [
  ["Cisco Certified Support Technician (CCST) Cybersecurity", "Cisco", 2025, "cisco.png"],
  ["Introduction to Internet of Things", "NPTEL, IIT Kharagpur", 2024, "nptel-iot.jpg"],
  ["Ethical Hacking Essentials", "EC-Council", 2026, "ethical-hacking.png"],
  ["UiPath RPA Developer Foundation", "UiPath", 2026, "uipath-rpa.png"],
  ["Data Science with Python", "FutureSkills Prime (NASSCOM)", 2026, "data-science.png"],
  ["Professional DevOps", "Infosys Springboard", 2026, "devops.png"],
  ["Building Android Apps with Firebase", "Infosys Springboard", 2026, "android-firebase.png"],
];
$("#certs").append(...certs.map(([title, org, yr, file]) => {
  const b = document.createElement("button"); b.className = "cert"; b.type = "button";
  const src = encodeURI(IMG_DIR + file);
  b.innerHTML = `<img src="${src}" alt="" loading="lazy"><div class="t"><b></b><span></span></div>`;
  $("b", b).textContent = title; $("span", b).textContent = `${org} - ${yr}`;
  $("img", b).onerror = e => e.target.replaceWith(Object.assign(document.createElement("div"), { className: "ph", textContent: `${file} not found` }));
  b.onclick = () => openPreview(src, `${title} certificate`, `${title} - ${org} - ${yr}`);
  return b;
}));

// Click a Ksheeramitra screenshot to enlarge it
$$(".shots img").forEach(i => i.addEventListener("click", () => openPreview(i.currentSrc || i.src, i.alt, i.alt)));

// Scroll reveal for cards
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
$$(".panel,.proj,.cert,blockquote").forEach(el => { el.classList.add("reveal"); io.observe(el); });

// Contact form
const form = $("#form"), status = $("#status");
const rules = {
  name: v => v.trim().length >= 2 || "Enter your name.",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address.",
  message: v => v.trim().length >= 10 || "Write at least 10 characters.",
};
function validate(el) {
  const r = rules[el.name]?.(el.value), ok = r === true;
  el.setAttribute("aria-invalid", !ok); el.parentElement.querySelector(".err").textContent = ok ? "" : r; return ok;
}
$$("input[name],textarea", form).forEach(el => el.name !== "website" && el.addEventListener("blur", () => validate(el)));
form.addEventListener("submit", async e => {
  e.preventDefault(); status.textContent = "";
  const fields = $$("input[name]:not(.hp),textarea", form);
  if (!fields.map(validate).every(Boolean)) return fields.find(f => f.getAttribute("aria-invalid") === "true").focus();
  if (form.website.value) return; // honeypot
  try { await loadFirebase(); } catch (err) {}
  if (!db) { status.textContent = "The form isn't connected yet. Please use the Email button."; return; }
  try {
    await fs.addDoc(fs.collection(db, "messages"), { name: form.name.value.trim(), email: form.email.value.trim(), message: form.message.value.trim(), createdAt: fs.serverTimestamp() });
    form.reset(); status.textContent = "Message sent. Thank you.";
  } catch (err) { status.textContent = "Couldn't send the message. Please use the Email button."; }
});
$("#yr").textContent = new Date().getFullYear();
