import type { Metadata } from "next";

import { CartPageClient } from "@/components/ui/forms";

export const metadata: Metadata = {
  title: "Cart",
};

export default function CartPage() {
  return <CartPageClient />;
}
