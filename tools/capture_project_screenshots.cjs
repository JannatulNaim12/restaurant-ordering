const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const outDir = path.join(root, "Final_Project_Submission", "04_Screenshots");
fs.mkdirSync(outDir, { recursive: true });
const chromePath = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find((candidate) => fs.existsSync(candidate));

const categories = [
  { id: "cat-starters", name: "Starters", slug: "starters", description: "Bright opening plates and shareables.", sortOrder: 1, isActive: true, _count: { menuItems: 2 } },
  { id: "cat-mains", name: "Mains", slug: "mains", description: "Chef-led plates cooked to order.", sortOrder: 2, isActive: true, _count: { menuItems: 2 } },
  { id: "cat-pizza", name: "Pizza", slug: "pizza", description: "Stone-fired pies with house dough.", sortOrder: 3, isActive: true, _count: { menuItems: 2 } },
  { id: "cat-bowls", name: "Bowls", slug: "bowls", description: "Fresh bowls with grains and seasonal produce.", sortOrder: 4, isActive: true, _count: { menuItems: 1 } },
  { id: "cat-drinks", name: "Drinks", slug: "drinks", description: "House sodas, iced drinks, and zero-proof sips.", sortOrder: 5, isActive: true, _count: { menuItems: 1 } },
];

function category(slug) {
  return categories.find((item) => item.slug === slug);
}

const menuItems = [
  {
    id: "mi-bruschetta",
    categoryId: "cat-starters",
    category: category("starters"),
    name: "Charred Tomato Bruschetta",
    slug: "charred-tomato-bruschetta",
    description: "Grilled sourdough, slow-roasted cherry tomatoes, basil, whipped ricotta, and aged balsamic.",
    price: 9.5,
    calories: 420,
    prepMinutes: 10,
    isFeatured: true,
    isAvailable: true,
    images: [{ id: "img-bruschetta", imageUrl: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=1200&q=80", altText: "Charred Tomato Bruschetta", sortOrder: 1 }],
    ingredients: [{ id: "ing-sourdough", name: "Sourdough", allergen: true, quantityNote: null }, { id: "ing-tomato", name: "Tomato", allergen: false, quantityNote: null }],
  },
  {
    id: "mi-chicken",
    categoryId: "cat-mains",
    category: category("mains"),
    name: "Herb Roasted Chicken",
    slug: "herb-roasted-chicken",
    description: "Half chicken with rosemary jus, garlic potatoes, and seasonal greens.",
    price: 21,
    calories: 820,
    prepMinutes: 22,
    isFeatured: true,
    isAvailable: true,
    images: [{ id: "img-chicken", imageUrl: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1200&q=80", altText: "Herb Roasted Chicken", sortOrder: 1 }],
    ingredients: [{ id: "ing-chicken", name: "Chicken", allergen: false, quantityNote: null }, { id: "ing-rosemary", name: "Rosemary", allergen: false, quantityNote: null }],
  },
  {
    id: "mi-salmon",
    categoryId: "cat-mains",
    category: category("mains"),
    name: "Seared Salmon Plate",
    slug: "seared-salmon-plate",
    description: "Atlantic salmon, citrus herb butter, farro pilaf, and roasted asparagus.",
    price: 24.5,
    calories: 740,
    prepMinutes: 20,
    isFeatured: true,
    isAvailable: true,
    images: [{ id: "img-salmon", imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80", altText: "Seared Salmon Plate", sortOrder: 1 }],
    ingredients: [{ id: "ing-salmon", name: "Salmon", allergen: false, quantityNote: null }],
  },
  {
    id: "mi-margherita",
    categoryId: "cat-pizza",
    category: category("pizza"),
    name: "Margherita Stone Pizza",
    slug: "margherita-stone-pizza",
    description: "San Marzano tomato, fresh mozzarella, basil, olive oil, and sea salt.",
    price: 16,
    calories: 880,
    prepMinutes: 16,
    isFeatured: true,
    isAvailable: true,
    images: [{ id: "img-margherita", imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80", altText: "Margherita Stone Pizza", sortOrder: 1 }],
    ingredients: [{ id: "ing-dough", name: "Pizza Dough", allergen: true, quantityNote: null }, { id: "ing-mozzarella", name: "Mozzarella", allergen: true, quantityNote: null }],
  },
  {
    id: "mi-sausage",
    categoryId: "cat-pizza",
    category: category("pizza"),
    name: "Spicy Sausage Pizza",
    slug: "spicy-sausage-pizza",
    description: "House sausage, roasted peppers, mozzarella, tomato, and chili honey.",
    price: 18.5,
    calories: 990,
    prepMinutes: 18,
    isFeatured: false,
    isAvailable: true,
    images: [{ id: "img-sausage", imageUrl: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=1200&q=80", altText: "Spicy Sausage Pizza", sortOrder: 1 }],
    ingredients: [{ id: "ing-sausage", name: "Sausage", allergen: false, quantityNote: null }],
  },
  {
    id: "mi-bowl",
    categoryId: "cat-bowls",
    category: category("bowls"),
    name: "Harvest Grain Bowl",
    slug: "harvest-grain-bowl",
    description: "Quinoa, roasted sweet potato, kale, chickpeas, avocado, and tahini dressing.",
    price: 14.5,
    calories: 650,
    prepMinutes: 12,
    isFeatured: false,
    isAvailable: true,
    images: [{ id: "img-bowl", imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80", altText: "Harvest Grain Bowl", sortOrder: 1 }],
    ingredients: [{ id: "ing-quinoa", name: "Quinoa", allergen: false, quantityNote: null }],
  },
];

const settings = {
  restaurantName: "Fire Table Kitchen",
  addressLine: "118 Cedar Avenue, Philadelphia, PA",
  phone: "555-0199",
  email: "hello@firetable.test",
  heroImageUrl: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80",
  taxRate: 0.0825,
  deliveryFee: 4.99,
  minimumOrder: 12,
  isOrderingEnabled: true,
  openingHoursJson: { monThu: "11:00 AM - 9:00 PM", friSat: "11:00 AM - 10:30 PM", sun: "12:00 PM - 8:00 PM" },
};

const order = {
  id: "order-1001",
  orderNumber: "FTK-1001",
  orderType: "DELIVERY",
  status: "CONFIRMED",
  subtotal: 16,
  tax: 1.32,
  deliveryFee: 4.99,
  total: 22.31,
  customerName: "Maya Rivera",
  customerEmail: "customer@firetable.test",
  customerPhone: "555-0188",
  notes: "Seed order for dashboard testing.",
  address: { line1: "42 Market Street", line2: null, city: "Philadelphia", state: "PA", postalCode: "19106", deliveryNotes: "Ring the front bell." },
  items: [{ id: "oi-1001", menuItemId: "mi-margherita", itemName: "Margherita Stone Pizza", unitPrice: 16, quantity: 1, specialInstructions: null, lineTotal: 16 }],
  payment: { method: "DEMO_CARD", status: "PAID", amount: 22.31 },
  statusHistory: [
    { id: "hist-1", status: "PENDING", note: "Order created from seed data.", createdAt: "2026-06-11T16:20:00.000Z" },
    { id: "hist-2", status: "CONFIRMED", note: "Confirmed by kitchen.", createdAt: "2026-06-11T16:25:00.000Z" },
  ],
  createdAt: "2026-06-11T16:20:00.000Z",
};

const cart = [
  {
    menuItemId: "mi-margherita",
    name: "Margherita Stone Pizza",
    price: 16,
    imageUrl: menuItems[3].images[0].imageUrl,
    quantity: 2,
    specialInstructions: "Extra basil",
  },
];

async function installRoutes(page) {
  await page.route("**/api/settings", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ settings }) }));
  await page.route("**/api/categories", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ categories }) }));
  await page.route("**/api/menu-items**", (route) => {
    const url = new URL(route.request().url());
    let items = menuItems.slice();
    if (url.searchParams.get("featured") === "true") items = items.filter((item) => item.isFeatured);
    if (url.searchParams.get("available") === "true") items = items.filter((item) => item.isAvailable);
    const cat = url.searchParams.get("category");
    if (cat && cat !== "all") items = items.filter((item) => item.category.slug === cat);
    const search = url.searchParams.get("search");
    if (search) {
      const needle = search.toLowerCase();
      items = items.filter((item) => item.name.toLowerCase().includes(needle) || item.description.toLowerCase().includes(needle));
    }
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items }) });
  });
  await page.route("**/api/auth/me", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ user: { id: "admin-user", email: "admin@firetable.test", role: "ADMIN", name: "Fire Table Admin" } }) }));
  await page.route("**/api/admin/summary", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ summary: { orderCount: 1, revenue: 22.31, todayOrderCount: 1, todayRevenue: 22.31, pendingOrders: 1, menuItemCount: menuItems.length, recentOrders: [order] } }) }));
  await page.route("**/api/admin/orders", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ orders: [order] }) }));
  await page.route("**/api/orders/FTK-1001", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ order }) }));
  await page.route("**/api/orders/order-1001", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ order: { ...order, status: "PREPARING" } }) }));
}

async function capture(page, url, file, waitText, fullPage = false) {
  await page.goto(`http://127.0.0.1:3000${url}`, { waitUntil: "networkidle", timeout: 60000 });
  if (waitText) await page.getByText(waitText).first().waitFor({ timeout: 20000 });
  await page.screenshot({ path: path.join(outDir, file), fullPage });
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: chromePath,
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
  await installRoutes(page);

  await page.addInitScript((items) => {
    window.localStorage.setItem("restaurant-cart", JSON.stringify(items));
  }, cart);

  await capture(page, "/", "01_home_page.png", "Kitchen favorites");
  await capture(page, "/menu", "02_menu_page.png", "Margherita Stone Pizza");
  await capture(page, "/cart", "03_cart_page.png", "Your order");
  await capture(page, "/checkout", "04_checkout_page.png", "Finish order", true);

  await page.goto("http://127.0.0.1:3000/track", { waitUntil: "networkidle", timeout: 60000 });
  await page.getByPlaceholder("FTK-1001").fill("FTK-1001");
  await page.getByRole("button", { name: "Track" }).click();
  await page.getByText("Confirmed").first().waitFor({ timeout: 20000 });
  await page.screenshot({ path: path.join(outDir, "05_order_tracking_page.png"), fullPage: false });

  await capture(page, "/admin", "06_admin_dashboard.png", "Restaurant overview");
  await capture(page, "/admin/orders", "07_admin_orders_page.png", "Update status");
  await capture(page, "/admin/menu-items", "08_admin_menu_management.png", "Add item", true);

  await browser.close();
  console.log(`Screenshots saved to ${outDir}`);
})();
