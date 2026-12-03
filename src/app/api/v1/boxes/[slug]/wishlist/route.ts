import { NextResponse } from "next/server";
import { requireUser, route } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { setWishlisted } from "@/server/boxes";

type Params = { slug: string };

export const PUT = route<Params>(async (_req, { params, user }) => {
  const me = requireUser(user);
  rateLimit(`wishlist:${me.id}`, 120, 60 * 60_000);
  return { wishlisted: await setWishlisted(params.slug, me, true) };
});

export const DELETE = route<Params>(async (_req, { params, user }) => {
  const me = requireUser(user);
  rateLimit(`wishlist:${me.id}`, 120, 60 * 60_000);
  await setWishlisted(params.slug, me, false);
  return NextResponse.json({ data: { wishlisted: false } });
});
