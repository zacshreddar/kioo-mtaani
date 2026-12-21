import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeReference() {
  const buf = randomBytes(8);
  let out = "";
  for (let i = 0; i < 6; i += 1) out += ALPHABET[buf[i] % ALPHABET.length];
  return `KM-${out}`;
}

function str(value: unknown, max = 400) {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const item = str(body.item, 240);
  const customer = str(body.customer, 160);
  const contact = str(body.contact, 200);

  if (!item || !customer || !contact) {
    return NextResponse.json(
      { error: "Item, name and contact are all required." },
      { status: 400 },
    );
  }

  const kind =
    body.kind === "merch" || body.kind === "art" || body.kind === "custom"
      ? body.kind
      : "custom";

  const rawPrice = body.price;
  const price =
    rawPrice === null || rawPrice === undefined || rawPrice === ""
      ? null
      : Number.isFinite(Number(rawPrice))
        ? Math.max(0, Math.round(Number(rawPrice)))
        : null;

  const size = str(body.size, 8) || null;
  const note = str(body.note, 600) || null;

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const reference = makeReference();
      await db.insert(orders).values({
        reference,
        item,
        kind,
        price,
        size,
        customer,
        contact,
        note,
      });
      return NextResponse.json({
        reference,
        item,
        kind,
        total: price,
        size,
      });
    } catch (err) {
      lastError = err;
    }
  }

  console.error("[api/orders] insert failed", lastError);
  return NextResponse.json(
    { error: "We couldn't log that order. Please email kioomtaani@gmail.com." },
    { status: 500 },
  );
}
