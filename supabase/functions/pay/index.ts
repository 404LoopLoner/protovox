import { createClient } from "npm:@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) || "";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization,apikey,content-type,x-client-info",
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  const reply = (data: unknown) => Response.json(data, { headers });
  try {
    const db = createClient(
      env("SUPABASE_URL"),
      env("SUPABASE_SERVICE_ROLE_KEY"),
    );
    const {
      data: { user },
    } = await db.auth.getUser(
      (req.headers.get("Authorization") || "").replace(/^Bearer /, ""),
    );
    if (!user) return reply({ error: "Sign in first" });
    const { id, check } = await req.json();
    const { data: o } = await db
      .from("pv_orders")
      .select("*")
      .eq("id", id)
      .eq("student", user.id)
      .eq("stage", "Confirmed")
      .single();
    if (!o || o.payment) return reply({ error: "Refresh order status" });
    const key = env("RAZORPAY_KEY_ID"),
      secret = env("RAZORPAY_KEY_SECRET");
    if (!key || !secret)
      return reply({ error: "Online payment is not configured." });
    async function api(path: string, body?: unknown) {
      const r = await fetch("https://api.razorpay.com/v1/orders" + path, {
        method: body ? "POST" : "GET",
        headers: {
          Authorization: "Basic " + btoa(key + ":" + secret),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw Error();
      return r.json();
    }
    const amount = o.total * 100;
    if (o.gateway) {
      const list = await api("/" + o.gateway + "/payments");
      const paid = list.items.find(
        (p: any) =>
          p.order_id === o.gateway &&
          p.status === "captured" &&
          p.amount === amount &&
          p.currency === "INR",
      );
      if (paid) {
        const { error } = await db
          .from("pv_orders")
          .update({ payment: paid.id })
          .eq("id", id)
          .eq("gateway", o.gateway);
        if (error) throw error;
        return reply({ paid: true });
      }
    }
    if (check)
      return reply({
        error: "Capture pending. Check again before retrying payment.",
      });
    if (!o.gateway) {
      const created = await api("", { amount, currency: "INR", receipt: o.id });
      const { error } = await db
        .from("pv_orders")
        .update({ gateway: created.id })
        .eq("id", id)
        .eq("stage", "Confirmed")
        .is("gateway", null)
        .select()
        .single();
      if (error) throw error;
      o.gateway = created.id;
    }
    return reply({ key, amount, order_id: o.gateway, currency: "INR" });
  } catch {
    return reply({
      error:
        "Payment service unavailable. Check payment status before retrying.",
    });
  }
});
