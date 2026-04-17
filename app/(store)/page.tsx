import { Facebook, MapPin, PhoneCall, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { NewsletterSignup } from "@/components/ui/forms";
import { Button, Card } from "@/components/ui/primitives";
import { ProductCard } from "@/components/product/catalog";
import { ageGroups, siteConfig } from "@/lib/constants";
import { getHomePageData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [heroT, homeT, commonT, data] = await Promise.all([
    getTranslations("hero"),
    getTranslations("home"),
    getTranslations("common"),
    getHomePageData(),
  ]);

  return (
    <div className="space-y-20 pb-20">
      <section className="page-shell pt-10">
        <div className="relative overflow-hidden rounded-[40px] bg-white/85 px-6 py-12 shadow-card sm:px-10 lg:px-14 lg:py-16">
          <div className="absolute right-6 top-6 hidden rounded-full bg-secondary px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-ink md:block">
            {heroT("eyebrow")}
          </div>
          <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="subtle-kicker">{heroT("eyebrow")}</div>
              <h1 className="mt-3 font-heading text-5xl font-black leading-[1.02] text-ink sm:text-6xl">
                {siteConfig.nameMn}
              </h1>
              <p className="mt-4 text-lg font-semibold text-primary">
                {siteConfig.taglineMn} · {siteConfig.taglineEn}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-8 text-ink/70">
                {heroT("summary")}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/shop">
                  <Button>{commonT("shopNow")}</Button>
                </Link>
                <a
                  href={siteConfig.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white px-5 py-3 text-sm font-semibold"
                >
                  <Facebook className="h-4 w-4 text-primary" />
                  Facebook
                </a>
              </div>
            </div>
            <Card className="relative overflow-hidden bg-[radial-gradient(circle_at_top_right,_rgba(255,217,61,0.34),_transparent_30%),linear-gradient(180deg,_#FFFDF8_0%,_#FFF1E6_100%)] p-8">
              <div className="grid grid-cols-2 gap-4">
                {ageGroups.map((group) => (
                  <Link
                    key={group.value}
                    href={`/shop?ageGroup=${group.value}`}
                    className="rounded-[28px] bg-white p-5 shadow-soft transition hover:-translate-y-1"
                  >
                    <div className="text-3xl">{group.emoji}</div>
                    <p className="mt-4 font-heading text-xl font-extrabold">{group.labelEn}</p>
                    <p className="text-sm text-ink/60">{group.range}</p>
                  </Link>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-[24px] bg-accent/12 px-5 py-4 text-sm font-semibold text-ink/70">
                <Sparkles className="h-4 w-4 text-accent" />
                Soft soles, bright colors, trusted brands.
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="page-shell space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="subtle-kicker">{commonT("newArrivals")}</p>
            <h2 className="section-heading mt-2">{commonT("newArrivals")}</h2>
          </div>
          <Link href="/shop">
            <Button variant="outline">{commonT("viewAll")}</Button>
          </Link>
        </div>
        <div className="scrollbar-hide flex gap-5 overflow-x-auto pb-2">
          {data.newArrivals.map((product) => (
            <div key={product.id} className="min-w-[280px] flex-1">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      <section className="page-shell space-y-6">
        <div>
          <p className="subtle-kicker">{commonT("bestSellers")}</p>
          <h2 className="section-heading mt-2">{commonT("bestSellers")}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {data.featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="page-shell">
        <Card className="p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary" />
              <span className="font-semibold">UB MART 1-р давхар</span>
            </div>
            <div className="flex items-center gap-3">
              <PhoneCall className="h-5 w-5 text-primary" />
              <span className="font-semibold">{siteConfig.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-semibold">{commonT("openDaily")}</span>
            </div>
          </div>
        </Card>
      </section>

      <section className="page-shell space-y-6">
        <div>
          <p className="subtle-kicker">{homeT("brands")}</p>
          <h2 className="section-heading mt-2">{homeT("brands")}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {data.brands.map((brand) => (
            <Card key={brand} className="grid place-items-center p-6 text-center">
              <span className="font-heading text-lg font-extrabold">{brand}</span>
            </Card>
          ))}
        </div>
      </section>

      <section className="page-shell">
        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <Card className="bg-primary px-6 py-8 text-white sm:px-8">
            <p className="subtle-kicker !text-white/80">{homeT("facebookTitle")}</p>
            <h2 className="mt-2 font-heading text-4xl font-black">{homeT("facebookTitle")}</h2>
            <p className="mt-4 max-w-lg leading-8 text-white/85">{homeT("facebookBody")}</p>
            <div className="mt-6">
              <a href={siteConfig.facebookUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary">Visit Facebook</Button>
              </a>
            </div>
          </Card>
          <Card className="p-6 sm:p-8">
            <p className="subtle-kicker">{homeT("newsletterTitle")}</p>
            <h2 className="mt-2 font-heading text-3xl font-extrabold">
              {homeT("newsletterTitle")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink/70">{homeT("newsletterBody")}</p>
            <div className="mt-6">
              <NewsletterSignup />
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
