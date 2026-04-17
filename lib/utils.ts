import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { defaultLocale, siteConfig, type AppLocale } from "@/lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function pickLocaleText(
  locale: string | undefined,
  mn: string,
  en: string,
) {
  return locale === "en" ? en : mn;
}

export function formatDate(date: Date | string, locale: AppLocale = defaultLocale) {
  return new Intl.DateTimeFormat(locale === "mn" ? "mn-MN" : "en-US", {
    dateStyle: "medium",
  }).format(new Date(date));
}

export function absoluteUrl(path = "") {
  return `${siteConfig.url}${path}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function clamp(number: number, min: number, max: number) {
  return Math.min(Math.max(number, min), max);
}
