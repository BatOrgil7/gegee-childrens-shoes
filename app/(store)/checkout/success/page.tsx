import Link from "next/link";

import { Button, Card } from "@/components/ui/primitives";
import { formatMNT } from "@/lib/formatMNT";
import { getDb } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { orderId?: string };
}) {
  const order = searchParams.orderId
    ? await getDb().order.findUnique({
        where: { id: searchParams.orderId },
        include: { items: true },
      })
    : null;

  return (
    <div className="page-shell py-20">
      <Card className="mx-auto max-w-4xl p-8 sm:p-10">
        <p className="subtle-kicker">Order confirmed</p>
        <h1 className="section-heading mt-2">Thank you for shopping with Gegee.</h1>
        <p className="mt-4 text-sm leading-7 text-ink/70">
          Your order has been recorded and our team will contact you if anything needs confirmation.
        </p>
        {order ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-primary/10 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-sm text-ink/60">
                      {item.qty} × {formatMNT(item.priceMnt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-[28px] bg-primary/5 p-6">
              <p className="text-sm font-semibold text-ink/60">Order number</p>
              <p className="mt-2 font-heading text-3xl font-extrabold">
                {order.id.slice(-8).toUpperCase()}
              </p>
              <p className="mt-6 text-sm font-semibold text-ink/60">Total</p>
              <p className="mt-2 text-2xl font-bold">{formatMNT(order.totalMnt)}</p>
            </div>
          </div>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/account">
            <Button>Track Order</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
