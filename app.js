const $ = (s) => document.querySelector(s),
  view = $("#view"),
  modal = $("#modal");
const nav = {
  home: "Home",
  kits: "Kits",
  learn: "Learn",
  advanced: "Advanced",
  connect: "Connect",
  research: "R&D",
  about: "About",
  support: "Support",
};
const labels = {
  ...nav,
  partners: "Institutional partnerships",
  saved: "Saved kits",
  plan: "Project planner",
  internships: "Internships",
  workshops: "Workshops",
  lab: "Innovation Lab",
};
let saved = new Set(),
  storage = true,
  slide = 0,
  timer;
try {
  saved = new Set(
    JSON.parse(localStorage.getItem("pv4") || "[]").filter((i) => data[i]),
  );
} catch {
  storage = false;
}
function toast(t) {
  $("#notice").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 2800);
}
function refresh() {
  $("#count").textContent = saved.size;
  document.querySelectorAll("[data-save]").forEach((el) => {
    const yes = saved.has(+el.dataset.save);
    el.textContent = yes ? "♥" : "♡";
    el.setAttribute("aria-pressed", yes);
  });
}
const shots = [
  ["rover", "Autonomous rover", "Mobile robotics"],
  ["box", "ProtoVox Box", "Robotics hardware"],
  ["bench", "Innovation Lab", "Electronics testing"],
];
function exhibit() {
  const [img, name, tag] = shots[slide];
  $("#exhibit").innerHTML =
    '<img class="heroimg" src="assets/' +
    img +
    '.webp" alt="' +
    name +
    ' concept"><div class="controller"><div><small>0' +
    (slide + 1) +
    " / 03 &nbsp; &nbsp; " +
    tag +
    "</small><strong>" +
    name +
    ' <span>· Concept</span></strong></div><button data-move="-1" aria-label="Previous concept">←</button><button data-move="1" aria-label="Next concept">→</button></div>';
}
function card(i) {
  const x = data[i];
  return `<article class="product"><button data-save="${i}" aria-label="Save ${x.kit}"></button><button class="open" data-kit="${i}"><img src="assets/${i}.webp" alt=""><small>${x.level} · ${x.domain}</small><h3>${x.kit}</h3><p>${x.title}</p><strong>${x.price}<span>View kit →</span></strong></button></article>`;
}
const link = (id, t) => '<a class="btn" href="#' + id + '">' + t + " →</a>";
const paths = [
  [
    "learn",
    "Junior",
    "School projects through Class 12. Start with a sensor and a breadboard.",
    "5",
  ],
  [
    "advanced",
    "Advanced",
    "Turn a college project or research question into a testable prototype.",
    "bench",
  ],
  [
    "connect",
    "Connect",
    "Explore how internship briefs and hardware kits fit together.",
    "box",
  ],
];
function tiles(list) {
  return (
    '<div class="grid">' +
    list
      .map(
        ([id, t, d, img]) =>
          `<a class="tile" href="#${id}"><img src="assets/${img}.webp" alt=""><h3>${t} →</h3><p>${d}</p></a>`,
      )
      .join("") +
    "</div>"
  );
}
function home() {
  view.innerHTML = `<div class="hero"><div class="wrap stage"><div class="copy"><small><i></i> Student engineering & robotics</small><h1>Build it.<br>Learn it.<br><em>Bring it to life.</em></h1><p>Start with a sketch. Pick a kit, connect the components and test your first working prototype with ProtoVox.</p><div class="actions">${link("kits", "Explore our kits")}<a class="btn outline" href="#plan">Plan your project →</a></div></div><div id="exhibit" aria-live="polite"></div></div></div>
<div class="strip"><div class="wrap">${[
    ["kits", "Project kits"],
    ["workshops", "Workshops"],
    ["internships", "Internships"],
    ["lab", "Innovation Lab"],
    ["partners", "Partnerships"],
  ]
    .map(
      ([id, t], i) =>
        '<a href="#' + id + '"><b>0' + (i + 1) + "</b>" + t + " →</a>",
    )
    .join("")}</div></div>
<section class="wrap"><small>Inside the ProtoVox Box</small><div class="row"><h2>Pick your first build.</h2><a href="#kits">All nine kits →</a></div><div class="grid">${[2, 0, 3].map(card).join("")}</div></section>
<section class="wrap"><small>From Idea to Prototype.</small><h2>Find your starting point.</h2>${tiles(paths)}</section>
<section class="wrap wide"><small>ProtoVox Connect</small><h2>One brief.<br>One box.<br>A working demo.</h2><p>Bring practical engineering into your school or college. Plan a pilot with a kit for each team and a mentor review.</p>${link("partners", "Plan a partnership")}</section>`;
  exhibit();
}
function catalog(only) {
  view.innerHTML = `<section class="wrap"><small>Hardware & digital packs</small><h1>${only ? "Saved kits" : "Project kits"}</h1><p>Concept images and indicative prices. Confirm availability, specifications and delivery before ordering.</p><div class="tools"><input id="term" aria-label="Search kits" placeholder="Search kits or components"><select id="level" aria-label="Difficulty"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select><select id="sort" aria-label="Sort kits"><option value="0">Featured</option><option value="1">Price · Low first</option><option value="-1">Price · High first</option></select></div><p id="results" role="status"></p><div class="grid" id="cards"></div><h3>Need different parts?</h3>${link("plan", "Plan a custom kit")}</section>`;
  document.querySelectorAll(".tools>*").forEach((el) => (el.oninput = filter));
  filter();
}
function filter() {
  const ids = data
    .map((x, i) => i)
    .filter(
      (i) =>
        (location.hash !== "#saved" || saved.has(i)) &&
        (!$("#level").value || $("#level").value === data[i].level) &&
        JSON.stringify(data[i])
          .toLowerCase()
          .includes($("#term").value.toLowerCase().trim()),
    );
  const price = (i) => Number(data[i].price.replace(/\D/g, ""));
  ids.sort((a, b) => (price(a) - price(b)) * Number($("#sort").value));
  $("#cards").innerHTML = ids.map(card).join("");
  $("#results").innerHTML = ids.length
    ? ids.length + " available to explore"
    : 'No kits here yet. <a href="#kits" id="reset">Browse all kits →</a>';
  refresh();
}
function detail(i) {
  const x = data[i];
  $("#inside").innerHTML =
    `<img src="assets/${i}.webp" alt="Kit illustration"><div><small>${x.level} / ${x.price}</small><h2>${x.kit}</h2><p>${x.kitdesc}</p><h3>${x.title}</h3><p>${x.working}</p><details><summary>Box contents & materials</summary><ul>${x.contents.map((t) => "<li>" + t + "</li>").join("")}</ul></details><details><summary>How each component works</summary>${x.components.map(([a, b]) => "<p>" + a + " — " + b + "</p>").join("")}</details><div class="actions">${link("plan/order/" + i, "Request this kit")}<button data-save="${i}" aria-label="Save kit"></button></div></div>`;
  refresh();
  modal.showModal();
  modal.scrollTop = 0;
}
const pages = {
  learn: [
    "Your first circuit.",
    "5",
    "ProtoVox Junior is for students through Class 12. Start with a low-voltage kit and adult supervision.",
    "Try a light sensor",
    "Read the sensor in daylight and shade. Pick a switching threshold, add an LED and record when it turns on. Explain what changed between runs.",
    "kits",
    "Browse kits",
  ],
  advanced: [
    "Beyond the breadboard.",
    "rover",
    "Bring a college project, research hypothesis or automation problem. We can discuss component choices, firmware and a test plan.",
    "Build your own Box",
    "Describe the hardware you already own, your budget and your performance target. Ask for a custom kit or a technical review. Dedicated student workspaces are a future goal.",
    "plan",
    "Submit your idea",
  ],
  connect: [
    "A company brief in a box.",
    "box",
    "ProtoVox Connect is our proposed internship model for students, institutions and engineering companies.",
    "How it works",
    "A host defines the challenge and selection criteria. The institution coordinates students. ProtoVox scopes a kit and build guide. Selected students demonstrate results and receive feedback from the agreed mentor.",
    "partners",
    "Discuss a pilot",
  ],
  research: [
    "Engineering & research.",
    "bench",
    "We welcome non-confidential enquiries about sensing, automation and prototype development.",
    "A first feasibility study",
    "Share a target performance, operating conditions and a test method. Scope, ownership and cost must be agreed before work begins. Industrial and government research collaborations are long-term goals.",
    "plan/research",
    "Discuss a brief",
  ],
  about: [
    "From Idea to Prototype.",
    "box",
    "Students Share Ideas. We Build Them.",
    "Why ProtoVox exists",
    "Students should be able to open a box, wire a first circuit and see their own idea work. Our goal is to bring schools, colleges and engineering teams together through hands-on projects, mentoring and shared workspaces.",
    "plan",
    "Start building",
  ],
  lab: [
    "Inside the Innovation Lab.",
    "bench",
    "Bring a sketch or an early prototype. Start with a review of what is technically possible, which parts are needed and what to test first.",
    "From sketch to enclosure",
    "Plan electronics, firmware and a test fixture. Review PCB design and 3D modelling needs before fabrication. Physical lab access is still planned.",
    "plan",
    "Request a review",
  ],
  workshops: [
    "A classroom workbench.",
    "5",
    "Request a guided workshop on electronics, robotics, soldering, IoT or 3D printing. Dates and fees are confirmed individually.",
    "Choose a format",
    "First circuits introduces school groups to sensors and LEDs. Connected sensors takes college teams with basic C skills through ESP32 data logging. Include your group size, preferred dates and available equipment.",
    "plan/workshop",
    "Request a workshop",
  ],
  internships: [
    "Build a portfolio you can show.",
    "box",
    "Register your interest in embedded systems, robotics, hardware design or software. Include your availability and an example of something you have built.",
    "Before joining",
    "Host, supervision, eligibility, dates and stipend terms must be confirmed for each opening. No placement is guaranteed. Buying a kit is optional.",
    "plan/internship",
    "Register interest",
  ],
  partners: [
    "Bring a cohort together.",
    "bench",
    "Schools and colleges can propose a guided build series. Company teams can contribute a technical brief, mentoring or an internship opportunity.",
    "Start with one pilot",
    "Agree on a challenge, kit contents, costs and supervision. Students present a demo with their measurements. Review outcomes before extending to another cohort.",
    "plan/partner",
    "Propose a collaboration",
  ],
  support: [
    "Talk to ProtoVox.",
    "rover",
    "For kit availability, technical questions, workshops and partnership enquiries, contact the team directly.",
    "Contact",
    '<a href="mailto:protovox.tech@gmail.com">protovox.tech@gmail.com</a><br><a href="tel:+917025096158">+91 70250 96158</a><br><a href="https://wa.me/917025096158">WhatsApp →</a>',
    "plan",
    "Prepare an enquiry",
  ],
};
function page(k) {
  const [title, img, body, h, p, to, cta] = pages[k];
  view.innerHTML = `<section class="wrap split"><div><small>ProtoVox / ${labels[k]}</small><h1>${title}</h1><p>${body}</p><h3>${h}</h3><p>${p}</p>${link(to, cta)}</div><img src="assets/${img}.webp" alt="Engineering concept"></section><section class="wrap"><small>Explore further</small><h2>Next steps</h2>${tiles(
    [
      ["workshops", "Workshops", "Plan a practical session.", "5"],
      ["internships", "Internships", "Share your technical interests.", "box"],
      ["lab", "Innovation Lab", "Review your project idea.", "bench"],
      ["partners", "Partnerships", "Design a pilot.", "rover"],
    ]
      .filter((x) => x[0] !== k)
      .slice(0, 3),
  )}</section>`;
}
function planner(type, id) {
  const kinds = {
    idea: "Project idea",
    order: "Kit order request",
    workshop: "Workshop request",
    partner: "Institutional partnership",
    internship: "Internship interest",
    research: "Engineering enquiry",
  };
  const kit = data[Number(id)];
  view.innerHTML = `<section class="wrap split"><div><small>Project planner</small><h1>What are you building?</h1><p>Prepare a brief, then choose WhatsApp or email to send it. If you’re under 18, ask a parent or guardian to contact us. Leave out sensitive details.</p><p>For kit requests, include quantity and delivery city. The team will confirm availability and final cost.</p></div><form id="brief"><label>Enquiry<select name="kind">${Object.entries(
    kinds,
  )
    .map(
      ([k, v]) =>
        "<option " + (k === type ? "selected" : "") + ">" + v + "</option>",
    )
    .join(
      "",
    )}</select></label><label>Project or kit<input name="title" required maxlength="100" pattern=".*\\S.*" value="${kit?.kit || ""}"></label><label>Goal, requirements and timeline<textarea name="notes" maxlength="900" minlength="5" required></textarea></label><button class="btn">Prepare brief →</button><div id="send"></div></form></section>`;
  const f = $("#brief");
  f.oninput = () => $("#send").replaceChildren();
  f.onsubmit = (e) => {
    e.preventDefault();
    const v = new FormData(f),
      text = [
        "ProtoVox · " + v.get("kind"),
        v.get("title").trim(),
        v.get("notes").trim(),
      ].join("\n");
    if (v.get("notes").trim().length < 5)
      return toast("Add more detail to your brief.");
    const url = encodeURIComponent(text);
    $("#send").innerHTML =
      '<p></p><div class="actions"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/917025096158?text=' +
      url +
      '">WhatsApp →</a><a class="btn outline" href="mailto:protovox.tech@gmail.com?subject=ProtoVox&body=' +
      url +
      '">Email →</a></div>';
    $("#send p").textContent = text;
    $("#send").scrollIntoView({ block: "nearest" });
  };
}
function menu(open) {
  $("#menu").classList.toggle("show", open);
  $("#toggle").setAttribute("aria-expanded", open);
}
function render() {
  modal.close();
  menu(false);
  const [route, type, id] = location.hash.slice(1).split("/"),
    k = Object.hasOwn(labels, route) ? route : "home";
  document.title = labels[k] + " | ProtoVox";
  $("#menu").innerHTML = Object.entries(nav)
    .map(
      ([id, t]) =>
        "<a " +
        (k === id ? 'aria-current="page"' : "") +
        ' href="#' +
        id +
        '">' +
        t +
        "</a>",
    )
    .join("");
  if (k === "home") home();
  else if (k === "kits" || k === "saved") catalog(k === "saved");
  else if (k === "plan") planner(type, id);
  else page(k);
  refresh();
  scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("button,a");
  if (!el) return;
  if (el.id === "toggle") return menu(!$("#menu").classList.contains("show"));
  menu(false);
  if (el.id === "close") return modal.close();
  if (el.id === "reset") return catalog(false);
  const d = el.dataset;
  if (d.move) {
    slide = (slide + Number(d.move) + 3) % 3;
    exhibit();
    $('#exhibit [data-move="' + d.move + '"]').focus({ preventScroll: true });
  }
  if (d.kit !== undefined) detail(+d.kit);
  if (d.save !== undefined) {
    const i = +d.save;
    saved.has(i) ? saved.delete(i) : saved.add(i);
    try {
      localStorage.setItem("pv4", JSON.stringify([...saved]));
    } catch {
      storage = false;
    }
    toast(
      saved.has(i)
        ? storage
          ? "Kit saved on this device"
          : "Saved for this session"
        : "Removed from saved kits",
    );
    if (location.hash === "#saved") filter();
    refresh();
  }
});
addEventListener("hashchange", render);
addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
render();
