# Gegee Children's Shoes

Full-stack e-commerce site for `Гэгээ хүүхдийн гутал`, a kids and baby shoe store inside UB MART department store in Ulaanbaatar, Mongolia.

## Stack

- Next.js 14 App Router + TypeScript + Tailwind CSS
- Prisma ORM + PostgreSQL
- Auth.js / NextAuth with email-password credentials and Google OAuth
- Stripe Checkout for international card payments
- QPay placeholder for local Mongolian payments
- Cloudinary image uploads for admin product management
- Zustand cart and wishlist state
- Framer Motion animations
- react-hot-toast notifications
- next-intl for Mongolian and English UI strings

## Features

- Home, shop, product detail, cart, checkout, account, about, contact, size guide, FAQ, and playful 404
- Admin dashboard with product CRUD, order updates, customer snapshot, and sales chart
- Prisma seed with:
  - 1 admin user
  - 24 products across baby, toddler, kids, and youth ranges
  - 2-3 reviews per product
  - 5 sample orders
- Responsive mobile-first design with bright, rounded visuals tailored to Mongolian parents
