import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/constants";
import { getDb } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/shop", "/cart", "/checkout", "/account", "/about", "/contact", "/size-guide", "/faq"];

  try {
    const products = await getDb().product.findMany({
      select: {
        slug: true,
        updatedAt: true,
      },
    });

    return [
      ...routes.map((route) => ({
        url: `${siteConfig.url}${route}`,
        lastModified: new Date(),
      })),
      ...products.map((product) => ({
        url: `${siteConfig.url}/shop/${product.slug}`,
        lastModified: product.updatedAt,
      })),
    ];
  } catch {
    return routes.map((route) => ({
      url: `${siteConfig.url}${route}`,
      lastModified: new Date(),
    }));
  }
}
