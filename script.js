const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Typing animation
const lines = ["Python, cybersecurity, IoT and DevOps basics", "Android apps and web projects", "Gaming, PCs and digital media"];
const typed = $("#typed");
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

// Mobile menu
const menu = $("#menu"), menuBtn = $("#menuBtn");
menuBtn.onclick = () => menuBtn.setAttribute("aria-expanded", menu.classList.toggle("open"));
$$("#menu a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

// Active nav link
const links = $$("#menu a");
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting &&
  links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id))), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

// Achievements (trophy badges)
const trophy = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v2h3v3c0 2.2-1.8 4-4 4h-.3A5 5 0 0 1 13 14.9V17h3v2H8v-2h3v-2.1A5 5 0 0 1 8.3 12H8C5.8 12 4 10.2 4 8V5h3V3Zm-1 4v1c0 1.1.9 2 2 2V7H6Zm12 0h-2v3c1.1 0 2-.9 2-2V7Z"/></svg>';
const certs = [
  ["Cisco Certified Support Technician (CCST) Cybersecurity", "Cisco", 2025],
  ["Ethical Hacking Essentials", "EC-Council", 2026],
  ["Professional DevOps", "Infosys Springboard", 2026],
  ["UiPath RPA Developer Foundation", "UiPath", 2026],
  ["Data Science with Python", "FutureSkills Prime (NASSCOM)", 2026],
  ["Introduction to Internet of Things", "NPTEL, IIT Kharagpur", 2024],
  ["Building Android Apps with Firebase", "Infosys Springboard", 2026], // delete this line to show only six
];
$("#badges").append(...certs.map(([title, org, yr]) => {
  const li = document.createElement("li");
  li.className = "badge";
  li.innerHTML = `${trophy}<div><b></b><span></span></div>`;
  $("b", li).textContent = title;
  $("span", li).textContent = `${org}, ${yr}`;
  return li;
}));

// Scroll reveal
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
$$(".card,.quest,.badge,#about .two > div").forEach(el => { el.classList.add("reveal"); io.observe(el); });

$("#yr").textContent = new Date().getFullYear();
