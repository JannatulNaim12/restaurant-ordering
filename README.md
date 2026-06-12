# Fire Table Kitchen

A full-stack restaurant online ordering website built with Next.js, PostgreSQL, Prisma, secure password hashing, signed HTTP-only auth cookies, and Tailwind CSS.

## Database Design

### Entities

- `users`: shared login identity, hashed password, role, email, name, phone.
- `customers`: customer-specific profile linked 1:1 to `users`.
- `admins`: admin-specific profile linked 1:1 to `users`.
- `addresses`: delivery addresses, optionally linked to a customer.
- `categories`: menu grouping and sort order.
- `menu_items`: sellable food/drink items.
- `menu_item_images`: one or more image URLs for each menu item.
- `ingredients`: reusable ingredient records.
- `menu_item_ingredients`: many-to-many join between menu items and ingredients.
- `orders`: order header, totals, customer contact snapshot, fulfillment type.
- `order_items`: order line items with item name and price snapshots.
- `order_status_history`: append-only order status audit trail.
- `payments`: simulated payment facts and status.
- `restaurant_settings`: restaurant-wide configuration.

### Relationships, Primary Keys, and Foreign Keys

All tables use a single `id` primary key. Important foreign keys:

- `customers.user_id -> users.id` and `admins.user_id -> users.id`, both unique.
- `addresses.customer_id -> customers.id`.
- `menu_items.category_id -> categories.id`.
- `menu_item_images.menu_item_id -> menu_items.id`.
- `menu_item_ingredients.menu_item_id -> menu_items.id`.
- `menu_item_ingredients.ingredient_id -> ingredients.id`.
- `orders.customer_id -> customers.id`.
- `orders.address_id -> addresses.id`.
- `orders.created_by_user_id -> users.id`.
- `order_items.order_id -> orders.id`.
- `order_items.menu_item_id -> menu_items.id`.
- `order_status_history.order_id -> orders.id`.
- `order_status_history.changed_by_user_id -> users.id`.
- `payments.order_id -> orders.id`, unique for one demo payment per order.

### 1NF, 2NF, and 3NF

- 1NF: every column stores atomic values. Repeating groups are separated into child tables such as `menu_item_images`, `menu_item_ingredients`, `order_items`, and `order_status_history`.
- 2NF: non-key columns depend on the whole key. Tables use surrogate primary keys, and the many-to-many table has a unique relationship constraint on `(menu_item_id, ingredient_id)`.
- 3NF: non-key columns do not depend on other non-key columns. Category data is not duplicated in menu items, ingredient names are not duplicated per menu item, payment facts are not stored on orders, and customer/admin role data lives in role-specific tables. Order item name and unit price are intentional order-time facts so receipts remain historically accurate after menu edits.

### ERD-Style Explanation

```text
User 1 --- 0..1 Customer
User 1 --- 0..1 Admin
Customer 1 --- * Address
Category 1 --- * MenuItem
MenuItem 1 --- * MenuItemImage
MenuItem * --- * Ingredient through MenuItemIngredient
Customer 1 --- * Order
Address 1 --- * Order
Order 1 --- * OrderItem
Order 1 --- * OrderStatusHistory
Order 1 --- 0..1 Payment
RestaurantSettings is a restaurant-level configuration table
```

Full ORM schema: `prisma/schema.prisma`

SQL migration: `prisma/migrations/0001_init/migration.sql`

## Project Structure

```text
src/app
  api/                  Next.js route handlers
  account/login/        customer auth page
  admin/                protected admin screens
  cart/                 cart page
  checkout/             checkout page
  menu/                 menu and item detail pages
  order-confirmation/   confirmation page
  track/                order tracking page
src/components          shared UI and client components
src/lib                 Prisma, auth, validation, serializers, types
prisma                  schema, migrations, seed data
docker-compose.yml      local PostgreSQL
```

## API Routes

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/settings`
- `GET /api/categories`
- `POST /api/categories` admin
- `PATCH /api/categories/:id` admin
- `DELETE /api/categories/:id` admin
- `GET /api/menu-items`
- `POST /api/menu-items` admin
- `GET /api/menu-items/:idOrSlug`
- `PATCH /api/menu-items/:id` admin
- `DELETE /api/menu-items/:id` admin
- `POST /api/orders`
- `GET /api/orders/:idOrOrderNumber`
- `PATCH /api/orders/:id` admin status update
- `GET /api/admin/orders` admin
- `GET /api/admin/summary` admin

## Local Setup

1. Install packages:

```bash
npm install
```

2. Create environment file:

```bash
copy .env.example .env
```

3. Start PostgreSQL with Docker:

```bash
docker compose up -d
```

4. Generate Prisma Client and run migrations:

```bash
npm run db:generate
npm run db:migrate -- --name init
```

5. Seed sample data:

```bash
npm run db:seed
```

6. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Sample Credentials

Admin:

- Email: `admin@firetable.test`
- Password: `Admin123!`

Customer:

- Email: `customer@firetable.test`
- Password: `Customer123!`

Seeded order tracking number:

- `FTK-1001`

## Testing Instructions

Customer flow:

1. Open `/menu`.
2. Search or filter by category.
3. Open an item, add it to cart, update quantity in `/cart`.
4. Submit `/checkout` with delivery or pickup.
5. Confirm the order and look it up from `/track`.

Admin flow:

1. Open `/admin/login`.
2. Login with the sample admin credentials.
3. Add/edit/delete categories and menu items.
4. Open `/admin/orders`.
5. Update an order through Pending, Confirmed, Preparing, Ready, Out for Delivery, Completed, or Cancelled.

Code checks:

```bash
npm run lint
npm run build
```
