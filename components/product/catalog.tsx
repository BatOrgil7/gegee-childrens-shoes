"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Heart, Loader2, Search, SlidersHorizontal, Star, ZoomIn } from "lucide-react";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import {
  Button,
  Card,
  Input,
  Select,
  Skeleton,
  StarRating,
  Textarea,
} from "@/components/ui/primitives";
import { ageGroups, brandLabels, genders, shoeColors } from "@/lib/constants";
import { formatMNT } from "@/lib/formatMNT";
import { reviewSchema } from "@/lib/validators";
import { cn, pickLocaleText } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

type Size = {
  id?: string;
  sizeEU: string;
  sizeUS: string;
  stock: number;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  brand: string;
  price: number;
  images: string[];
  ageGroup: string;
  gender: string;
  category: string;
  reviews?: { rating: number }[];
  sizes: Size[];
};

type ShopCatalogProps = {
  initialProducts: CatalogProduct[];
  initialNextCursor: string | null;
};

export function ProductCard({
  product,
  showAction = true,
}: {
  product: CatalogProduct;
  showAction?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("common");
  const addItem = useCartStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const selectedSize = product.sizes.find((size) => size.stock > 0) ?? product.sizes[0];
  const isWishlisted = wishlistItems.some((item) => item.productId === product.id);
  const rating =
    product.reviews && product.reviews.length > 0
      ? product.reviews.reduce((sum, review) => sum + review.rating, 0) /
        product.reviews.length
      : 0;

  return (
    <Card className="overflow-hidden p-3">
      <Link href={`/shop/${product.slug}`} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={pickLocaleText(locale, product.nameMn, product.nameEn)}
          className="aspect-square w-full rounded-[24px] object-cover"
        />
      </Link>
      <div className="space-y-3 p-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {product.brand}
            </span>
            <Link href={`/shop/${product.slug}`}>
              <h3 className="mt-2 font-heading text-lg font-extrabold leading-tight">
                {pickLocaleText(locale, product.nameMn, product.nameEn)}
              </h3>
            </Link>
          </div>
          <button
            type="button"
            aria-label="Toggle wishlist"
            onClick={() =>
              toggleWishlist({
                productId: product.id,
                slug: product.slug,
                image: product.images[0],
                nameMn: product.nameMn,
                nameEn: product.nameEn,
                price: product.price,
                brand: product.brand,
              })
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"
          >
            <Heart className={isWishlisted ? "h-4 w-4 fill-current" : "h-4 w-4"} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-ink">{formatMNT(product.price)}</p>
          {rating > 0 ? (
            <div className="flex items-center gap-1 text-xs font-semibold text-ink/60">
              <Star className="h-4 w-4 fill-secondary text-secondary" />
              {rating.toFixed(1)}
            </div>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {product.sizes.slice(0, 4).map((size) => (
            <span
              key={size.sizeEU}
              className="rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold text-ink/70"
            >
              EU {size.sizeEU}
            </span>
          ))}
        </div>
        {showAction ? (
          <Button
            className="w-full"
            onClick={() => {
              addItem({
                productId: product.id,
                slug: product.slug,
                nameMn: product.nameMn,
                nameEn: product.nameEn,
                brand: product.brand,
                price: product.price,
                image: product.images[0],
                quantity: 1,
                sizeEU: selectedSize?.sizeEU ?? "N/A",
                sizeUS: selectedSize?.sizeUS ?? "N/A",
              });
              toast.success(`${pickLocaleText(locale, product.nameMn, product.nameEn)} added`);
            }}
          >
            {t("addToCart")}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

export function ShopCatalog({
  initialProducts,
  initialNextCursor,
}: ShopCatalogProps) {
  const t = useTranslations("shop");
  const [products, setProducts] = useState(initialProducts);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    ageGroup: "",
    brand: "",
    gender: "",
    color: "",
    sort: "newest",
    minPrice: "",
    maxPrice: "",
  });
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const buildQuery = useCallback((cursor?: string | null) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    if (cursor) {
      params.set("cursor", cursor);
    }

    return params.toString();
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    startTransition(() => {
      setLoading(true);
    });

    fetch(`/api/products?${buildQuery()}`, {
      signal: controller.signal,
    })
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.items ?? []);
        setNextCursor(data.nextCursor ?? null);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [buildQuery]);

  useEffect(() => {
    if (!sentinelRef.current || !nextCursor) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting || loading) {
          return;
        }

        setLoading(true);
        fetch(`/api/products?${buildQuery(nextCursor)}`)
          .then((response) => response.json())
          .then((data) => {
            setProducts((current) => [...current, ...(data.items ?? [])]);
            setNextCursor(data.nextCursor ?? null);
          })
          .finally(() => setLoading(false));
      },
      { threshold: 0.2 },
    );

    observer.observe(sentinelRef.current);

    return () => observer.disconnect();
  }, [buildQuery, loading, nextCursor]);

  return (
    <div className="page-shell py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="subtle-kicker">{t("title")}</p>
          <h1 className="section-heading mt-2">Shop</h1>
        </div>
        <Button variant="outline" onClick={() => setMobileFiltersOpen((value) => !value)}>
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          {t("filters")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside
          className={cn(
            "glass-panel h-fit space-y-4 p-5",
            !mobileFiltersOpen && "hidden lg:block",
          )}
        >
          <div className="space-y-2">
            <label className="text-sm font-semibold">Age group</label>
            <div className="grid gap-2">
              {ageGroups.map((group) => (
                <button
                  key={group.value}
                  type="button"
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      ageGroup: current.ageGroup === group.value ? "" : group.value,
                    }))
                  }
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-left text-sm font-semibold",
                    filters.ageGroup === group.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-primary/10 bg-white",
                  )}
                >
                  {group.emoji} {group.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Brand</label>
            <Select
              value={filters.brand}
              onChange={(event) =>
                setFilters((current) => ({ ...current, brand: event.target.value }))
              }
            >
              <option value="">All brands</option>
              {brandLabels.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Gender</label>
            <div className="flex flex-wrap gap-2">
              {genders.map((gender) => (
                <button
                  key={gender.value}
                  type="button"
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      gender: current.gender === gender.value ? "" : gender.value,
                    }))
                  }
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-semibold",
                    filters.gender === gender.value
                      ? "bg-primary text-white"
                      : "bg-primary/8 text-ink/70",
                  )}
                >
                  {gender.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Color</label>
            <div className="flex flex-wrap gap-2">
              {shoeColors.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  aria-label={color.label}
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      color: current.color === color.value ? "" : color.value,
                    }))
                  }
                  className={cn(
                    "h-10 w-10 rounded-full border-4",
                    filters.color === color.value
                      ? "border-ink"
                      : "border-transparent",
                  )}
                  style={{ backgroundColor: color.value }}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Min price</label>
              <Input
                inputMode="numeric"
                value={filters.minPrice}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    minPrice: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Max price</label>
              <Input
                inputMode="numeric"
                value={filters.maxPrice}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    maxPrice: event.target.value,
                  }))
                }
              />
            </div>
          </div>
        </aside>

        <div className="space-y-5">
          <div className="glass-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
              <Input
                className="pl-11"
                placeholder="Search by brand or category"
                onChange={(event) =>
                  setFilters((current) => ({ ...current, brand: event.target.value }))
                }
              />
            </div>
            <Select
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({ ...current, sort: event.target.value }))
              }
              className="sm:max-w-[240px]"
            >
              <option value="newest">{t("newest")}</option>
              <option value="price-asc">{t("priceAsc")}</option>
              <option value="price-desc">{t("priceDesc")}</option>
              <option value="best-selling">{t("bestSelling")}</option>
            </Select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            {loading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <Card key={`skeleton-${index}`} className="p-3">
                    <Skeleton className="aspect-square w-full rounded-[24px]" />
                    <Skeleton className="mt-4 h-6 w-2/3" />
                    <Skeleton className="mt-3 h-4 w-1/3" />
                    <Skeleton className="mt-6 h-12 w-full rounded-full" />
                  </Card>
                ))
              : null}
          </div>

          <div ref={sentinelRef} className="h-6" />
          {loading ? (
            <div className="flex items-center justify-center text-sm font-semibold text-ink/60">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("loadMore")}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ImageGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [selected, setSelected] = useState(images[0]);

  return (
    <div className="space-y-4">
      <div className="group relative overflow-hidden rounded-[30px] bg-white p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={selected}
          alt={alt}
          className="aspect-square w-full rounded-[24px] object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute bottom-6 right-6 rounded-full bg-white/90 p-3 shadow-soft">
          <ZoomIn className="h-4 w-4 text-primary" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {images.map((image) => (
          <button
            key={image}
            type="button"
            onClick={() => setSelected(image)}
            className={cn(
              "overflow-hidden rounded-[22px] border-2 p-1",
              selected === image ? "border-primary" : "border-transparent",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={alt} className="aspect-square w-full rounded-[18px] object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function SizeSelector({
  sizes,
  value,
  onChange,
}: {
  sizes: Size[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [format, setFormat] = useState<"EU" | "US">("EU");
  const t = useTranslations("product");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{t("sizeChart")}</p>
        <div className="inline-flex rounded-full bg-primary/8 p-1">
          {(["EU", "US"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFormat(item)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-bold uppercase",
                format === item ? "bg-primary text-white" : "text-ink/60",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {sizes.map((size) => {
          const soldOut = size.stock <= 0;
          return (
            <button
              key={size.sizeEU}
              type="button"
              disabled={soldOut}
              onClick={() => onChange(size.sizeEU)}
              className={cn(
                "rounded-[22px] border px-4 py-3 text-sm font-semibold",
                soldOut &&
                  "cursor-not-allowed border-dashed border-primary/10 bg-primary/5 text-ink/40",
                !soldOut &&
                  value === size.sizeEU &&
                  "border-primary bg-primary text-white",
                !soldOut &&
                  value !== size.sizeEU &&
                  "border-primary/15 bg-white text-ink hover:border-primary/30",
              )}
            >
              {format === "EU" ? size.sizeEU : size.sizeUS}
              {soldOut ? (
                <span className="mt-1 block text-[11px] opacity-80">
                  {t("outOfStock")}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewCard({
  review,
}: {
  review: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string | Date;
    user?: {
      name: string | null;
      image?: string | null;
    } | null;
  };
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-heading text-lg font-bold">
            {review.user?.name ?? "Happy parent"}
          </p>
          <p className="text-xs text-ink/50">
            {new Date(review.createdAt).toLocaleDateString()}
          </p>
        </div>
        <StarRating value={review.rating} />
      </div>
      <p className="mt-4 text-sm leading-6 text-ink/70">{review.comment}</p>
    </Card>
  );
}

export function ReviewForm({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const t = useTranslations("product");
  const locale = useLocale();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<{
    productId: string;
    rating: number;
    comment: string;
  }>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      productId,
      rating: 5,
      comment: "",
    },
  });

  const rating = watch("rating");

  const onSubmit = handleSubmit(async (values) => {
    if (!session?.user) {
      toast.error(locale === "mn" ? "Сэтгэгдэл үлдээхдээ нэвтэрнэ үү." : "Please sign in first.");
      return;
    }

    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      toast.error(locale === "mn" ? "Сэтгэгдэл хадгалах боломжгүй." : "Could not save review.");
      return;
    }

    toast.success(locale === "mn" ? "Сэтгэгдэл хадгалагдлаа." : "Review saved.");
    reset({ productId, rating: 5, comment: "" });
    router.refresh();
  });

  return (
    <Card className="p-5">
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-semibold">{t("leaveReview")}</label>
          <div className="inline-flex gap-2">
            {Array.from({ length: 5 }, (_, index) => {
              const value = index + 1;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setValue("rating", value)}
                  className="text-secondary"
                >
                  <Star className={cn("h-5 w-5", value <= rating ? "fill-current" : "")} />
                </button>
              );
            })}
          </div>
        </div>
        <Textarea
          {...register("comment")}
          placeholder={
            locale === "mn"
              ? "Размер, тав тух, хүргэлтийн талаар бичээрэй."
              : "Share a quick note about fit, comfort, or delivery."
          }
        />
        {errors.comment ? (
          <p className="text-sm text-primary">{errors.comment.message}</p>
        ) : null}
        <Button type="submit" loading={isSubmitting}>
          {t("leaveReview")}
        </Button>
      </form>
    </Card>
  );
}

export function ProductPurchasePanel({
  product,
}: {
  product: CatalogProduct;
}) {
  const locale = useLocale();
  const t = useTranslations("common");
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.sizeEU ?? "");
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const size = product.sizes.find((entry) => entry.sizeEU === selectedSize) ?? product.sizes[0];
  const isWishlisted = wishlistItems.some((item) => item.productId === product.id);

  return (
    <div className="space-y-6">
      <SizeSelector
        sizes={product.sizes}
        value={selectedSize}
        onChange={setSelectedSize}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setQuantity((value) => Math.max(value - 1, 1))}
          className="h-12 w-12 rounded-full bg-primary/10 text-primary"
        >
          -
        </button>
        <span className="text-lg font-bold">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((value) => value + 1)}
          className="h-12 w-12 rounded-full bg-primary/10 text-primary"
        >
          +
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <Button
          onClick={() => {
            addItem({
              productId: product.id,
              slug: product.slug,
              nameMn: product.nameMn,
              nameEn: product.nameEn,
              brand: product.brand,
              price: product.price,
              image: product.images[0],
              quantity,
              sizeEU: size?.sizeEU ?? "N/A",
              sizeUS: size?.sizeUS ?? "N/A",
            });
            toast.success(
              `${pickLocaleText(locale, product.nameMn, product.nameEn)} ${t("addToCart").toLowerCase()}`,
            );
          }}
        >
          {t("addToCart")}
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toggleWishlist({
              productId: product.id,
              slug: product.slug,
              image: product.images[0],
              nameMn: product.nameMn,
              nameEn: product.nameEn,
              price: product.price,
              brand: product.brand,
            })
          }
        >
          <Heart className={cn("mr-2 h-4 w-4", isWishlisted ? "fill-current" : "")} />
          {t("wishlist")}
        </Button>
      </div>
    </div>
  );
}
