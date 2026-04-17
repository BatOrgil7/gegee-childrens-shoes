import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getAdminOrders } from "@/lib/data";
import { getDb } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (role === "ADMIN") {
    const orders = await getAdminOrders(status);
    return NextResponse.json(orders);
  }

  const orders = await getDb().order.findMany({
    where: {
      userId,
      ...(status ? { status: status as never } : {}),
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}

export async function PATCH(request: Request) {
  const session = await auth();

  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Missing order update payload" }, { status: 400 });
  }

  const order = await getDb().order.update({
    where: { id: body.id },
    data: { status: body.status },
  });

  return NextResponse.json(order);
}
