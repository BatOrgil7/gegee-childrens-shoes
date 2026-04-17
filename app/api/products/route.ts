import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getCatalogProducts } from "@/lib/data";
import { getDb } from "@/lib/prisma";
import { productMutationSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await getCatalogProducts({
    ageGroup: searchParams.get("ageGroup") ?? undefined,
    brand: searchParams.get("brand") ?? undefined,
    gender: searchParams.get("gender") ?? undefined,
    color: searchParams.get("color") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    cursor: searchParams.get("cursor") ?? undefined,
    minPrice: searchParams.get("minPrice")
      ? Number(searchParams.get("minPrice"))
      : undefined,
    maxPrice: searchParams.get("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : undefined,
  });

  return NextResponse.json(data);
}

async function requireAdmin() {
  const session = await auth();

  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const payload = productMutationSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ error: "Invalid product payload" }, { status: 400 });
  }

  const product = await getDb().product.create({
    data: {
      slug: payload.data.slug,
      nameMn: payload.data.nameMn,
      nameEn: payload.data.nameEn,
      brand: payload.data.brand,
      descriptionMn: payload.data.descriptionMn,
      descriptionEn: payload.data.descriptionEn,
      price: payload.data.price,
      gender: payload.data.gender,
      ageGroup: payload.data.ageGroup,
      category: payload.data.category,
      isFeatured: payload.data.isFeatured,
      images: payload.data.images,
      sizes: {
        create: payload.data.sizes,
      },
    },
  });

  return NextResponse.json(product);
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const payload = productMutationSchema.safeParse(body);

  if (!payload.success || !payload.data.id) {
    return NextResponse.json({ error: "Invalid product payload" }, { status: 400 });
  }

  const db = getDb();
  const product = await db.$transaction(async (transaction) => {
    await transaction.productSize.deleteMany({
      where: { productId: payload.data.id },
    });

    return transaction.product.update({
      where: { id: payload.data.id },
      data: {
        slug: payload.data.slug,
        nameMn: payload.data.nameMn,
        nameEn: payload.data.nameEn,
        brand: payload.data.brand,
        descriptionMn: payload.data.descriptionMn,
        descriptionEn: payload.data.descriptionEn,
        price: payload.data.price,
        gender: payload.data.gender,
        ageGroup: payload.data.ageGroup,
        category: payload.data.category,
        isFeatured: payload.data.isFeatured,
        images: payload.data.images,
        sizes: {
          create: payload.data.sizes,
        },
      },
    });
  });

  return NextResponse.json(product);
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing product id" }, { status: 400 });
  }

  await getDb().product.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true });
}
