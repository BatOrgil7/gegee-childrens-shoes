import { ProductManagement } from "@/components/admin/admin-client";
import { getAdminProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="page-shell py-10">
      <ProductManagement products={products} />
    </div>
  );
}
