"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LogOut, Mail, MapPin, UserRound } from "lucide-react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { Button, Card, Input, Skeleton, Textarea } from "@/components/ui/primitives";
import { formatMNT } from "@/lib/formatMNT";
import {
  contactSchema,
  credentialsSchema,
  newsletterSchema,
  profileSchema,
  registerSchema,
} from "@/lib/validators";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

type AccountOrder = {
  id: string;
  status: string;
  totalMnt: number;
  items: Array<{ id: string }>;
};

type AccountAddress = {
  id: string;
  label: string | null;
  district: string;
  khoroo: string;
  building: string;
  apt: string;
};

type AccountWishlistEntry = {
  product: {
    id: string;
    slug: string;
    images: string[];
    nameMn: string;
    nameEn: string;
    price: number;
    brand: string;
  };
};

type AccountResponse = {
  user: {
    name: string | null;
    phone: string | null;
  } | null;
  orders: AccountOrder[];
  wishlist: AccountWishlistEntry[];
  addresses: AccountAddress[];
};

export function NewsletterSignup() {
  const locale = useLocale();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof newsletterSchema>>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { phone: "+976 " },
  });

  return (
    <form
      className="grid gap-3 sm:grid-cols-[1fr_auto]"
      onSubmit={handleSubmit(async (values) => {
        await new Promise((resolve) => setTimeout(resolve, 350));
        toast.success(
          locale === "mn"
            ? `${values.phone} дугаарт мэдээ илгээнэ.`
            : `We will text updates to ${values.phone}.`,
        );
        reset({ phone: "+976 " });
      })}
    >
      <div>
        <Input placeholder="+976 9911 2233" {...register("phone")} />
        {errors.phone ? (
          <p className="mt-2 text-sm text-primary">{errors.phone.message as string}</p>
        ) : null}
      </div>
      <Button type="submit" loading={isSubmitting}>
        SMS Updates
      </Button>
    </form>
  );
}

export function ContactInquiryForm() {
  const locale = useLocale();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "+976 ",
      message: "",
    },
  });

  return (
    <Card className="p-6 sm:p-8">
      <form
        className="space-y-4"
        onSubmit={handleSubmit(async () => {
          await new Promise((resolve) => setTimeout(resolve, 400));
          toast.success(
            locale === "mn"
              ? "Мессежийг хүлээн авлаа. Баярлалаа!"
              : "Your message is on the way to the store. Thank you!",
          );
          reset({
            name: "",
            email: "",
            phone: "+976 ",
            message: "",
          });
        })}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Name">
            <Input {...register("name")} />
            {errors.name ? (
              <p className="mt-2 text-sm text-primary">{errors.name.message as string}</p>
            ) : null}
          </Field>
          <Field label="Phone">
            <Input {...register("phone")} />
            {errors.phone ? (
              <p className="mt-2 text-sm text-primary">{errors.phone.message as string}</p>
            ) : null}
          </Field>
        </div>
        <Field label="Email">
          <Input type="email" {...register("email")} />
          {errors.email ? (
            <p className="mt-2 text-sm text-primary">{errors.email.message as string}</p>
          ) : null}
        </Field>
        <Field label="Message">
          <Textarea {...register("message")} />
          {errors.message ? (
            <p className="mt-2 text-sm text-primary">{errors.message.message as string}</p>
          ) : null}
        </Field>
        <Button type="submit" loading={isSubmitting}>
          Send Message
        </Button>
      </form>
    </Card>
  );
}

export function CartPageClient() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = items.length > 0 ? 8000 : 0;

  return (
    <div className="page-shell py-10">
      <div className="mb-8">
        <p className="subtle-kicker">Cart</p>
        <h1 className="section-heading mt-2">{t("title")}</h1>
      </div>
      {items.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-lg font-semibold text-ink/70">{t("empty")}</p>
          <div className="mt-6">
            <Link href="/shop">
              <Button>Shop now</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={`${item.productId}-${item.sizeEU}`} className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.nameEn}
                    className="h-28 w-28 rounded-[24px] object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-heading text-2xl font-extrabold">
                      {locale === "mn" ? item.nameMn : item.nameEn}
                    </p>
                    <p className="text-sm text-ink/60">
                      {item.brand} · EU {item.sizeEU}
                    </p>
                    <p className="mt-2 font-semibold">{formatMNT(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="h-10 w-10 rounded-full bg-primary/10"
                      onClick={() =>
                        updateQuantity(item.productId, item.sizeEU, item.quantity - 1)
                      }
                    >
                      -
                    </button>
                    <span className="font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      className="h-10 w-10 rounded-full bg-primary/10"
                      onClick={() =>
                        updateQuantity(item.productId, item.sizeEU, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => removeItem(item.productId, item.sizeEU)}
                  >
                    Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <Card className="h-fit p-6">
            <h2 className="font-heading text-2xl font-extrabold">Summary</h2>
            <div className="mt-6 space-y-3 text-sm">
              <SummaryLine label="Subtotal" value={formatMNT(subtotal)} />
              <SummaryLine label="Estimated shipping" value={formatMNT(shipping)} />
              <SummaryLine label="Total" value={formatMNT(subtotal + shipping)} strong />
            </div>
            <div className="mt-6 grid gap-3">
              <Link href="/checkout">
                <Button className="w-full">Proceed to Checkout</Button>
              </Link>
              <Link href="/shop">
                <Button variant="outline" className="w-full">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export function AccountPanel() {
  const locale = useLocale();
  const t = useTranslations("account");
  const { data: session, status, update } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const localWishlist = useWishlistStore((state) => state.items);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);
  const [tab, setTab] = useState<"dashboard" | "wishlist" | "settings">("dashboard");
  const [accountData, setAccountData] = useState<AccountResponse | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const loginForm = useForm<z.infer<typeof credentialsSchema>>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: "", password: "" },
  });
  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "+976 ",
      password: "",
    },
  });
  const settingsForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "+976 ",
      password: "",
    },
  });

  useEffect(() => {
    if (!session?.user) {
      return;
    }

    setLoadingData(true);
    fetch("/api/account")
      .then((response) => response.json())
      .then((data: AccountResponse) => {
        setAccountData(data);
        settingsForm.reset({
          name: data.user?.name ?? "",
          phone: data.user?.phone ?? "+976 ",
          password: "",
        });
      })
      .finally(() => setLoadingData(false));
  }, [session?.user, settingsForm]);

  const wishlistItems = useMemo(() => {
    const remoteItems =
      accountData?.wishlist?.map((entry) => ({
        productId: entry.product.id,
        slug: entry.product.slug,
        image: entry.product.images[0],
        nameMn: entry.product.nameMn,
        nameEn: entry.product.nameEn,
        price: entry.product.price,
        brand: entry.product.brand,
      })) ?? [];

    const all = [...localWishlist, ...remoteItems];
    return all.filter(
      (item, index) =>
        all.findIndex((entry) => entry.productId === item.productId) === index,
    );
  }, [accountData?.wishlist, localWishlist]);

  if (status === "loading") {
    return (
      <div className="page-shell py-10">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="page-shell py-10">
        <div className="mb-8">
          <p className="subtle-kicker">{t("welcome")}</p>
          <h1 className="section-heading mt-2">Account</h1>
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <UserRound className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-2xl font-extrabold">{t("signIn")}</h2>
            </div>
            <form
              className="space-y-4"
              onSubmit={loginForm.handleSubmit(async (values) => {
                const result = await signIn("credentials", {
                  ...values,
                  redirect: false,
                });
                if (result?.error) {
                  toast.error(
                    locale === "mn"
                      ? "Нэвтрэх мэдээлэл буруу байна."
                      : "Your sign-in details were incorrect.",
                  );
                  return;
                }
                toast.success(locale === "mn" ? "Амжилттай нэвтэрлээ." : "Signed in.");
              })}
            >
              <Field label="Email">
                <Input type="email" {...loginForm.register("email")} />
              </Field>
              <Field label="Password">
                <Input type="password" {...loginForm.register("password")} />
              </Field>
              <Button type="submit" loading={loginForm.formState.isSubmitting}>
                {t("signIn")}
              </Button>
              <Button type="button" variant="outline" onClick={() => signIn("google")}>
                Continue with Google
              </Button>
            </form>
          </Card>

          <Card className="p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <Mail className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-2xl font-extrabold">{t("register")}</h2>
            </div>
            <form
              className="space-y-4"
              onSubmit={registerForm.handleSubmit(async (values) => {
                const response = await fetch("/api/auth/register", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(values),
                });

                const data = await response.json();

                if (!response.ok) {
                  toast.error(data.error ?? "Could not create account");
                  return;
                }

                await signIn("credentials", {
                  email: values.email,
                  password: values.password,
                  redirect: false,
                });
                toast.success(locale === "mn" ? "Бүртгэл үүслээ." : "Account created.");
              })}
            >
              <Field label="Name">
                <Input {...registerForm.register("name")} />
              </Field>
              <Field label="Phone">
                <Input {...registerForm.register("phone")} />
              </Field>
              <Field label="Email">
                <Input type="email" {...registerForm.register("email")} />
              </Field>
              <Field label="Password">
                <Input type="password" {...registerForm.register("password")} />
              </Field>
              <Button type="submit" loading={registerForm.formState.isSubmitting}>
                {t("register")}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="subtle-kicker">{t("welcome")}</p>
          <h1 className="section-heading mt-2">{session.user.name ?? session.user.email}</h1>
        </div>
        <Button variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        {([
          ["dashboard", t("orders")],
          ["wishlist", "Wishlist"],
          ["settings", t("settings")],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-full px-5 py-3 text-sm font-semibold ${
              tab === value ? "bg-primary text-white" : "bg-primary/8 text-ink/70"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loadingData ? (
        <Skeleton className="h-64 w-full" />
      ) : tab === "dashboard" ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card className="p-6">
            <h2 className="font-heading text-2xl font-extrabold">{t("recentOrders")}</h2>
            <div className="mt-6 space-y-4">
              {(accountData?.orders ?? []).map((order) => (
                <div key={order.id} className="rounded-[24px] border border-primary/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold">{order.id.slice(-8).toUpperCase()}</p>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase text-primary">
                      {order.status}
                    </span>
                  </div>
                  <div className="mt-3 text-sm text-ink/60">
                    {order.items.length} items · {formatMNT(order.totalMnt)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="font-heading text-2xl font-extrabold">{t("savedAddresses")}</h2>
            <div className="mt-6 space-y-4">
              {(accountData?.addresses ?? []).map((address) => (
                <div key={address.id} className="rounded-[24px] bg-primary/5 p-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-primary" />
                    <p className="font-semibold">{address.label ?? "Address"}</p>
                  </div>
                  <p className="mt-2 text-sm text-ink/70">
                    {address.district}, {address.khoroo}, {address.building} / {address.apt}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : tab === "wishlist" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {wishlistItems.map((item) => (
            <Card key={item.productId} className="p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.nameEn}
                className="aspect-square w-full rounded-[24px] object-cover"
              />
              <p className="mt-4 font-heading text-xl font-extrabold">
                {locale === "mn" ? item.nameMn : item.nameEn}
              </p>
              <p className="text-sm text-ink/60">{item.brand}</p>
              <p className="mt-2 font-semibold">{formatMNT(item.price)}</p>
              <div className="mt-4 grid gap-3">
                <Button
                  onClick={() => {
                    addItem({
                      productId: item.productId,
                      slug: item.slug,
                      nameMn: item.nameMn,
                      nameEn: item.nameEn,
                      brand: item.brand,
                      price: item.price,
                      image: item.image,
                      quantity: 1,
                      sizeEU: "28",
                      sizeUS: "10.5C",
                    });
                    removeWishlistItem(item.productId);
                    toast.success(locale === "mn" ? "Сагсанд шилжүүллээ." : "Moved to cart.");
                  }}
                >
                  Move to Cart
                </Button>
                <Link href={`/shop/${item.slug}`}>
                  <Button variant="outline" className="w-full">
                    View Product
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="max-w-2xl p-6">
          <form
            className="space-y-4"
            onSubmit={settingsForm.handleSubmit(async (values) => {
              const response = await fetch("/api/account", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
              });
              const data = await response.json();
              if (!response.ok) {
                toast.error(data.error ?? "Could not update profile");
                return;
              }
              toast.success(locale === "mn" ? "Профайл шинэчлэгдлээ." : "Profile updated.");
              await update();
            })}
          >
            <Field label="Name">
              <Input {...settingsForm.register("name")} />
            </Field>
            <Field label="Phone">
              <Input {...settingsForm.register("phone")} />
            </Field>
            <Field label="New password">
              <Input type="password" {...settingsForm.register("password")} />
            </Field>
            <Button type="submit" loading={settingsForm.formState.isSubmitting}>
              Save settings
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

function SummaryLine({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between ${
        strong ? "font-bold" : "font-semibold text-ink/70"
      }`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
