import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { getDb } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const body = await request.json();
  const result = registerSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid registration details." },
      { status: 400 },
    );
  }

  const db = getDb();
  const existing = await db.user.findUnique({
    where: { email: result.data.email },
  });

  if (existing) {
    return NextResponse.json(
      { error: "This email is already registered." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(result.data.password, 10);

  const user = await db.user.create({
    data: {
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone,
      passwordHash,
    },
  });

  return NextResponse.json({
    id: user.id,
    email: user.email,
  });
}
