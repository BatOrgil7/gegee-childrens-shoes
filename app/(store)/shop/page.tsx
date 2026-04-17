import type { Metadata } from "next";

import { ShopCatalog } from "@/components/product/catalog";
import { getCatalogProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shop",
  description: "Filter kids and baby shoes by age, size, brand, color, and price.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const data = await getCatalogProducts();

  return (
    <ShopCatalog
      initialProducts={data.items}
      initialNextCursor={data.nextCursor}
    />
  );
}
