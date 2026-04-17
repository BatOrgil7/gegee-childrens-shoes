import type { Metadata } from "next";

import { Card } from "@/components/ui/primitives";
import { siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div className="page-shell space-y-12 py-10">
      <div>
        <p className="subtle-kicker">Our story</p>
        <h1 className="section-heading mt-2">Гэгээ хүүхдийн гутал</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-ink/70">
          Gegee Children&apos;s Shoes is a warm corner inside UB MART where Mongolian parents can find reliable, bright, comfortable shoes for every little stage of growth.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
        <Card className="p-8">
          <h2 className="font-heading text-3xl font-extrabold">Mission</h2>
          <p className="mt-4 leading-8 text-ink/70">
            We help children move confidently with shoes that support play, learning, and family life across Mongolia&apos;s seasons.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {["Trusted brands", "Friendly sizing help", "Bright in-store service"].map((item) => (
              <div key={item} className="rounded-[24px] bg-primary/5 p-4 text-sm font-semibold">
                {item}
              </div>
            ))}
          </div>
        </Card>
        <Card className="overflow-hidden p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://picsum.photos/seed/gegee-store/1200/900"
            alt="Store inspiration"
            className="aspect-[4/3] w-full rounded-[26px] object-cover"
          />
        </Card>
      </div>

      <Card className="overflow-hidden p-2">
        <iframe
          title="UB MART location"
          src={`https://www.google.com/maps?q=${encodeURIComponent(siteConfig.location)}&output=embed`}
          className="h-[420px] w-full rounded-[28px]"
          loading="lazy"
        />
      </Card>
    </div>
  );
}
