(() => {
  const $ = (s) => document.querySelector(s),
    app = $("#app"),
    db = window.pvClient,
    { get, save } = storePV,
    all = PROTOVOX_PROJECTS,
    kit = (id) => all.find((p) => p.slug === id),
    esc = (x) =>
      String(x ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;"),
    cash = (x) => "₹" + x.toLocaleString("en-IN"),
    url = (x) =>
      /^https:\/\//i.test(x || "")
        ? `<a href="${esc(x)}" target="_blank" rel="noopener noreferrer">Open resource ↗</a>`
        : "",
    join = (a, f) => a.map(f).join(""),
    tile = (x) => `<article class="tile">${x}</article>`,
    heading = (k, h) => `<small>PROTOVOX / ${k}</small><h1>${h}</h1>`,
    field = (n, l, t = "text", v = "", attrs = "required") =>
      `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${attrs}></label>`,
    area = (n, l) =>
      `<label>${l}<textarea name="${n}" rows="4" maxlength="600" required></textarea></label>`,
    button = (label, key, val = "") =>
      `<button type="button" data-action="${key}" data-value="${esc(val)}">${label}</button>`,
    form = (id, html, label) =>
      `<form class="tile" data-form="${id}">${html}<button type="submit">${label}</button></form>`;
  let timer,
    user,
    route,
    param,
    version = 0,
    products = {},
    cart,
    physical,
    sum;
  function notify(x) {
    clearTimeout(timer);
    $("#notice").textContent = x;
    timer = setTimeout(() => ($("#notice").textContent = ""), 7000);
  }
  async function data(q) {
    let { data, error } = await q;
    if (error) throw Error(error.message);
    return data;
  }
  const table = (t) => db.from("pv_" + t),
    read = (t) => data(table(t).select("*")),
    image = (p) => "assets/studio/kit-" + (all.indexOf(p) + 1) + ".webp",
    price = (p) =>
      products[p.slug]?.price ?? Number(p.price.replace(/\D/g, "")),
    digital = (p) => [1, 4, 6, 8].includes(all.indexOf(p));
  function cards(list) {
    return (
      '<div class="tiles">' +
      join(list, (p) =>
        tile(
          `<img class="box" src="${image(p)}" alt="${p.kit}"><small>${p.level} · ${digital(p) ? "Digital" : "Hardware"}</small><h3>${p.kit}</h3><strong>${cash(price(p))} ${products[p.slug] ? (products[p.slug].stock ? "" : "· Out of stock") : "· Estimate"}</strong><p>${p.overview}</p><div class="row"><a class="btn blue" href="kit.html?id=${p.slug}">View kit</a>${button(get("saved")[p.slug] ? "♥ Saved" : "♡ Save", "save", p.slug)}<a href="#inspect/${p.slug}">3D & guide</a><a href="project-detail.html?id=${p.slug}">Project ↗</a></div>`,
        ),
      ) +
      "</div>"
    );
  }
  const actions = {
    save: (id, b) => {
      let s = get("saved");
      if (s[id]) delete s[id];
      else s[id] = 1;
      save("saved", s);
      b.textContent = s[id] ? "♥ Saved" : "♡ Save";
      if (route === "saved") render();
    },
    remove: (id) => {
      let s = get("bag");
      delete s[id];
      save("bag", s);
      render();
    },
    print: () => print(),
    logout: async () => {
      await data(db.auth.signOut({ scope: "local" }));
      render();
    },
    register: async (_, btn) => {
      if (!btn.form.reportValidity()) return;
      await data(db.auth.signUp(Object.fromEntries(new FormData(btn.form))));
      notify("Check your email for confirmation, then sign in.");
      render();
    },
  };
  const forms = {
    login: async (v) => {
      await data(db.auth.signInWithPassword(v));
      render();
    },
    profile: async (v) => {
      await data(db.auth.updateUser({ data: v }));
      render();
    },
    work: async (v) => {
      await data(table("work").insert(v));
      render();
    },
    review: async (v) => {
      await data(table("reviews").insert({ ...v, slug: param }));
      notify("Review submitted for moderation.");
      render();
    },
  };
  async function run(b, fn) {
    b.disabled = true;
    try {
      await fn();
    } catch (e) {
      notify(e.message || "Connection unavailable. Try again.");
    } finally {
      b.disabled = false;
    }
  }
  app.onclick = (e) => {
    let b = e.target.closest("[data-action]");
    if (b) run(b, () => actions[b.dataset.action](b.dataset.value, b));
  };
  app.onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    run(f.querySelector("[type=submit]"), () =>
      forms[f.dataset.form](Object.fromEntries(new FormData(f)), f),
    );
  };
  function login() {
    return form(
      "login",
      "<h3>Sign in or create an account</h3>" +
        field("email", "Email", "email") +
        field(
          "password",
          "Password",
          "password",
          "",
          'required minlength="8"',
        ) +
        button("Create account", "register") +
        " ",
      "Sign in",
    );
  }
  function guide(p) {
    return `<h2>${p.title}</h2><p>${p.overview}</p><h3>Check your kit</h3><ul>${join(p.contents, (x) => "<li>" + esc(x) + "</li>")}</ul><h3>How it works</h3><p>${p.working}</p><h3>Component reference</h3>${join(p.components, (c) => `<p><b>${esc(c[0])}</b> · ${esc(c[1])}</p>`)}<h3>Test your build</h3><p>Start with one known input. Record the expected and actual output, then change one variable and repeat. Use the exact part datasheets for wiring and ratings.</p>`;
  }
  actions.download = (id) => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "<!doctype html><meta charset=utf-8><title>ProtoVox guide</title><style>body{max-width:720px;margin:5% auto;font:17px/1.6 system-ui}</style>PROTOVOX / BUILD GUIDE" +
            guide(kit(id)),
        ],
        { type: "text/html" },
      ),
    );
    a.download = id + "-guide.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  function inspect(p) {
    app.innerHTML =
      heading("Interactive kit", p.kit) +
      `<div class="tiles">${tile('<div id="model"><div id="stack"><div id="lid"><strong>PROTOVOX</strong></div><div id="tray"><img src="' + image(p) + '" alt="Kit concept"></div><div id="base"></div><i class="rail front"></i><i class="rail"></i><i class="rail side"></i><i class="rail side right"></i></div></div><label>Open the box<input id="open" type="range" value="80"></label><label>Rotate<input id="angle" type="range" min="-160" max="160" value="-25"></label>')}${tile("<small>Concept view · " + p.level + "</small><h3>" + p.title + "</h3><p>" + p.overview + '</p><div class="row"><a class="btn blue" href="kit.html?id=' + p.slug + '">View kit</a>' + button("Download guide", "download", p.slug) + "</div>")}</div><details><summary>Read the build guide</summary>${guide(p)}</details><h2>Verified buyer reviews</h2><div id="reviews">Checking reviews…</div>`;
    function rotate() {
      $("#lid strong").style.transform =
        +$("#open").value > 36 ? "scaleY(-1)" : "none";
      $("#stack").style.transform =
        `rotateX(48deg) rotateZ(${$("#angle").value}deg)`;
      $("#lid").style.transform =
        `translateZ(23px) rotateX(${$("#open").value * 1.16}deg)`;
      $("#tray").style.transform =
        `translateZ(${$("#open").value * 0.44 + 1}px)`;
    }
    $("#angle").oninput = $("#open").oninput = rotate;
    rotate();
  }
  function basket() {
    cart = get("bag");
    let list = all.filter((p) => cart[p.slug]);
    physical = list.some((p) => !digital(p));
    sum = list.reduce((t, p) => t + price(p) * cart[p.slug], 0);
    app.innerHTML =
      heading("Store", "Your cart") +
      (list.length
        ? join(list, (p) =>
            tile(
              `<div class="row"><img style="width:110px;margin:0" class="box" src="${image(p)}" alt=""><a href="kit.html?id=${p.slug}">${p.kit}</a><strong>${cash(price(p))} each</strong><label>Qty <select data-qty="${p.slug}">${join(
                Array.from({ length: 10 }, (_, i) => i + 1),
                (n) =>
                  `<option ${n == cart[p.slug] ? "selected" : ""}>${n}</option>`,
              )}</select></label>${button("Remove", "remove", p.slug)}<b>${cash(price(p) * cart[p.slug])}</b></div>`,
            ),
          ) +
          "<h2>Subtotal · " +
          cash(sum) +
          '</h2><a href="#policy">Shipping, replacements and returns</a><div id="checkout">Checking availability…</div>'
        : '<p>Your cart is empty.</p><a class="btn blue" href="#search">Browse kits</a>');
    app.querySelectorAll("[data-qty]").forEach(
      (el) =>
        (el.onchange = () => {
          cart[el.dataset.qty] = +el.value;
          save("bag", cart);
          basket();
          checkout();
        }),
    );
  }
  function checkout() {
    if (!$("#checkout")) return;
    const mail = `<p><a href="mailto:protovox.tech@gmail.com?subject=Kit%20order&body=${encodeURIComponent(
      join(
        all.filter((p) => cart[p.slug]),
        (p) => p.kit + " × " + cart[p.slug] + "\n",
      ),
    )}">Contact ProtoVox about this cart ↗</a></p>`;
    $("#checkout").innerHTML = Object.keys(cart).some(
      (k) => !products[k] || products[k].stock < cart[k],
    )
      ? "<p>We can’t confirm stock for this quantity. Check with our team before ordering.</p>" +
        mail
      : user
        ? form(
            "order",
            field("name", "Full name", "text", user.user_metadata.name) +
              field("email", "Delivery email", "email", user.email) +
              (physical
                ? field(
                    "phone",
                    "Phone number",
                    "tel",
                    "",
                    'required pattern="[0-9]{10}"',
                  ) +
                  area("address", "Full address, city and state") +
                  field(
                    "pin",
                    "Delivery PIN",
                    "text",
                    "",
                    'required pattern="[1-9][0-9]{5}"',
                  ) +
                  button("Check delivery", "pin")
                : "Digital delivery by email") +
              '<p id="fee"></p><p>ProtoVox confirms your order before payment. No charge at this step.</p>',
            "Place order",
          ) + mail
        : login();
  }
  actions.pin = async (_, b) => {
    const f = b.form,
      pin = f.elements.pin;
    if (!pin.reportValidity()) return;
    const z = await data(
      table("zones").select().eq("pin", pin.value).maybeSingle(),
    );
    if (!f.isConnected) return;
    $("#fee").textContent = z
      ? "Delivery " + cash(z.fee) + " · Total " + cash(sum + z.fee)
      : "Delivery unavailable for this PIN";
    f.dataset.pin = z ? pin.value : "";
    f.dataset.total = sum + (z?.fee || 0);
    pin.oninput = () => {
      f.dataset.pin = "";
      $("#fee").textContent = "";
    };
  };
  forms.order = async (v, f) => {
    if (physical && f.dataset.pin !== v.pin)
      throw Error("Check delivery before placing your order.");
    await data(
      db.rpc("pv_purchase", {
        cart,
        contact: { ...v, expected: physical ? +f.dataset.total : sum },
      }),
    );
    save("bag", {});
    location.hash = "account";
    notify("Order placed. Follow its status below.");
  };

  function order(o, admin = false) {
    const d = o.delivery;
    return tile(
      `<small>${new Date(o.created).toLocaleDateString("en-IN")} / ${o.stage}</small><h3>${cash(o.total)} · ${o.payment ? "Paid" : o.stage === "Cancelled" ? "Cancelled" : "Unpaid"}</h3><p>Order ${o.id}</p>${join(Object.entries(o.items), ([k, q]) => `<p>${kit(k)?.kit} × ${+q} · <a href="#inspect/${k}">Guide & reviews</a></p>`)}<p>Delivery · ${cash(o.shipping)} · ${esc(o.tracking)}</p>${admin ? `<p>${esc([d.name, d.email, d.phone, d.address, d.pin].join(" · "))}</p>${["Delivered", "Cancelled"].includes(o.stage) ? "" : o.stage === "Confirmed" && !o.payment ? "Awaiting payment. " + (o.gateway ? "" : button("Cancel unpaid order", "cancel", o.id)) : form("stage", `<input type="hidden" name="oid" value="${o.id}"><select name="next_stage">${join({ Pending: ["Confirmed", "Cancelled"], Confirmed: o.payment ? ["Dispatched"] : o.gateway ? [] : ["Cancelled"], Dispatched: ["Delivered"] }[o.stage], (x) => "<option>" + x + "</option>")}</select>` + field("reference", "Tracking reference or update", "text", o.tracking, ""), "Update stage")}` : o.stage === "Confirmed" && !o.payment ? button("Pay with Razorpay", "pay", o.id) + " " + button("Check payment", "check", o.id) : ""}`,
    );
  }
  async function payment(id, check = false) {
    const res = await data(db.functions.invoke("pay", { body: { id, check } }));
    if (res.error) throw Error(res.error);
    if (res.paid) {
      notify("Payment verified");
      return render();
    }
    if (!window.Razorpay)
      await new Promise((ok, no) => {
        let s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = ok;
        s.onerror = () => no(Error("Could not load Razorpay"));
        document.head.append(s);
      });
    new Razorpay({
      ...res,
      name: "ProtoVox",
      handler: () => payment(id, true).catch((e) => notify(e.message)),
    }).open();
  }
  actions.pay = (id) => payment(id);
  actions.check = (id) => payment(id, true);
  actions.cancel = (id) =>
    forms.stage({
      oid: id,
      next_stage: "Cancelled",
      reference: "Cancelled before payment",
    });
  forms.stage = async (v) => {
    if (!v.next_stage) throw Error("Waiting for payment");
    if (
      v.next_stage === "Cancelled" &&
      !confirm("Cancel this order and restore stock?")
    )
      return;
    await data(db.rpc("pv_stage", v));
    render();
  };
  forms.request = async (v, f) => {
    const result = await protoSaveRequest(v.type, v);
    if (!result.ok) {
      const a = document.createElement("a");
      a.href =
        "mailto:protovox.tech@gmail.com?subject=" +
        encodeURIComponent(v.topic) +
        "&body=" +
        encodeURIComponent(Object.values(v).join("\n"));
      a.textContent = "Could not submit. Open email draft instead ↗";
      f.append(a);
      return;
    }
    f.reset();
    notify("Received by ProtoVox.");
    if (route === "account") render();
  };
  function request(topic, type = "contact") {
    return form(
      "request",
      `<input type="hidden" name="type" value="${type}">` +
        field("topic", "Subject", "text", topic) +
        field("name", "Your name", "text", user?.user_metadata.name) +
        field("email", "Email", "email", user?.email) +
        field("organisation", "School, college or company", "text", "", "") +
        area("message", "Tell us about your goals, interests and timeline"),
      "Send to ProtoVox",
    );
  }
  actions.delete = async (id) => {
    if (confirm("Remove this portfolio entry?")) {
      await data(table("work").delete().eq("id", id));
      render();
    }
  };
  forms.progress = async (v) => {
    await data(table("work").update({ progress: v.progress }).eq("id", v.id));
    render();
  };
  async function account() {
    let [orders, work, requests] = await Promise.all([
      read("orders"),
      read("work"),
      data(
        db
          .from("proto_requests")
          .select("subject,status,request_type,created_at")
          .eq("student", user.id)
          .order("created_at", { ascending: false }),
      ),
    ]);
    const m = user.user_metadata;
    return `<div class="row"><strong>${esc(user.email)}</strong>${button("Sign out", "logout")}${button("Refresh updates", "refresh")}</div><details><summary>My profile</summary>${form("profile", field("name", "Full name", "text", m.name) + field("interests", "Engineering interests", "text", m.interests), "Save changes")}</details><h2>Orders & downloads</h2>${
      join(
        orders.sort((a, b) => b.created.localeCompare(a.created)),
        (o) => order(o),
      ) || '<a href="#search">Choose your first kit →</a>'
    }<h2>Applications & updates</h2>${join(requests, (r) => tile(esc(r.subject) + " · " + esc(r.status.replaceAll("_", " ")) + " · " + esc(r.request_type))) || "<p>No submissions linked to your account yet.</p>"}<a href="#programmes">Explore programmes ↗</a><details><summary>Open a support ticket</summary>${request("Technical support", "help")}</details><details><summary>Submit a project</summary>${request("Project proposal", "idea")}</details><h2>My portfolio</h2><a href="#portfolio">Preview & export portfolio ↗</a>${join(work, (w) => tile(esc(w.title) + form("progress", `<input type="hidden" name="id" value="${w.id}">` + field("progress", "Completion %", "number", w.progress, 'required min="0" max="100"'), "Save progress") + button("Remove", "delete", w.id)))}${form("work", field("title", "Project name") + area("notes", "What you built and tested") + field("progress", "Completion %", "number", 0, 'required min="0" max="100"') + field("link", "Public project URL", "url", "", ""), "Add project")}`;
  }
  actions.refresh = render;
  for (let t of ["products", "zones", "content"])
    forms[t] = async (v) => {
      if (!v.id) delete v.id;
      await data(table(t).upsert(v));
      render();
    };
  actions.unpublish = async (id) => {
    if (confirm("Remove this listing?")) {
      await data(table("content").delete().eq("id", id));
      render();
    }
  };
  actions.approve = async (id) => {
    let [student, slug] = id.split("/");
    await data(
      table("reviews")
        .update({ approved: true })
        .eq("student", student)
        .eq("slug", slug),
    );
    render();
  };
  async function manage() {
    if (!(await data(db.rpc("is_proto_founder"))))
      return "<p>Founder access required.</p>";
    const [orders, stock, zones, content, reviews] = await Promise.all(
      ["orders", "products", "zones", "content", "reviews"].map(read),
    );
    return `<a href="founder.html">Applications, enquiries & bookings ↗</a> · ${button("Sign out", "logout")}<div class="tiles">${tile("Captured payments<h2>" + cash(orders.reduce((s, o) => s + (o.payment ? o.total : 0), 0)) + "</h2>") + tile("Orders<h2>" + orders.length + "</h2>") + tile("Pending confirmation<h2>" + orders.filter((o) => o.stage === "Pending").length + "</h2>")}</div><details><summary>Inventory & prices</summary><div class="tiles">${join(stock, (p) => form("products", esc(kit(p.slug)?.kit) + `<input type="hidden" name="slug" value="${p.slug}">` + field("stock", "Available units", "number", p.stock) + field("price", "Price in INR", "number", p.price), "Save"))}</div></details><details><summary>Delivery zones</summary>${join(zones, (z) => esc(z.pin) + " · " + cash(z.fee) + "<br>")}${form("zones", field("pin", "PIN") + field("fee", "Delivery in INR", "number"), "Add or update")}</details><details><summary>Publish programmes, policies & lab updates</summary>${join(content, (c) => tile(esc(c.title) + " " + button("Remove", "unpublish", c.id)))}${form("content", '<select name="kind">' + join(["Challenge", "Internship", "Workshop", "Research", "Demonstration", "Announcement", "Policy"], (x) => "<option>" + x + "</option>") + "</select>" + field("title", "Title") + area("body", "Details, dates or eligibility") + field("link", "Resource URL", "url", "", ""), "Publish")}</details><details><summary>Review moderation</summary>${join(
      reviews.filter((r) => !r.approved),
      (r) =>
        tile(
          esc(r.slug) +
            " · " +
            esc(r.body) +
            button("Approve", "approve", r.student + "/" + r.slug),
        ),
    )}</details><h2>Order queue</h2>${join(
      orders.sort((a, b) => b.created.localeCompare(a.created)),
      (o) => order(o, true),
    )}`;
  }

  function publicPage() {
    const blocks = (items) =>
      '<div class="tiles">' +
      join(items, ([img, title, body, href, label]) =>
        tile(
          `<img src="assets/studio/${img}.webp" alt=""><h3>${title}</h3><p>${body}</p><div class="row"><a href="${href}">${label} ↗</a></div>`,
        ),
      ) +
      "</div>";
    if (route === "partner")
      return (
        heading("Institutional programmes", "Partner with ProtoVox.") +
        `<p>Students share ideas. We build them. Our founders want students to leave the lab with a working prototype and the confidence to explain every design decision.</p>${'<a class="btn blue" download href="ProtoVox-Brochure.pdf">Download brochure ↓</a>'} <a href="about.html#founders">Meet the founders ↗</a>` +
        blocks([
          [
            "junior",
            "ProtoVox Junior",
            "Schools up to Class 12 can propose a sensor or robotics workshop. Together we scope a class kit, an assembly session and a student demonstration.",
            "index.html#robotics-centre",
            "Explore Junior",
          ],
          [
            "bench",
            "Advanced ProtoVox",
            "Colleges can propose a semester build with kit distribution, mentor reviews and portfolio demonstrations. Companies can propose an internship brief and define selection criteria.",
            "#programmes",
            "Explore programmes",
          ],
          [
            "ares",
            "ProtoVox Labs",
            "Industry and research teams can bring a problem for feasibility review. Define the constraints, prototype milestones and acceptance tests before commissioning development.",
            "#lab",
            "Explore research",
          ],
        ]) +
        `<h2>Our roadmap</h2><p>01 · Pilot workshops with schools and refine kit guides from student feedback.</p><p>02 · Invite colleges and companies to co-design mentored internship projects.</p><p>03 · Develop research prototypes with industry and public institutions.</p><p>protovox.tech@gmail.com · +91 7025096158</p><details><summary>Propose a partnership</summary>${request("Partnership proposal")}</details>`
      );
    if (route === "lab")
      return (
        heading("ProtoVox Labs", "Inside the lab.") +
        "<p>Proposed research concepts. Each project begins with a testable question.</p>" +
        blocks([
          [
            "ares",
            "ARES · Indoor rover",
            "Can a supervised rover map an indoor route and reliably stop before an obstacle?",
            "ares.html",
            "Read technical brief",
          ],
          [
            "agni",
            "AGNI · Environmental station",
            "Can a distributed network distinguish a local sensor fault from a change in conditions?",
            "agni.html",
            "Read technical brief",
          ],
          [
            "gesture",
            "Motion control",
            "Explore how hand movement becomes a command for a small mobile robot.",
            "#inspect/gesture-controlled-robot",
            "Explore model",
          ],
        ]) +
        '<h2>Development milestones</h2><p>01 · Define the problem → 02 · Test subsystems → 03 · Integrate the prototype → 04 · Record results and limitations</p><div id="feed"></div><a href="innovation-lab.html">Visit the Innovation Lab ↗</a>'
      );
    if (route === "policy")
      return (
        heading("Store", "Before you order.") +
        '<h3>Delivery & payment</h3><p>Check your PIN in the cart. Digital packs use your email address. Review the total before placing an order. Payment becomes available after the team confirms the order.</p><h3>Returns, replacements & warranty</h3><p>Check the terms for your specific kit before paying. Contact ProtoVox with your order reference and a description of the issue. For damaged parts, include photos in your email. Ask for return instructions before posting any items.</p><div id="feed"></div><a href="mailto:protovox.tech@gmail.com">Contact support ↗</a>'
      );
    return (
      heading("Advanced ProtoVox", "Build with a team.") +
      '<p>Register your interests below. Sponsored challenges and internships appear here when confirmed. Sign in first to track your application.</p><div id="feed"></div>' +
      join(
        [
          [
            "Find teammates",
            "Introduce your skills, the roles you need and how we can contact you. ProtoVox coordinates introductions privately.",
            "contact",
          ],
          [
            "Internship interest",
            "Share your course, preferred dates and a project you worked on.",
            "internship",
          ],
          [
            "Propose an engineering challenge",
            "Describe the sponsor, hardware budget and how prototypes will be evaluated.",
            "research",
          ],
          [
            "Apply for research collaboration",
            "Describe your research question and the facilities you need.",
            "research",
          ],
          [
            "Custom engineering project",
            "Tell us what the prototype should demonstrate.",
            "idea",
          ],
          [
            "Workshop registration interest",
            "Include your preferred workshop, institution and dates.",
            "workshop",
          ],
        ],
        ([t, l, k]) =>
          `<details class="tile"><summary>${t}</summary><p>${l}</p>${request(t, k)}</details>`,
      )
    );
  }
  async function render() {
    const v = ++version;
    [route, param] = (location.hash.slice(1) || "search").split("/");
    window.scrollTo(0, 0);
    document
      .querySelectorAll("nav a")
      .forEach((a) =>
        a.toggleAttribute("aria-current", a.hash === "#" + route),
      );
    app.innerHTML = "<p>Loading…</p>";
    try {
      user = (await db?.auth.getSession())?.data.session?.user;
      if (v !== version) return;
      if (["account", "portfolio", "manage"].includes(route)) {
        app.innerHTML =
          heading(
            "Workspace",
            route === "manage"
              ? "Founder tools"
              : route === "portfolio"
                ? esc(user?.user_metadata.name || "My portfolio")
                : "Student portal",
          ) + (user ? '<div id="dash">Loading records…</div>' : login());
        if (!user) return;
        const out =
          route === "manage"
            ? await manage()
            : route === "portfolio"
              ? button("Print / save PDF", "print") +
                join(await read("work"), (w) =>
                  tile(
                    "<h3>" +
                      esc(w.title) +
                      "</h3>" +
                      w.progress +
                      "% complete<p>" +
                      esc(w.notes) +
                      "</p>" +
                      url(w.link),
                  ),
                )
              : await account();
        if (v === version) $("#dash").innerHTML = out;
      } else if (route === "cart") {
        basket();
        if (!$("#checkout")) return;
        products = Object.fromEntries(
          (await read("products")).map((x) => [x.slug, x]),
        );
        if (v === version) {
          basket();
          checkout();
        }
      } else if (route === "saved") {
        const r = get("recent");
        app.innerHTML =
          heading("On this device", "Saved kits") +
          (Object.keys(get("saved")).length
            ? cards(all.filter((p) => get("saved")[p.slug]))
            : '<a href="#search">Browse kits →</a>') +
          "<h2>Recently viewed</h2>" +
          cards(
            all.filter((p) => r[p.slug]).sort((a, b) => r[b.slug] - r[a.slug]),
          );
      } else if (route === "inspect" && kit(param)) {
        inspect(kit(param));
        const rev = await data(
          table("public_reviews").select().eq("slug", param),
        );
        if (v === version)
          $("#reviews").innerHTML =
            (join(rev, (r) =>
              tile(r.rating + "/5 · Verified buyer<p>" + esc(r.body) + "</p>"),
            ) || "No published reviews yet.") +
            (user
              ? form(
                  "review",
                  "<p>For delivered orders only</p>" +
                    field(
                      "rating",
                      "Rating out of 5",
                      "number",
                      5,
                      'required min="1" max="5"',
                    ) +
                    area("body", "Your experience"),
                  "Submit review",
                )
              : ' <a href="#account">Sign in to review</a>');
      } else if (["lab", "partner", "programmes", "policy"].includes(route)) {
        app.innerHTML = publicPage();
        if (!$("#feed")) return;
        const c = await read("content");
        if (v === version)
          $("#feed").innerHTML = join(
            c.filter((x) =>
              ({
                lab: ["Research", "Demonstration"],
                policy: ["Policy"],
                programmes: [
                  "Challenge",
                  "Internship",
                  "Workshop",
                  "Announcement",
                ],
              })[route].includes(x.kind),
            ),
            (x) =>
              tile(
                "<small>" +
                  esc(x.kind) +
                  "</small><h3>" +
                  esc(x.title) +
                  "</h3><p>" +
                  esc(x.body) +
                  "</p>" +
                  url(x.link) +
                  (route === "programmes"
                    ? "<details><summary>Apply / enquire</summary>" +
                      request(
                        x.title,
                        { Workshop: "workshop", Internship: "internship" }[
                          x.kind
                        ] || "contact",
                      ) +
                      "</details>"
                    : ""),
              ),
          );
      } else {
        app.innerHTML =
          heading("Project catalogue", "Find your next build.") +
          '<input type="search" id="query" aria-label="Search projects and kits" placeholder="Search kits, projects, components or difficulty"><div id="matches"></div>';
        const update = () => {
          const q = $("#query").value.trim().toLowerCase(),
            list = all.filter((p) =>
              JSON.stringify(Object.values(p)).toLowerCase().includes(q),
            ),
            labs = [
              ["ARES", "Autonomous indoor rover"],
              ["AGNI", "Environmental intelligence station"],
            ].filter((a) => a.join(" ").toLowerCase().includes(q));
          $("#matches").innerHTML =
            join(
              labs,
              (a) =>
                `<a href="${a[0].toLowerCase()}.html">${a.join(" · ")} ↗</a> &nbsp; `,
            ) +
            (list.length
              ? cards(list)
              : labs.length
                ? ""
                : "<p>No matches. Try ESP32 or robotics.</p>");
        };
        $("#query").oninput = update;
        update();
        products = Object.fromEntries(
          (await read("products")).map((x) => [x.slug, x]),
        );
        if (v === version) update();
      }
    } catch (e) {
      if (v !== version) return;
      const el = $("#checkout,#feed,#reviews,#dash");
      if (el)
        el.innerHTML =
          'Online records unavailable. <a href="mailto:protovox.tech@gmail.com">Contact ProtoVox</a>';
      else if (route !== "search") notify(e.message);
      if (route === "cart") {
        products = {};
        checkout();
      }
    }
  }
  addEventListener("hashchange", render);
  render();
})();
