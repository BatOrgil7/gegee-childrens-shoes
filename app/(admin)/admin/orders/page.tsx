import { OrdersManagement } from "@/components/admin/admin-client";
import { getAdminOrders } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="page-shell py-10">
      <OrdersManagement orders={orders} />
    </div>
  );
}
