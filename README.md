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

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Update `.env` with your PostgreSQL, Auth, Stripe, and Cloudinary keys.

4. Generate Prisma client and push the schema:

   ```bash
   npm run db:generate
   npm run db:push
   ```

5. Seed the sample catalog:

   ```bash
   npm run db:seed
   ```

6. Start the dev server:

   ```bash
   npm run dev
   ```

## Default Seed Credentials

- Admin email: `admin@gegee.mn`
- Admin password: `Admin1234!`

## Useful Scripts

- `npm run dev` — start local development
- `npm run build` — production build
- `npm run lint` — run ESLint
- `npm run format` — run Prettier
- `npm run db:migrate` — create and apply Prisma migrations
- `npm run db:seed` — seed demo store data

## Deployment Notes

### Vercel

1. Create a PostgreSQL database and set `DATABASE_URL`.
2. Add all values from `.env.example` in the Vercel project settings.
3. Set `NEXT_PUBLIC_APP_URL` to your production domain.
4. Run `npm run db:push` or `npm run db:migrate` against production before first launch.
5. Deploy normally with `npm run build`.

### Stripe

- This build uses Stripe Checkout Sessions, which keeps the card payment flow secure and minimizes custom PCI-sensitive UI.
- Prices are displayed in MNT in the storefront and converted to USD equivalents for Stripe Checkout line items.

### Cloudinary

- Admin uploads use the `/api/upload` route.
- If Cloudinary keys are missing, the upload route will reject uploads until the environment is configured.

## Project Structure

```text
app/
  (store)/
  (admin)/
  api/
components/
  admin/
  checkout/
  layout/
  product/
  ui/
lib/
messages/
prisma/
public/icons/
store/
```
