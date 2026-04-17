import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { uploadProductImage } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const session = await auth();

  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const result = await uploadProductImage(buffer, file.name);

  return NextResponse.json({ url: result.secure_url });
}
