"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, CreditCard, MapPin, PhoneCall } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { Button, Card, Input, Textarea } from "@/components/ui/primitives";
import { deliveryOptions, paymentOptions } from "@/lib/constants";
import { formatMNT, formatUsdFromMnt } from "@/lib/formatMNT";
import { checkoutSchema } from "@/lib/validators";
import { useCartStore } from "@/store/cartStore";

export function CheckoutClient() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("checkout");
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clear);
  const [step, setStep] = useState(1);
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      phone: "+976 ",
      email: "",
      deliveryType: "PICKUP",
      district: "",
      khoroo: "",
      building: "",
      apt: "",
      paymentMethod: "QPAY",
      items,
    },
  });

  const deliveryType = watch("deliveryType");
  const paymentMethod = watch("paymentMethod");
  const shipping = deliveryOptions.find((option) => option.value === deliveryType)?.feeMnt ?? 0;
  const total = subtotal + shipping;

  const onSubmit = handleSubmit(async (values) => {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...values, items }),
    });

    const data = await response.json();

    if (!response.ok) {
      toast.error(data.error ?? "Checkout failed");
      return;
    }

    if (data.url) {
      window.location.href = data.url;
      return;
    }

    clearCart();
    router.push(data.redirectUrl ?? `/checkout/success?orderId=${data.orderId}`);
  });

  if (items.length === 0) {
    return (
      <div className="page-shell py-16">
        <Card className="mx-auto max-w-2xl p-10 text-center">
          <h1 className="font-heading text-3xl font-extrabold">{t("title")}</h1>
          <p className="mt-4 text-sm text-ink/70">
            {locale === "mn"
              ? "Эхлээд сагсандаа гутал нэмнэ үү."
              : "Add a few shoes to your cart before checking out."}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page-shell py-10">
      <div className="mb-10">
        <p className="subtle-kicker">{t("title")}</p>
        <h1 className="section-heading mt-2">{t("title")}</h1>
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-6 sm:p-8">
          <StepIndicator step={step} setStep={setStep} />
          <form className="mt-8 space-y-8" onSubmit={onSubmit}>
            <section id="step-1" className="space-y-4">
              <div className="flex items-center gap-3">
                <PhoneCall className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-2xl font-bold">{t("contact")}</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Input placeholder="Name" {...register("name")} />
                  {errors.name ? <p className="mt-2 text-sm text-primary">{errors.name.message as string}</p> : null}
                </div>
                <div>
                  <Input placeholder="+976 9911 2233" {...register("phone")} />
                  {errors.phone ? <p className="mt-2 text-sm text-primary">{errors.phone.message as string}</p> : null}
                </div>
              </div>
              <div>
                <Input type="email" placeholder="Email" {...register("email")} />
                {errors.email ? <p className="mt-2 text-sm text-primary">{errors.email.message as string}</p> : null}
              </div>
            </section>

            <section id="step-2" className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-2xl font-bold">{t("delivery")}</h2>
              </div>
              <div className="grid gap-3">
                {deliveryOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-center justify-between rounded-[24px] border border-primary/10 px-5 py-4"
                  >
                    <div>
                      <p className="font-semibold">
                        {locale === "mn" ? option.labelMn : option.labelEn}
                      </p>
                      <p className="text-sm text-ink/60">
                        {option.feeMnt === 0 ? "Free" : formatMNT(option.feeMnt)}
                      </p>
                    </div>
                    <input
                      type="radio"
                      value={option.value}
                      {...register("deliveryType")}
                    />
                  </label>
                ))}
              </div>
              {deliveryType === "ULAANBAATAR_DELIVERY" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <Input placeholder="Дүүрэг / District" {...register("district")} />
                  <Input placeholder="Хороо / Khoroo" {...register("khoroo")} />
                  <Input placeholder="Building" {...register("building")} />
                  <Input placeholder="Apartment" {...register("apt")} />
                </div>
              ) : null}
            </section>

            <section id="step-3" className="space-y-4">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-2xl font-bold">{t("payment")}</h2>
              </div>
              <div className="grid gap-3">
                {paymentOptions.map((option) => (
                  <label
                    key={option.value}
                    className="rounded-[24px] border border-primary/10 px-5 py-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">
                        {locale === "mn" ? option.labelMn : option.labelEn}
                      </p>
                      <input type="radio" value={option.value} {...register("paymentMethod")} />
                    </div>
                  </label>
                ))}
              </div>
              {paymentMethod === "QPAY" ? <QPayCard /> : null}
              {paymentMethod === "STRIPE" ? (
                <div className="rounded-[24px] bg-primary/5 p-5 text-sm text-ink/70">
                  Stripe Checkout opens a secure hosted payment page for card payments.
                </div>
              ) : null}
              {paymentMethod === "COD" ? (
                <Textarea
                  placeholder={
                    locale === "mn"
                      ? "Хүргэлтэд өгөх нэмэлт заавар байвал бичнэ үү."
                      : "Optional delivery notes for our team."
                  }
                />
              ) : null}
            </section>

            <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
              {t("placeOrder")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </Card>

        <Card className="h-fit p-6">
          <h2 className="font-heading text-2xl font-extrabold">{t("summary")}</h2>
          <div className="mt-6 space-y-4">
            {items.map((item) => (
              <div key={`${item.productId}-${item.sizeEU}`} className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.nameEn}
                  className="h-16 w-16 rounded-2xl object-cover"
                />
                <div className="flex-1">
                  <p className="font-semibold">{locale === "mn" ? item.nameMn : item.nameEn}</p>
                  <p className="text-xs text-ink/60">
                    EU {item.sizeEU} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  {formatMNT(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 border-t border-primary/10 pt-5 text-sm">
            <SummaryRow label="Subtotal" value={formatMNT(subtotal)} />
            <SummaryRow label="Shipping" value={shipping === 0 ? "Free" : formatMNT(shipping)} />
            <SummaryRow label="Approx. USD" value={formatUsdFromMnt(total)} />
            <SummaryRow
              label="Total"
              value={formatMNT(total)}
              strong
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

function StepIndicator({
  step,
  setStep,
}: {
  step: number;
  setStep: (step: number) => void;
}) {
  const t = useTranslations("checkout");
  const steps = [t("contact"), t("delivery"), t("payment")];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {steps.map((label, index) => (
        <button
          key={label}
          type="button"
          onClick={() => setStep(index + 1)}
          className={`rounded-[24px] px-4 py-4 text-left ${
            step === index + 1 ? "bg-primary text-white" : "bg-primary/8 text-ink/70"
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em]">
            {index + 1}
          </p>
          <p className="mt-1 font-semibold">{label}</p>
        </button>
      ))}
    </div>
  );
}

function QPayCard() {
  return (
    <div className="rounded-[28px] border border-primary/10 bg-primary/5 p-5">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-accent" />
        <p className="font-semibold">QPay placeholder QR</p>
      </div>
      <div className="mt-4 flex items-center gap-5">
        <div className="grid h-28 w-28 place-items-center rounded-[24px] bg-white text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-soft">
          Scan QR
        </div>
        <p className="max-w-sm text-sm leading-6 text-ink/70">
          Use your preferred Mongolian banking app to scan the QPay code. The current build keeps this as a placeholder so you can swap in the real provider later.
        </p>
      </div>
    </div>
  );
}

function SummaryRow({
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
        strong ? "text-base font-bold" : "font-semibold text-ink/70"
      }`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
