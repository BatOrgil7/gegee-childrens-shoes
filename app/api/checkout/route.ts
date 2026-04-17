import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getDb } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validators";

function mntToUsdCents(amount: number) {
  return Math.max(Math.round((amount / 3450) * 100), 50);
}

export async function POST(request: Request) {
  const body = await request.json();
  const payload = checkoutSchema.safeParse(body);

  if (!payload.success) {
    return NextResponse.json({ error: "Invalid checkout details." }, { status: 400 });
  }

  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const db = getDb();
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const shippingMnt =
    payload.data.deliveryType === "ULAANBAATAR_DELIVERY" ? 8000 : 0;

  const order = await db.$transaction(async (transaction) => {
    const createdOrder = await transaction.order.create({
      data: {
        userId,
        customerName: payload.data.name,
        customerEmail: payload.data.email,
        customerPhone: payload.data.phone,
        totalMnt:
          payload.data.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          ) + shippingMnt,
        shippingMnt,
        deliveryType: payload.data.deliveryType,
        address:
          payload.data.deliveryType === "ULAANBAATAR_DELIVERY"
            ? {
                district: payload.data.district,
                khoroo: payload.data.khoroo,
                building: payload.data.building,
                apt: payload.data.apt,
              }
            : undefined,
        paymentMethod: payload.data.paymentMethod,
        items: {
          create: payload.data.items.map((item) => ({
            productId: item.productId,
            productName: item.nameMn,
            productBrand: item.brand,
            image: item.image,
            sizeEU: item.sizeEU,
            qty: item.quantity,
            priceMnt: item.price,
          })),
        },
      },
    });

    await Promise.all(
      payload.data.items.map((item) =>
        transaction.productSize.updateMany({
          where: {
            productId: item.productId,
            sizeEU: item.sizeEU,
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        }),
      ),
    );

    if (
      payload.data.deliveryType === "ULAANBAATAR_DELIVERY" &&
      userId
    ) {
      await transaction.address.create({
        data: {
          userId,
          label: "Latest delivery",
          district: payload.data.district ?? "",
          khoroo: payload.data.khoroo ?? "",
          building: payload.data.building ?? "",
          apt: payload.data.apt ?? "",
        },
      });
    }

    return createdOrder;
  });

  if (payload.data.paymentMethod === "STRIPE") {
    const stripe = getStripe();
    const sessionCheckout = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${origin}/checkout/success?orderId=${order.id}`,
      cancel_url: `${origin}/checkout`,
      customer_email: payload.data.email,
      line_items: [
        ...payload.data.items.map((item) => ({
          quantity: item.quantity,
          price_data: {
            currency: "usd",
            unit_amount: mntToUsdCents(item.price),
            product_data: {
              name: item.nameEn,
              description: `${item.brand} · EU ${item.sizeEU}`,
              images: [item.image],
            },
          },
        })),
        ...(shippingMnt > 0
          ? [
              {
                quantity: 1,
                price_data: {
                  currency: "usd",
                  unit_amount: mntToUsdCents(shippingMnt),
                  product_data: {
                    name: "Ulaanbaatar delivery",
                  },
                },
              },
            ]
          : []),
      ],
      metadata: {
        orderId: order.id,
      },
    });

    await db.order.update({
      where: { id: order.id },
      data: {
        paymentReference: sessionCheckout.id,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      url: sessionCheckout.url,
    });
  }

  return NextResponse.json({
    orderId: order.id,
    redirectUrl: `${origin}/checkout/success?orderId=${order.id}`,
  });
}
