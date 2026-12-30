import { save } from "./actions";
import { db, states } from "./db";
import Submit from "./submit";
import { notFound, redirect } from "next/navigation";
export type Query = Record<string, string>;
const labels: Query = {
  idea: "Submit your idea",
  order: "Request a kit order",
  workshop: "Register for a workshop",
  internship: "Apply for an internship",
  enquiry: "Send an enquiry",
  partnership: "Discuss a partnership",
};
function Hidden({ values }: { values: Query }) {
  return (
    <>
      {Object.entries(values).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v || ""} />
      ))}
    </>
  );
}
function Editor({ x }: { x?: any }) {
  return (
    <details>
      <summary>
        {x
          ? x.category + " / " + x.title + (x.visible ? "" : " · Hidden")
          : "Add a listing or announcement"}
      </summary>
      <form action={save}>
        <Hidden values={{ op: "admin", existing: x?.slug, image: x?.image }} />
        <label>
          Slug
          <input
            name="slug"
            pattern="[a-z0-9-]{1,90}"
            required
            readOnly={!!x}
            defaultValue={x?.slug}
          />
        </label>
        {!x && (
          <label>
            Section
            <select name="category">
              {["kit", "workshop", "showcase", "news"].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Title
          <input
            name="title"
            required
            minLength={2}
            maxLength={120}
            defaultValue={x?.title}
          />
        </label>
        <label>
          Description
          <textarea
            name="body"
            required
            minLength={5}
            maxLength={3000}
            defaultValue={x?.body}
          />
        </label>
        <label>
          Difficulty and specs, event schedule and eligibility, or credit
          <textarea
            name="detail"
            required
            minLength={2}
            maxLength={2000}
            defaultValue={x?.detail}
          />
        </label>
        <label>
          Price in INR · leave blank for quote
          <input name="price" type="number" min="1" defaultValue={x?.price} />
        </label>
        <label>
          Public image · required for new kits
          <input
            type="file"
            name="file"
            accept="image/png,image/jpeg,image/webp"
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="visible"
            defaultChecked={x?.visible ?? true}
          />{" "}
          Publish
        </label>
        <Submit text="Save listing" />
      </form>
    </details>
  );
}
export default async function Portal({
  admin,
  q,
}: {
  admin: boolean;
  q: Query;
}) {
  const s = await db(),
    kind = Object.hasOwn(labels, q.kind) ? q.kind : "",
    item = q.item || "";
  if (!s) {
    if (admin) notFound();
    return (
      <>
        <h2>{labels[kind] || "Student Portal"}</h2>
        <p>
          Online accounts are offline. Contact the team to arrange your next
          step.
        </p>
        <a
          className="btn"
          href={
            "https://wa.me/917025096158?text=" +
            encodeURIComponent(
              "ProtoVox · " + (labels[kind] || "Student Portal") + " " + item,
            )
          }
        >
          Continue on WhatsApp →
        </a>{" "}
        <a href="/contact">Other contacts</a>
      </>
    );
  }
  const {
    data: { user },
  } = await s.auth.getUser();
  if (!user) {
    if (admin) redirect("/portal");
    return (
      <>
        <p>{q.msg}</p>
        <h2>{labels[kind] || "Your workspace"}</h2>
        <p>
          Use your email to track submissions and receive progress updates.
          Students under 18 should use a parent or guardian’s account with their
          help.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {["login", "register"].map((op) => (
            <form action={save} key={op}>
              <Hidden values={{ op, kind, item }} />
              <h3>{op === "login" ? "Welcome back" : "Join ProtoVox"}</h3>
              <label>
                Email
                <input type="email" required name="email" />
              </label>
              <label>
                Password · 10+ characters
                <input
                  type="password"
                  minLength={10}
                  required
                  name="password"
                  autoComplete={
                    op === "login" ? "current-password" : "new-password"
                  }
                />
              </label>
              <Submit text={op === "login" ? "Sign in" : "Create account"} />
            </form>
          ))}
        </div>
      </>
    );
  }
  const staff = (await s.rpc("is_staff")).data === true;
  if (admin && !staff) notFound();
  const page = Math.max(0, parseInt(q.page) || 0),
    start = page * 30;
  let query = s
    .from("requests")
    .select("*,profiles(email,display_name)", { count: "exact" })
    .order("updated", { ascending: false })
    .range(start, start + 29);
  if (!admin) query = query.eq("student", user.id);
  if (Object.hasOwn(labels, q.filter)) query = query.eq("kind", q.filter);
  const { data: rows, count, error } = await query;
  if (error) throw error;
  const { data: person } = await s
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!person) throw Error();
  const listings = admin
    ? (await s.from("listings").select("*").order("category").throwOnError())
        .data
    : [];
  const people = admin
    ? (await s.from("profiles").select("*").order("email").throwOnError()).data
    : [];
  const chosen = item
    ? (
        await s
          .from("listings")
          .select("*")
          .eq("slug", item)
          .eq("visible", true)
          .maybeSingle()
      ).data
    : null;
  return (
    <>
      <p role="status">{q.msg}</p>
      <h2>{admin ? "Operations" : person.display_name || user.email}</h2>
      <div className="actions">
        {staff && (
          <a href={admin ? "/portal" : "/admin"}>
            {admin ? "Student view" : "Administration"} →
          </a>
        )}
        <form className="plain" action={save}>
          <Hidden values={{ op: "logout" }} />
          <Submit text="Sign out" />
        </form>
      </div>
      {admin ? (
        <>
          <h3>
            {people.length} profiles · {listings.length} listings
          </h3>
          <details>
            <summary>Student directory</summary>
            {people.map((p) => (
              <form key={p.id} action={save}>
                <Hidden
                  values={{
                    op: "admin",
                    action: "access",
                    id: p.id,
                    active: String(!p.active),
                  }}
                />
                {p.display_name} · {p.email}
                <p>{p.interests}</p>
                <Submit
                  text={p.active ? "Pause submissions" : "Restore submissions"}
                />
              </form>
            ))}
          </details>
          <details>
            <summary>Manage kits, workshops, student projects and news</summary>
            <Editor />
            {listings.map((x) => (
              <Editor key={x.slug} x={x} />
            ))}
          </details>
        </>
      ) : !person.active ? (
        <p>Submissions paused. Contact the team.</p>
      ) : (
        <>
          <details>
            <summary>Edit profile</summary>
            <form action={save}>
              <Hidden values={{ op: "profile" }} />
              <label>
                Display name
                <input
                  name="name"
                  maxLength={100}
                  defaultValue={person.display_name}
                />
              </label>
              <label>
                Technical interests
                <textarea
                  name="interests"
                  maxLength={1500}
                  defaultValue={person.interests}
                />
              </label>
              <Submit text="Update profile" />
            </form>
          </details>
          <div className="actions">
            {Object.keys(labels).map((k) => (
              <a
                key={k}
                href={
                  k === "order"
                    ? "/kits"
                    : k === "workshop"
                      ? "/workshops"
                      : "/portal?kind=" + k
                }
              >
                {labels[k]} →
              </a>
            ))}
          </div>
          {kind && (
            <form action={save}>
              <Hidden values={{ op: "request", kind, item }} />
              <h3>{labels[kind]}</h3>
              {chosen ? (
                <p>
                  {chosen.title} ·{" "}
                  {chosen.price ? "₹" + chosen.price : "Quote required"}
                  <br />
                  {chosen.detail}
                </p>
              ) : (
                <label>
                  {kind === "internship" ? "Technical interest" : "Subject"}
                  <input
                    name="subject"
                    required
                    minLength={2}
                    maxLength={150}
                  />
                </label>
              )}
              {kind === "order" && (
                <label>
                  Quantity · final cost and shipping confirmed separately
                  <input
                    type="number"
                    min="1"
                    max="50"
                    name="qty"
                    required
                    defaultValue="1"
                  />
                </label>
              )}
              <label>
                {(
                  {
                    idea: "What should it do? Describe constraints and what you have tried.",
                    internship:
                      "Skills, availability, portfolio link and what you want to build",
                    order: "Delivery city and requirements",
                    workshop: "Learning level and availability",
                  } as Query
                )[kind] || "Tell us what you need"}
                <textarea
                  name="brief"
                  required
                  minLength={5}
                  maxLength={3000}
                />
              </label>
              <small>
                Only you and authorised staff can read your request. Omit
                sensitive details.
              </small>
              <Submit text={labels[kind]} />
            </form>
          )}
        </>
      )}
      <h2>Updates & history · {count}</h2>
      <div className="actions">
        <a href="?page=0">All</a>
        {Object.keys(labels).map((k) => (
          <a key={k} href={"?filter=" + k}>
            {k}
          </a>
        ))}
      </div>
      {!rows.length && <p>No matching submissions yet.</p>}
      {rows.map((r) => (
        <article key={r.id}>
          <small>
            {r.kind} / {r.status} ·{" "}
            {new Date(r.updated).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST
          </small>
          <h3>
            {r.subject}
            {r.item ? " · " + r.item + " × " + r.qty : ""}
          </h3>
          {admin && r.profiles?.email}
          <p>{r.brief}</p>
          {r.note && <strong>Team update — {r.note}</strong>}
          {admin && (
            <form action={save}>
              <Hidden values={{ op: "admin", action: "review", id: r.id }} />
              <label>
                Status
                <select name="status" defaultValue={r.status}>
                  {states.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                Message to student
                <textarea name="note" maxLength={2000} defaultValue={r.note} />
              </label>
              <Submit text="Publish update" />
            </form>
          )}
        </article>
      ))}
      {[page - 1, page + 1].map(
        (n) =>
          n >= 0 &&
          n * 30 < (count || 0) && (
            <a
              key={n}
              href={
                "?page=" + n + "&filter=" + encodeURIComponent(q.filter || "")
              }
            >
              {n < page ? "← Previous" : "Next →"}
            </a>
          ),
      )}
    </>
  );
}
