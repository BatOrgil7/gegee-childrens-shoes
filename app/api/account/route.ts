import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getAccountData } from "@/lib/data";
import { getDb } from "@/lib/prisma";
import { profileSchema } from "@/lib/validators";

export async function GET() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getAccountData(userId);
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const payload = profileSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ error: "Invalid profile details" }, { status: 400 });
  }

  const updates: Record<string, string> = {
    name: payload.data.name,
    phone: payload.data.phone,
  };

  if (payload.data.password) {
    updates.passwordHash = await bcrypt.hash(payload.data.password, 10);
  }

  const user = await getDb().user.update({
    where: { id: userId },
    data: updates,
  });

  return NextResponse.json({
    id: user.id,
    name: user.name,
    phone: user.phone,
  });
}
