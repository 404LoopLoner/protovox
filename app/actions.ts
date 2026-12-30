"use server";
import { db } from "./db";
import { redirect } from "next/navigation";
import sharp from "sharp";
export async function save(f: FormData) {
  const s = await db();
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const op = get("op"),
    next = [
      "idea",
      "order",
      "workshop",
      "partnership",
      "internship",
      "enquiry",
    ].includes(get("kind"))
      ? get("kind")
      : "";
  const back = op === "admin" ? "/admin" : "/portal";
  const finish = (msg: string): never =>
    redirect(
      back +
        "?msg=" +
        encodeURIComponent(msg) +
        (next
          ? "&kind=" + next + "&item=" + encodeURIComponent(get("item"))
          : ""),
    );
  if (!s)
    return finish(
      "Online services are unavailable. Contact ProtoVox directly.",
    );
  if (op === "logout") {
    await s.auth.signOut();
    redirect("/");
  }
  if (op === "login" || op === "register") {
    const auth = { email: get("email"), password: String(f.get("password")) };
    if (auth.password.length < 10)
      return finish("Use at least ten characters.");
    const result =
      op === "login"
        ? await s.auth.signInWithPassword(auth)
        : await s.auth.signUp(auth);
    if (result.error)
      return finish(
        op === "login"
          ? "Check your credentials and email confirmation."
          : "Unable to register. Check your email address and password or retry later.",
      );
    return finish(
      result.data.session
        ? "Signed in."
        : "Check your inbox for confirmation, then sign in.",
    );
  }
  const {
    data: { user },
  } = await s.auth.getUser();
  if (!user) return finish("Sign in to continue.");
  let error;
  if (op === "profile") {
    ({ error } = await s
      .from("profiles")
      .update({ display_name: get("name"), interests: get("interests") })
      .eq("id", user.id)
      .select()
      .single());
  } else if (op === "request" && next) {
    let subject = get("subject"),
      item = get("item") || null;
    if (item) {
      const { data } = await s
        .from("listings")
        .select("*")
        .eq("slug", item)
        .eq("visible", true)
        .maybeSingle();
      if (!data) return finish("Listing unavailable.");
      subject = data.title;
    }
    ({ error } = await s
      .from("requests")
      .insert({
        kind: next,
        subject,
        item,
        brief: get("brief"),
        qty: Number(get("qty") || 1),
      }));
  } else if (op === "admin" && (await s.rpc("is_staff")).data === true) {
    if (get("action") === "review") {
      ({ error } = await s
        .from("requests")
        .update({
          status: get("status"),
          note: get("note"),
          updated: new Date().toISOString(),
        })
        .eq("id", get("id"))
        .select()
        .single());
    } else if (get("action") === "access") {
      ({ error } = await s
        .from("profiles")
        .update({ active: get("active") === "true" })
        .eq("id", get("id"))
        .select()
        .single());
    } else {
      const file = f.get("file");
      let image = get("image") || null;
      if (image && !/^\/(?:\d|rover)\.webp$|^[a-f0-9-]{36}\.webp$/.test(image))
        return finish("Invalid image.");
      if (file instanceof File && file.size) {
        if (file.size > 4000000) return finish("Choose an image under 4 MB.");
        const buffer = await sharp(await file.arrayBuffer(), {
          limitInputPixels: 25000000,
        })
          .rotate()
          .resize(1400, 1400, { fit: "inside" })
          .webp()
          .toBuffer()
          .catch(() => null);
        if (!buffer) return finish("Unsupported image.");
        image = crypto.randomUUID() + ".webp";
        if (
          (
            await s.storage
              .from("projects")
              .upload(image, buffer, { contentType: "image/webp" })
          ).error
        )
          return finish("Image upload failed.");
      }
      const row = {
        title: get("title"),
        body: get("body"),
        detail: get("detail"),
        visible: get("visible") === "on",
        image,
        price: get("price") ? Number(get("price")) : null,
      };
      const q = s.from("listings");
      ({ error } = await (
        get("existing")
          ? q.update(row).eq("slug", get("slug"))
          : q.insert({ ...row, slug: get("slug"), category: get("category") })
      )
        .select()
        .single());
    }
  } else return finish("Access denied.");
  if (error)
    return finish("Could not save. Check your fields, access and connection.");
  redirect(
    back + "?msg=" + (op === "request" ? "Request+submitted" : "Changes+saved"),
  );
}
