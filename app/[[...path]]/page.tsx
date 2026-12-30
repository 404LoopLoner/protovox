import { Hero, Paths, Finder } from "../studio";
import Image from "next/image";
import { notFound } from "next/navigation";
import data from "../../catalog.json";
import Portal, { Query } from "../portal";
import { db } from "../db";
import { names } from "../routes";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Query>;
};
export async function generateMetadata({ params }: Props) {
  const [k = "", slug] = (await params).path || [];
  return {
    title:
      (slug
        ? data.find((x) => x.slug === slug)?.title
        : names[k] || "ProtoVox") + " | ProtoVox — From Idea to Prototype",
    robots: ["portal", "admin"].includes(k) ? { index: false } : undefined,
  };
}
const programs: Record<string, string[]> = {
  connect: [
    "A brief. A box. A working demo.",
    "ProtoVox Connect is our proposed model for bringing companies and institutions together. A company defines a technical challenge, the institution coordinates the cohort and ProtoVox prepares the hardware and build guide.",
    "How a placement takes shape",
    "Before applications open, agree on eligibility, mentor time, stipend terms and review dates. Students selected by the host use the kit to build, test and present a solution. Buying a kit never guarantees an internship.",
  ],
  engineering: [
    "Bring us an engineering brief.",
    "We welcome feasibility enquiries from product teams and industrial partners. Start with a non-confidential description of the problem, operating environment and required performance.",
    "Define the first milestone",
    "A proposed pilot begins with requirements and a bill of materials. Agree on cost, intellectual property, test methods and a handover plan before committing to fabrication.",
  ],
  research: [
    "From hypothesis to hardware.",
    "Our long-term research direction covers embedded sensing, robotics and automation. We welcome conversations with academic labs, industry researchers and public institutions.",
    "Research roadmap",
    "Start with a reproducible experiment. Record a baseline, compare prototype revisions and document the limits of the evidence. Public-sector collaborations are a future goal. No agency affiliation is implied.",
  ],
  junior: [
    "Your first working circuit",
    "Up to Class 12 · Start with basic electronics and sensors. Assemble a beginner kit, explore STEM through robotics and take a school project to a live demonstration.",
    "Try a design challenge",
    "Build a model that turns a light on at dusk. Change the threshold, test it near a window and explain each result. Ask for a guided practical workshop.",
  ],
  advanced: [
    "Engineering beyond the breadboard",
    "For college teams and independent builders working on advanced robotics, embedded systems, AI, IoT and automation.",
    "Turn a research question into a test",
    "Define a baseline, build an instrumented prototype and compare runs. Bring your data, firmware or advanced kit to a technical review. Explore internships for longer development work.",
  ],
  lab: [
    "Inside the Innovation Lab",
    "Bring a sketch, a rough circuit or a research question. We review technical feasibility, costs and risks before choosing the simplest test that could prove your idea.",
    "From bench to enclosure",
    "Map inputs and outputs. Develop firmware and software alongside the electronics. Integrate a custom PCB with a 3D-modelled, printed enclosure, then test the assembly against agreed product requirements.",
  ],
  internships: [
    "Build a technical portfolio",
    "Apply with a technical interest and your availability. Choose embedded firmware, mechanical design, automation or software. Placements depend on mentor capacity and an agreed project.",
    "What you’ll work on",
    "Scope a practical task with a mentor, participate in design reviews, log test results and prepare a working demo with a portfolio write-up. Confirm timing, terms and supervision before joining.",
  ],
  partners: [
    "Build with your institution",
    "For schools, colleges, education organisations and technology partners across India.",
    "Plan a pilot",
    "Choose a single robotics workshop, a kit-supported lab series or a semester design challenge. Share cohort size, location, facilities and learning goals for a proposal covering materials, supervision, budget and outcomes. Technology partners can offer tools or mentor reviews.",
  ],
  about: [
    "Students Share Ideas. We Build Them.",
    "ProtoVox brings school students, college teams and aspiring inventors into the engineering process through practical mentorship, workshops, kits and prototype development.",
    "Our vision",
    "Give the next generation of engineers, researchers and entrepreneurs a place to turn real problems into testable solutions. Our mission is to make every step accessible, from assembling a first circuit to demonstrating a working product.",
  ],
};
const idea = "/portal?kind=idea";
function Steps() {
  return (
    <section>
      <small>How ProtoVox works</small>
      <h2>The build process</h2>
      <div className="steps">
        {[
          "Idea submission",
          "Evaluation",
          "Design",
          "Development",
          "Testing",
          "Prototype",
        ].map((x, i) => (
          <div key={x}>
            <small>0{i + 1}</small>
            <h3>{x}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}
function Projects({ all = false }) {
  return (
    <div className="cards">
      {(all ? data : [data[2], data[0], data[3]]).map((x) => (
        <a className="card" key={x.slug} href={"/projects/" + x.slug}>
          <Image
            src={"/" + data.indexOf(x) + ".webp"}
            width={418}
            height={418}
            alt=""
          />
          <small>{x.domain}</small>
          <h3>{x.title} →</h3>
          <p>{x.level}</p>
        </a>
      ))}
    </div>
  );
}
export default async function Page({ params, searchParams }: Props) {
  const path = (await params).path || [],
    [k = "", slug] = path,
    q = await searchParams;
  if (!Object.hasOwn(names, k) || path.length > 2 || (slug && k !== "projects"))
    notFound();
  const title = <small>ProtoVox &nbsp; / &nbsp; {names[k]}</small>;
  if (["portal", "admin"].includes(k))
    return (
      <section className="wrap narrow">
        {title}
        <Portal q={q} admin={k === "admin"} />
      </section>
    );
  if (slug) {
    const x = data.find((p) => p.slug === slug);
    if (!x) notFound();
    return (
      <section className="wrap split">
        <div>
          {title}
          <h1>{x.title}</h1>
          <p>{x.overview}</p>
          <h3>How it works</h3>
          <p>{x.working}</p>
          <a className="btn" href={"/kits#" + slug}>
            Find the kit →
          </a>{" "}
          <a href={idea}>Pitch a variation →</a>
        </div>
        <article>
          <Image
            src={"/" + data.indexOf(x) + ".webp"}
            alt="Concept illustration"
            width={418}
            height={418}
          />
          <h3>Components</h3>
          {x.components.map(([a, b]) => (
            <p key={a}>
              {a} · {b}
            </p>
          ))}
        </article>
      </section>
    );
  }
  if (k === "contact")
    return (
      <section className="wrap narrow">
        {title}
        <h1>Talk to an engineer.</h1>
        <p>
          Tell us what you want to build, your timeline and where you need help.
        </p>
        <div className="actions">
          <a className="btn" href="https://wa.me/917025096158">
            WhatsApp →
          </a>
          <a href="tel:+917025096158">+91 70250 96158</a>
          <a href="mailto:protovox.tech@gmail.com">protovox.tech@gmail.com</a>
          <a href="/portal?kind=enquiry">Track an enquiry →</a>
        </div>
        <a href="/partners">Institutional partnerships →</a>
      </section>
    );
  if (programs[k]) {
    const [a, b, c, d] = programs[k];
    const org = ["partners", "connect", "engineering", "research"].includes(k);
    const art: Record<string, string> = {
      junior: "5",
      advanced: "rover",
      internships: "box",
      partners: "box",
      connect: "box",
      engineering: "rover",
      about: "rover",
    };
    return (
      <div className="wrap">
        <section className="split">
          <div>
            {title}
            <h1>{a}</h1>
            <p>{b}</p>
            <h3>{c}</h3>
            <p>{d}</p>
            <div className="actions">
              <a
                className="btn"
                href={
                  org
                    ? "/portal?kind=partnership"
                    : k === "internships"
                      ? "/portal?kind=internship"
                      : idea
                }
              >
                {org
                  ? "Request a proposal"
                  : k === "internships"
                    ? "Apply for an internship"
                    : "Submit Your Idea"}{" "}
                →
              </a>
              <a href={k === "about" ? "/partners" : "/projects"}>
                {k === "about" ? "Partner with us" : "Explore projects"} →
              </a>
            </div>
          </div>
          <Image
            className="featurephoto"
            width={800}
            height={800}
            alt="Engineering concept illustration"
            src={"/" + (art[k] || "bench") + ".webp"}
          />
        </section>
        {["internships", "partners", "connect"].includes(k) && (
          <section>
            <small>Programme design / example</small>
            <h2>Build a connected sensor.</h2>
            <div className="cards">
              {[
                [
                  "01 / Brief",
                  "A mentor sets a challenge. Identify a rising water level in a tabletop model and record false alerts.",
                ],
                [
                  "02 / Box",
                  "Assemble an ESP32, water sensor and buzzer. Log readings under different conditions.",
                ],
                [
                  "03 / Review",
                  "Share a demo, code and test log. Explain what failed and what you would change.",
                ],
              ].map(([t, d]) => (
                <article key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
            <div className="actions">
              <a href="/internships">Student applications →</a>
              <a href="/kits#smart-disaster-monitoring">View example kit →</a>
              <a href="/partners">Institutional programmes →</a>
            </div>
          </section>
        )}
        {k === "advanced" && (
          <section>
            <small>Independent builds</small>
            <h2>Design your own ProtoVox Box.</h2>
            <p>
              Share your project goal, budget, skills and parts you already own.
              Request a custom kit or a workspace discussion. Physical lab
              access is planned and subject to availability.
            </p>
            <a className="btn" href={idea}>
              Start a custom project →
            </a>
          </section>
        )}
        <Steps />
      </div>
    );
  }
  const s = await db();
  const result = s
    ? await s.from("listings").select("*").eq("visible", true).order("slug")
    : null;
  const items: any[] =
    result?.data ??
    (s
      ? []
      : data.map((x, i) => ({
          category: "kit",
          title: x.kit,
          slug: x.slug,
          image: "/" + i + ".webp",
          price: Number(x.price.replace(/\D/g, "")),
          body: x.kitdesc,
          detail: x.level + " · " + x.contents.join(", "),
        })));
  if (!s)
    items.push(
      {
        category: "workshop",
        slug: "circuit-studio",
        title: "First circuits",
        image: "/5.webp",
        body: "Build a light-sensitive indicator and trace each connection.",
        detail:
          "Junior · Beginners · Bring a notebook · Date and venue pending",
      },
      {
        category: "workshop",
        slug: "connected-sensors",
        title: "Connected sensors",
        image: "/0.webp",
        body: "Wire an ESP32 and plot readings on a dashboard.",
        detail: "College · Basic C · Bring a laptop · Date and venue pending",
      },
    );
  const list = (cat: string, max = Infinity) => {
    const selection = items.filter((x) => x.category === cat).slice(0, max);
    const nodes = selection.map((x) => (
      <article id={x.slug} key={x.slug} className="card">
        {x.image && (
          <Image
            alt={x.title}
            width={418}
            height={418}
            unoptimized={!x.image.startsWith("/")}
            src={
              x.image.startsWith("/")
                ? x.image
                : s!.storage.from("projects").getPublicUrl(x.image).data
                    .publicUrl
            }
          />
        )}
        <h3>{x.title}</h3>
        <p>{x.body}</p>
        {cat === "kit" ? (
          <details className="spec">
            <summary>Kit specifications</summary>
            <p>{x.detail}</p>
          </details>
        ) : (
          <p className="spec">{x.detail}</p>
        )}
        {["kit", "workshop"].includes(cat) && (
          <>
            <strong>
              {x.price
                ? "₹" + x.price.toLocaleString("en-IN")
                : "Price on request"}
            </strong>
            <a
              className="btn"
              href={
                "/portal?kind=" +
                (cat === "kit" ? "order" : "workshop") +
                "&item=" +
                x.slug
              }
            >
              {cat === "kit" ? "Request order" : "Register interest"} →
            </a>
          </>
        )}
      </article>
    ));
    return cat === "kit" && k === "kits" ? (
      <Finder items={selection}>{nodes}</Finder>
    ) : (
      <div className="cards">{nodes}</div>
    );
  };
  const showcase = (
    <section>
      <small>Student innovation showcase</small>
      <h2>Built by students</h2>
      {items.some((x) => x.category === "showcase") ? (
        list("showcase")
      ) : (
        <p>
          Have a working build? Send a short demo link and one lesson from
          testing for editorial review. We only publish with permission.
        </p>
      )}
      <a href="/portal?kind=enquiry">Propose a feature →</a>
    </section>
  );
  const kits = (
    <>
      <p>
        Illustrative images. Confirm parts, availability, delivery and final
        pricing with the team before payment.
      </p>
      {list("kit", k ? Infinity : 3)}
    </>
  );
  if (k)
    return (
      <div className="wrap">
        <section>
          {title}
          <h1>{names[k]}</h1>
          {result?.error && (
            <p>
              Listings unavailable. <a href="/contact">Contact the team</a>
            </p>
          )}
          {k === "projects" ? (
            <>
              <p>Explore engineering concepts, components and build methods.</p>
              <Projects all />
            </>
          ) : k === "kits" ? (
            kits
          ) : (
            <>
              <p>
                Upcoming programmes · Registration of interest does not
                guarantee a seat. The team will confirm schedule, fees and
                participation requirements.
              </p>
              {list("workshop")}
              {!items.some((x) => x.category === "workshop") && (
                <p>
                  Request a session on circuit design, soldering, 3D printing,
                  IoT or autonomous robotics.
                </p>
              )}
            </>
          )}
        </section>
        {k === "projects" ? (
          showcase
        ) : (
          <section>
            <h2>{k === "kits" ? "Need a custom kit?" : "Host a workshop"}</h2>
            <p>
              {k === "kits"
                ? "Ask for Arduino, ESP32, sensor modules, starter electronics or advanced engineering bundles."
                : "Share your preferred dates, venue and class size."}
            </p>
            <a
              className="btn"
              href={k === "kits" ? "/portal?kind=enquiry" : "/partners"}
            >
              Discuss requirements →
            </a>
          </section>
        )}
      </div>
    );
  return (
    <>
      <Hero />
      <div className="rail">
        <div className="wrap">
          {["junior", "advanced", "connect", "engineering", "research"].map(
            (d, i) => (
              <a key={d} href={"/" + d}>
                <b>0{i + 1}</b>
                {names[d]}
              </a>
            ),
          )}
        </div>
      </div>
      <div className="wrap">
        <Paths />
        <section className="widephoto">
          <Image
            src="/bench.webp"
            fill
            sizes="90vw"
            alt="Illustration of a workbench test"
          />
          <div>
            <small>02 / ProtoVox Connect</small>
            <h2>
              One box.
              <br />A real project brief.
            </h2>
            <p>
              Our proposed internship model pairs a company challenge with a
              ProtoVox Box. Students build a working demo and explain the
              results to a mentor.
            </p>
            <div className="actions">
              <a className="btn" href="/internships">
                Apply for internships →
              </a>
              <a href="/connect">Become a partner →</a>
            </div>
          </div>
        </section>
        <section>
          <small>03 / Project library</small>
          <h2>What could you build?</h2>
          <Projects />
          <a href="/projects">All engineering concepts →</a>
        </section>
        <section>
          <small>04 / Hardware</small>
          <h2>Inside the ProtoVox Box</h2>
          {kits}
          <a href="/kits">Browse all kits →</a>
        </section>
        <section className="split">
          <Image
            src="/rover.webp"
            width={680}
            height={680}
            alt="Concept rover"
          />
          <div>
            <small>05 / Innovation Lab</small>
            <h2>Bring your own idea.</h2>
            <p>
              Start with a rough sketch. Work through component selection,
              firmware and testing with Advanced ProtoVox.
            </p>
            <div className="actions">
              <a href="/lab">Inside the lab →</a>
              <a href="/workshops">Workshops →</a>
            </div>
          </div>
        </section>
        <Steps />
        {showcase}
        {list("news")}
        <section className="finish">
          <small>From Idea to Prototype.</small>
          <h2>Make the first move.</h2>
          <div className="actions">
            <a className="btn" href="/portal">
              Join ProtoVox →
            </a>
            <a href="/partners">Institutional partnerships →</a>
          </div>
        </section>
      </div>
    </>
  );
}
