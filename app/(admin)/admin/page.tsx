import { Package, ShoppingBag, TriangleAlert, Wallet } from "lucide-react";

import { SalesChart } from "@/components/admin/admin-client";
import { Card } from "@/components/ui/primitives";
import { formatMNT } from "@/lib/formatMNT";
import { getAdminOverview } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const overview = await getAdminOverview();

  const stats = [
    {
      label: "Today's Revenue",
      value: formatMNT(overview.revenueToday),
      icon: Wallet,
    },
    {
      label: "Orders Today",
      value: String(overview.ordersToday),
      icon: ShoppingBag,
    },
    {
      label: "Total Products",
      value: String(overview.productsTotal),
      icon: Package,
    },
    {
      label: "Low Stock Alerts",
      value: String(overview.lowStockCount),
      icon: TriangleAlert,
    },
  ];

  return (
    <div className="page-shell space-y-8 py-10">
      <div>
        <p className="subtle-kicker">Admin</p>
        <h1 className="section-heading mt-2">Dashboard</h1>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink/60">{stat.label}</p>
              <stat.icon className="h-5 w-5 text-primary" />
            </div>
            <p className="mt-5 font-heading text-4xl font-black">{stat.value}</p>
          </Card>
        ))}
      </div>
      <SalesChart data={overview.salesChart} />
      <Card className="p-6">
        <h2 className="font-heading text-2xl font-extrabold">Newest customers</h2>
        <div className="mt-6 grid gap-3">
          {overview.customers.map((customer) => (
            <div
              key={customer.id}
              className="flex items-center justify-between rounded-[24px] bg-primary/5 px-5 py-4"
            >
              <div>
                <p className="font-semibold">{customer.name ?? customer.email}</p>
                <p className="text-sm text-ink/60">{customer.email}</p>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                {formatDate(customer.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
