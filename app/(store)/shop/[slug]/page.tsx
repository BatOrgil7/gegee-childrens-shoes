import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";

import {
  ImageGallery,
  ProductCard,
  ProductPurchasePanel,
  ReviewCard,
  ReviewForm,
} from "@/components/product/catalog";
import { StarRating } from "@/components/ui/primitives";
import { formatMNT } from "@/lib/formatMNT";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { pickLocaleText } from "@/lib/utils";

type ProductPageProps = {
  params: { slug: string };
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    return {
      title: "Product not found",
    };
  }

  return {
    title: product.nameMn,
    description: product.descriptionEn,
    openGraph: {
      images: [
        {
          url: product.images[0],
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const locale = await getLocale();
  const product = await getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.ageGroup, product.id);
  const averageRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, review) => sum + review.rating, 0) /
        product.reviews.length
      : 0;

  return (
    <div className="page-shell space-y-16 py-10">
      <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <ImageGallery
          images={product.images}
          alt={pickLocaleText(locale, product.nameMn, product.nameEn)}
        />
        <div className="space-y-6">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              {product.brand}
            </span>
            <h1 className="font-heading text-4xl font-black">
              {pickLocaleText(locale, product.nameMn, product.nameEn)}
            </h1>
            <p className="text-lg font-semibold text-primary">{formatMNT(product.price)}</p>
            {averageRating > 0 ? (
              <div className="flex items-center gap-3">
                <StarRating value={averageRating} />
                <span className="text-sm text-ink/60">
                  {averageRating.toFixed(1)} · {product.reviews.length} reviews
                </span>
              </div>
            ) : null}
          </div>

          <ProductPurchasePanel product={product} />

          <div className="space-y-3">
            {[
              ["Description", product.descriptionEn],
              ["Size Guide", "EU and US sizing is shown directly beside each available stock entry."],
              ["Care Instructions", "Wipe clean with a soft cloth, air dry naturally, and avoid long sun exposure."],
              ["Shipping Info", "Pick up from UB MART for free or choose flat-fee Ulaanbaatar delivery."],
            ].map(([title, body]) => (
              <details key={title} className="rounded-[24px] border border-primary/10 bg-white px-5 py-4" open={title === "Description"}>
                <summary className="cursor-pointer list-none font-semibold">{title}</summary>
                <p className="mt-3 text-sm leading-7 text-ink/70">{body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <section className="space-y-6">
        <div>
          <p className="subtle-kicker">Related</p>
          <h2 className="section-heading mt-2">You May Also Like</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {related.map((entry) => (
            <ProductCard key={entry.id} product={entry} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div>
            <p className="subtle-kicker">Reviews</p>
            <h2 className="section-heading mt-2">Customer Reviews</h2>
          </div>
          <div className="grid gap-4">
            {product.reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
        <ReviewForm productId={product.id} />
      </section>
    </div>
  );
}
