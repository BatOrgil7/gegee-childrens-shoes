import { z } from "zod";

export const mongolianPhoneRegex = /^\+976\s?\d{4}\s?\d{4}$/;

export const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(64),
});

export const registerSchema = credentialsSchema.extend({
  name: z.string().min(2),
  phone: z.string().regex(mongolianPhoneRegex),
});

export const newsletterSchema = z.object({
  phone: z.string().regex(mongolianPhoneRegex),
});

export const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().regex(mongolianPhoneRegex),
  message: z.string().min(10).max(800),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().min(1).max(5),
  comment: z.string().min(8).max(400),
});

export const checkoutItemSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  nameMn: z.string(),
  nameEn: z.string(),
  brand: z.string(),
  price: z.number().int().positive(),
  image: z.string().url(),
  quantity: z.number().int().min(1).max(10),
  sizeEU: z.string(),
  sizeUS: z.string(),
});

export const checkoutSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(mongolianPhoneRegex),
  email: z.string().email(),
  deliveryType: z.enum(["PICKUP", "ULAANBAATAR_DELIVERY"]),
  district: z.string().optional().default(""),
  khoroo: z.string().optional().default(""),
  building: z.string().optional().default(""),
  apt: z.string().optional().default(""),
  paymentMethod: z.enum(["QPAY", "STRIPE", "COD"]),
  items: z.array(checkoutItemSchema).min(1),
});

export const productMutationSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2),
  nameMn: z.string().min(2),
  nameEn: z.string().min(2),
  brand: z.string().min(2),
  descriptionMn: z.string().min(12),
  descriptionEn: z.string().min(12),
  price: z.number().int().positive(),
  gender: z.enum(["BOY", "GIRL", "UNISEX"]),
  ageGroup: z.enum(["BABY", "TODDLER", "KIDS", "YOUTH"]),
  category: z.string().min(2),
  isFeatured: z.boolean(),
  images: z.array(z.string().url()).min(1).max(5),
  sizes: z
    .array(
      z.object({
        sizeEU: z.string().min(1),
        sizeUS: z.string().min(1),
        stock: z.number().int().min(0),
      }),
    )
    .min(1),
});

export const profileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(mongolianPhoneRegex),
  password: z.string().min(8).max(64).optional().or(z.literal("")),
});
