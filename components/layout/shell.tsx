"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Languages, Menu, PhoneCall, ShoppingBag, Sparkles, X } from "lucide-react";
import { SessionProvider, useSession } from "next-auth/react";
import { NextIntlClientProvider, useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Toaster } from "react-hot-toast";

import { Button } from "@/components/ui/primitives";
import { siteConfig } from "@/lib/constants";
import { formatMNT } from "@/lib/formatMNT";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

export function ShellProviders({
  children,
  locale,
  messages,
}: {
  children: React.ReactNode;
  locale: string;
  messages: Record<string, unknown>;
}) {
  return (
    <SessionProvider>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: 18,
              background: "#1A1A2E",
              color: "#FFF9F5",
            },
          }}
        />
      </NextIntlClientProvider>
    </SessionProvider>
  );
}

const navItems = [
  { href: "/shop", key: "shop" },
  { href: "/about", key: "about" },
  { href: "/size-guide", key: "sizeGuide" },
  { href: "/faq", key: "faq" },
  { href: "/contact", key: "contact" },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPath = pathname.startsWith("/admin");

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 bg-confetti opacity-80" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header isAdminPath={isAdminPath} />
        <main className="flex-1">{children}</main>
        {!isAdminPath ? <Footer /> : null}
        <CartDrawer />
      </div>
    </div>
  );
}

function Header({ isAdminPath }: { isAdminPath: boolean }) {
  const t = useTranslations("nav");
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const openCart = useCartStore((state) => state.open);

  const links = useMemo(
    () =>
      navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="text-sm font-semibold text-ink/80 transition hover:text-primary"
        >
          {t(item.key)}
        </Link>
      )),
    [t],
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-background/80 backdrop-blur">
      <div className="page-shell flex items-center justify-between gap-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-soft">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-lg font-extrabold leading-none">
              {siteConfig.nameMn}
            </p>
            <p className="text-xs text-ink/60">{siteConfig.taglineEn}</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links}
          {session?.user ? (
            <Link href="/account" className="text-sm font-semibold text-ink/80">
              {t("account")}
            </Link>
          ) : null}
          {(session?.user as { role?: string } | undefined)?.role === "ADMIN" ? (
            <Link href="/admin" className="text-sm font-semibold text-ink/80">
              {t("admin")}
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <Link
            href="/account"
            className="hidden rounded-full border border-primary/10 px-4 py-2 text-sm font-semibold text-ink lg:inline-flex"
          >
            {isAdminPath ? t("admin") : t("account")}
          </Link>
          <button
            type="button"
            aria-label="Open wishlist"
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-primary/10 bg-white text-ink shadow-sm lg:inline-flex"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 ? (
              <span className="absolute ml-5 mt-[-22px] rounded-full bg-secondary px-1.5 text-[10px] font-bold">
                {wishlistCount}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={openCart}
            aria-label="Open cart drawer"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-soft"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 rounded-full bg-secondary px-1.5 text-[10px] font-bold text-ink">
                {cartCount}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            aria-label="Open mobile menu"
            onClick={() => setMenuOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary/10 bg-white text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="border-t border-primary/10 bg-white/95 lg:hidden"
          >
            <div className="page-shell space-y-4 py-4">
              <div className="flex items-center justify-between">
                <p className="font-heading text-lg font-bold">{siteConfig.nameEn}</p>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid gap-3">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-2xl bg-primary/5 px-4 py-3 text-sm font-semibold"
                  >
                    {t(item.key)}
                  </Link>
                ))}
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-2xl bg-primary/5 px-4 py-3 text-sm font-semibold"
                >
                  {t("account")}
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const switchLocale = (nextLocale: string) => {
    setPending(true);
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000`;
    router.refresh();
    setTimeout(() => setPending(false), 250);
  };

  return (
    <div className="hidden items-center rounded-full border border-primary/10 bg-white p-1 shadow-sm sm:inline-flex">
      <button
        type="button"
        aria-label="Switch to Mongolian"
        disabled={pending}
        onClick={() => switchLocale("mn")}
        className={cn(
          "rounded-full px-3 py-2 text-xs font-bold uppercase",
          locale === "mn" ? "bg-primary text-white" : "text-ink/70",
        )}
      >
        Mn
      </button>
      <button
        type="button"
        aria-label="Switch to English"
        disabled={pending}
        onClick={() => switchLocale("en")}
        className={cn(
          "rounded-full px-3 py-2 text-xs font-bold uppercase",
          locale === "en" ? "bg-primary text-white" : "text-ink/70",
        )}
      >
        En
      </button>
      <Languages className="ml-1 h-4 w-4 text-primary" />
    </div>
  );
}

function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const close = useCartStore((state) => state.close);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-40 bg-black/25"
            aria-label="Close cart drawer overlay"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 240, damping: 28 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-primary/10 px-5 py-5">
              <h2 className="font-heading text-2xl font-extrabold">Cart</h2>
              <button
                type="button"
                onClick={close}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {items.length === 0 ? (
                <div className="rounded-[28px] bg-primary/5 p-6 text-sm text-ink/70">
                  Your cart is empty for now.
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.productId}-${item.sizeEU}`}
                    className="flex gap-3 rounded-[28px] border border-primary/10 p-4"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.nameEn}
                      className="h-20 w-20 rounded-2xl object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-heading text-sm font-bold">{item.nameMn}</p>
                      <p className="text-xs text-ink/60">
                        {item.brand} · EU {item.sizeEU}
                      </p>
                      <p className="mt-2 text-sm font-semibold">
                        {formatMNT(item.price)}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.sizeEU, item.quantity - 1)
                          }
                          className="h-8 w-8 rounded-full bg-primary/10"
                        >
                          -
                        </button>
                        <span className="text-sm font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.sizeEU, item.quantity + 1)
                          }
                          className="h-8 w-8 rounded-full bg-primary/10"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.sizeEU)}
                          className="ml-auto text-xs font-semibold text-primary"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-primary/10 px-5 py-5">
              <div className="mb-4 flex items-center justify-between text-sm font-semibold">
                <span>Subtotal</span>
                <span>{formatMNT(subtotal)}</span>
              </div>
              <div className="grid gap-3">
                <Link href="/cart" onClick={close}>
                  <Button className="w-full" variant="outline">
                    View Cart
                  </Button>
                </Link>
                <Link href="/checkout" onClick={close}>
                  <Button className="w-full">Checkout</Button>
                </Link>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="mt-20 border-t border-white/70 bg-white/70">
      <div className="page-shell grid gap-8 py-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-heading text-2xl font-extrabold">{siteConfig.nameMn}</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink/70">
            {t("tagline")}
          </p>
        </div>
        <div className="space-y-2 text-sm text-ink/70">
          <p className="font-semibold text-ink">Visit us</p>
          <p>{siteConfig.location}</p>
        </div>
        <div className="space-y-2 text-sm text-ink/70">
          <p className="font-semibold text-ink">Contact</p>
          <a className="flex items-center gap-2" href={`tel:${siteConfig.phone}`}>
            <PhoneCall className="h-4 w-4 text-primary" />
            {siteConfig.phone}
          </a>
          <a href={siteConfig.facebookUrl} target="_blank" rel="noreferrer">
            Facebook page
          </a>
        </div>
      </div>
    </footer>
  );
}
