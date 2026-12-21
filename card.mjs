import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";

export default async (req) => {
  const store = getStore({ name: "cards", consistency: "strong" });
  if (req.method === "POST") {
    const text = await req.text();
    if (text.length > 10000) return new Response("Too large", { status: 413 });
    let card;
    try { card = JSON.parse(text); } catch { return new Response("Bad card", { status: 400 }); }
    const name = String(card?.to ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 20).replace(/^-+|-+$/g, "") || "card";
    const id = `${name}-${randomBytes(5).toString("hex")}`;
    await store.setJSON(id, card);
    return Response.json({ id });
  }
  const id = new URL(req.url).searchParams.get("id") || "";
  const card = id && (await store.get(id, { type: "json" }));
  return card ? Response.json(card) : new Response("Not found", { status: 404 });
};

export const config = { path: "/api/card" };
