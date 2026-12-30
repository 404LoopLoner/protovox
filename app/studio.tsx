"use client";
import Image from "next/image";
import { useState } from "react";
const slides = [
  ["box", "ProtoVox Box", "Robotics kit concept", "kits"],
  [
    "rover",
    "Autonomous rover",
    "Mobile robotics concept",
    "projects/gesture-controlled-robot",
  ],
  ["bench", "Inside the lab", "Electronics workspace concept", "lab"],
];
export function Hero() {
  const [n, set] = useState(0);
  const [photo, name, label, href] = slides[n];
  return (
    <div className="opening">
      <div className="wrap showroom">
        <div className="intro">
          <small>
            <i /> From Idea to Prototype.
          </small>
          <h1>
            Ideas Are
            <br />
            Everywhere.
            <br />
            <em>
              We Build What
              <br />
              Comes Next.
            </em>
          </h1>
          <p>
            From a simple concept to a fully functional prototype, ProtoVox
            helps students turn imagination into engineering reality.
          </p>
          <div className="actions">
            <a className="btn" href="/portal?kind=idea">
              Submit Your Idea →
            </a>
            <a className="btn outline" href="/projects">
              Explore Our Projects
            </a>
          </div>
        </div>
        <div className="displaycase">
          <a className="visual" href={"/" + href}>
            <Image
              key={photo}
              src={"/" + photo + ".webp"}
              alt={label}
              width={1254}
              height={1254}
              priority
              sizes="(max-width: 810px) 100vw, 60vw"
            />
          </a>
          <div className="dial">
            <div aria-live="polite">
              <a href={"/" + href}>
                <b>0{n + 1}</b> &nbsp; {name} →
              </a>
              <span>{label}</span>
            </div>
            <button
              aria-label="Previous concept"
              onClick={() => set((n + 2) % 3)}
            >
              ←
            </button>
            <button aria-label="Next concept" onClick={() => set((n + 1) % 3)}>
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
const paths = [
  [
    "School students",
    "ProtoVox Junior",
    "Build a light sensor, tune a circuit or drive a first robot. Choose a guided challenge for your class through Grade 12.",
    "junior",
    "Explore Junior",
    "5",
  ],
  [
    "College builders",
    "Advanced ProtoVox",
    "Bring a problem from your campus. Choose a controller, assemble a custom kit and agree on a measurable test with a mentor.",
    "advanced",
    "Plan a build",
    "rover",
  ],
  [
    "Institutions",
    "ProtoVox Connect",
    "Plan a cohort with hardware for each team, an engineering brief and a final demonstration. Agree on supervision before registration.",
    "partners",
    "Request a pilot",
    "box",
  ],
  [
    "Companies",
    "Industry collaboration",
    "Offer a project brief, review portfolios or propose an engineering internship. Define deliverables, mentorship and selection criteria with us.",
    "connect",
    "Explore Connect",
    "bench",
  ],
];
export function Paths() {
  const [n, set] = useState(0);
  const [, title, body, link, cta, img] = paths[n];
  return (
    <section>
      <small>01 &nbsp; / &nbsp; Choose your path</small>
      <h2>Students Share Ideas. We Build Them.</h2>
      <div className="choices">
        {paths.map(([name], i) => (
          <button key={name} aria-pressed={i === n} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="pathview" aria-live="polite">
        <Image src={"/" + img + ".webp"} width={680} height={420} alt="" />
        <div>
          <h3>{title}</h3>
          <p>{body}</p>
          <a href={"/" + link}>{cta} →</a>
        </div>
      </div>
    </section>
  );
}
export function Finder({
  items,
  children,
}: {
  items: { title: string; detail: string; body: string; price: number }[];
  children: React.ReactNode[];
}) {
  const [term, set] = useState(""),
    [sort, order] = useState("");
  const hits = items
    .map((x, i) => ({ ...x, i }))
    .filter((x) =>
      (x.title + " " + x.detail + " " + x.body)
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
    );
  if (sort)
    hits.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price,
    );
  return (
    <>
      <div className="tools">
        <input
          aria-label="Search kits"
          placeholder="Search kits, parts or difficulty"
          value={term}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label="Sort by price"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="">Featured</option>
          <option value="low">Price · Low to high</option>
          <option value="high">Price · High to low</option>
        </select>
      </div>
      <p role="status">
        {hits.length
          ? hits.length + " matching kits"
          : "No matches. Try another component or request a custom kit below."}
      </p>
      <div className="cards">{hits.map((x) => children[x.i])}</div>
    </>
  );
}
