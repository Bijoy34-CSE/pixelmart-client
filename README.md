# PixelMart (Client)

A marketplace for digital products. Independent creators sell UI kits, templates, source code, fonts, icons and e-books; buyers pay with Stripe and download their files the moment checkout finishes.

**Live site:** https://pixelmart-bijoy.vercel.app
**API (server repo):** https://github.com/Bijoy34-CSE/pixelmart-server

> Student project. Payments run in Stripe test mode, so no real money is charged.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Buyer | buyer@pixelmart.dev | Buyer@123 |
| Seller | seller@pixelmart.dev | Seller@123 |

Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Features

**Buyers**
- Search by product name, creator, software or asset type, with server-side filters (category, price range, rating, file type), sorting and pagination
- Product pages with gallery, verified reviews and an order summary (subtotal, discount, final price)
- Cart and Stripe checkout; payment is verified on the server before an order is marked paid
- Library with short-lived signed download links and an "Updated" badge when a seller ships a new version
- Wishlist, side-by-side comparison of up to three products, and seller coupon codes at checkout
- Notification bell for updates to products they own
- AI shopping assistant: describe what you need and Gemini picks matching products from the live catalog, with a keyword fallback

**Sellers**
- Apply to sell; an admin approves or rejects with a reason
- Add products with images (ImgBB) and a private file upload (Supabase), edit with update notes, archive or delete
- Overview with monthly sales and earnings charts, sales table with the 10% commission, earnings history and reviews
- Create discount codes and request a verified seller badge

**Admins**
- Overview with revenue, orders, registrations and category charts
- Manage users (view details with order and product stats, role change, block and unblock), seller applications, seller verification, product moderation, orders, payments and review moderation

**Everywhere**
- Email/password and Google sign-in with Better Auth; every account starts as a buyer
- Role-based dashboards; protected routes survive a page reload
- Responsive layout, loading states, custom 404 and error pages, Framer Motion animations

## Tech stack and npm packages

| Package | Used for |
| --- | --- |
| `next`, `react`, `typescript` | App Router framework |
| `tailwindcss`, `@tailwindcss/turbopack` | Styling |
| `shadcn/ui` (Radix UI) | Accessible UI primitives |
| `better-auth`, `mongodb` | Authentication, sessions and JWT issuing |
| `@tanstack/react-query` | Server state, caching and optimistic updates |
| `zustand` | Cart and comparison list in local storage |
| `react-hook-form`, `zod`, `@hookform/resolvers` | Forms and validation |
| `motion` | Animations |
| `recharts` | Dashboard charts |
| `sonner` | Toasts |
| `lucide-react`, `react-icons` | Icons |

## Environment variables

Create `.env.local` (see `.env.example`):

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
DB_NAME=pixelmart
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
IMGBB_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

## Run locally

```bash
npm install
npm run dev
```

The API server must be running too; see the server repo.