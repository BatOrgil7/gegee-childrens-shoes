export const locales = ["mn", "en"] as const;
export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "mn";

export const siteConfig = {
  nameMn: "Гэгээ хүүхдийн гутал",
  nameEn: "Gegee Children's Shoes",
  taglineMn: "Хүүхэд бүрийн алхамыг гэрэлтүүлнэ",
  taglineEn: "Brightening Every Child's Step",
  descriptionMn:
    "UB MART их дэлгүүрийн 1-р давхарт байрлах хүүхэд, нярайн гутлын дэлгүүр.",
  descriptionEn:
    "A playful kids and baby shoe boutique inside UB MART department store in Ulaanbaatar, Mongolia.",
  location: "UB MART их дэлгүүрийн 1-р давхарт, Ulaanbaatar, Mongolia",
  phone: "+976 9027 8585",
  facebookUrl:
    process.env.NEXT_PUBLIC_FACEBOOK_URL ??
    "https://facebook.com/profile.php?id=61577816760309",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export const brandLabels = [
  "Nike Kids",
  "Adidas Kids",
  "New Balance Kids",
  "Skechers Kids",
  "Puma Kids",
  "Converse Kids",
] as const;

export const ageGroups = [
  {
    value: "BABY",
    emoji: "🍼",
    labelMn: "Нярай",
    labelEn: "Baby",
    range: "0-2",
    priceRange: [35000, 65000] as const,
  },
  {
    value: "TODDLER",
    emoji: "👟",
    labelMn: "Балчир",
    labelEn: "Toddler",
    range: "2-4",
    priceRange: [55000, 90000] as const,
  },
  {
    value: "KIDS",
    emoji: "🧒",
    labelMn: "Хүүхэд",
    labelEn: "Kids",
    range: "4-10",
    priceRange: [75000, 130000] as const,
  },
  {
    value: "YOUTH",
    emoji: "🧑",
    labelMn: "Өсвөр",
    labelEn: "Youth",
    range: "10-15",
    priceRange: [100000, 180000] as const,
  },
] as const;

export const genders = [
  { value: "BOY", labelMn: "Хөвгүүн", labelEn: "Boy" },
  { value: "GIRL", labelMn: "Охин", labelEn: "Girl" },
  { value: "UNISEX", labelMn: "Юнисекс", labelEn: "Unisex" },
] as const;

export const shoeColors = [
  { label: "Orange", value: "#FF6B35" },
  { label: "Yellow", value: "#FFD93D" },
  { label: "Green", value: "#6BCB77" },
  { label: "Blue", value: "#74C0FC" },
  { label: "Pink", value: "#FF8FAB" },
  { label: "Neutral", value: "#C9ADA7" },
] as const;

export const deliveryOptions = [
  {
    value: "PICKUP",
    labelMn: "UB MART-с авах",
    labelEn: "Pick up in store",
    feeMnt: 0,
  },
  {
    value: "ULAANBAATAR_DELIVERY",
    labelMn: "Улаанбаатар хүргэлт",
    labelEn: "Ulaanbaatar delivery",
    feeMnt: 8000,
  },
] as const;

export const paymentOptions = [
  { value: "QPAY", labelMn: "QPay QR", labelEn: "QPay QR" },
  { value: "STRIPE", labelMn: "Stripe карт", labelEn: "Stripe card" },
  { value: "COD", labelMn: "Хүргэлтээр бэлнээр", labelEn: "Cash on delivery" },
] as const;

export const orderStatusOptions = [
  { value: "PENDING", labelMn: "Хүлээгдэж буй", labelEn: "Pending" },
  { value: "PACKED", labelMn: "Багцлагдсан", labelEn: "Packed" },
  { value: "DELIVERED", labelMn: "Хүргэгдсэн", labelEn: "Delivered" },
  { value: "CANCELLED", labelMn: "Цуцлагдсан", labelEn: "Cancelled" },
] as const;

export const sizeGuide = {
  BABY: [
    { eu: "17", us: "2C", mn: "10.5 см" },
    { eu: "18", us: "3C", mn: "11.2 см" },
    { eu: "19", us: "4C", mn: "12.0 см" },
    { eu: "20", us: "5C", mn: "12.7 см" },
  ],
  TODDLER: [
    { eu: "21", us: "5.5C", mn: "13.2 см" },
    { eu: "22", us: "6.5C", mn: "13.8 см" },
    { eu: "23", us: "7C", mn: "14.5 см" },
    { eu: "24", us: "8C", mn: "15.1 см" },
    { eu: "25", us: "8.5C", mn: "15.8 см" },
  ],
  KIDS: [
    { eu: "27", us: "9.5C", mn: "16.4 см" },
    { eu: "28", us: "10.5C", mn: "17.0 см" },
    { eu: "29", us: "11C", mn: "17.7 см" },
    { eu: "30", us: "12C", mn: "18.3 см" },
    { eu: "31", us: "12.5C", mn: "19.0 см" },
    { eu: "32", us: "13.5C", mn: "19.6 см" },
  ],
  YOUTH: [
    { eu: "33", us: "1Y", mn: "20.2 см" },
    { eu: "34", us: "2Y", mn: "20.8 см" },
    { eu: "35", us: "3Y", mn: "21.5 см" },
    { eu: "36", us: "4Y", mn: "22.2 см" },
    { eu: "37", us: "5Y", mn: "22.8 см" },
    { eu: "38", us: "6Y", mn: "23.5 см" },
  ],
} as const;

export const categories = [
  "Sneakers",
  "Sandals",
  "School Shoes",
  "Boots",
  "Slippers",
] as const;

export const adminRevenueColor = "#FF6B35";
