import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getDb } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const payload = reviewSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ error: "Invalid review." }, { status: 400 });
  }

  const review = await getDb().review.upsert({
    where: {
      userId_productId: {
        userId,
        productId: payload.data.productId,
      },
    },
    update: {
      rating: payload.data.rating,
      comment: payload.data.comment,
    },
    create: {
      userId,
      productId: payload.data.productId,
      rating: payload.data.rating,
      comment: payload.data.comment,
    },
  });

  return NextResponse.json(review);
}
