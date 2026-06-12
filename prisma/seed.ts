import { Prisma, PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const menu = [
  {
    categorySlug: "starters",
    name: "Charred Tomato Bruschetta",
    slug: "charred-tomato-bruschetta",
    description:
      "Grilled sourdough, slow-roasted cherry tomatoes, basil, whipped ricotta, and aged balsamic.",
    price: "9.50",
    calories: 420,
    prepMinutes: 10,
    isFeatured: true,
    image:
      "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Sourdough", "Tomato", "Basil", "Ricotta"],
  },
  {
    categorySlug: "starters",
    name: "Crispy Calamari",
    slug: "crispy-calamari",
    description:
      "Lightly fried calamari with lemon, parsley, and smoky chile aioli.",
    price: "13.00",
    calories: 590,
    prepMinutes: 12,
    isFeatured: false,
    image:
      "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Calamari", "Lemon", "Parsley", "Chile Aioli"],
  },
  {
    categorySlug: "mains",
    name: "Herb Roasted Chicken",
    slug: "herb-roasted-chicken",
    description:
      "Half chicken with rosemary jus, garlic potatoes, and seasonal greens.",
    price: "21.00",
    calories: 820,
    prepMinutes: 22,
    isFeatured: true,
    image:
      "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Chicken", "Rosemary", "Garlic Potato", "Seasonal Greens"],
  },
  {
    categorySlug: "mains",
    name: "Seared Salmon Plate",
    slug: "seared-salmon-plate",
    description:
      "Atlantic salmon, citrus herb butter, farro pilaf, and roasted asparagus.",
    price: "24.50",
    calories: 740,
    prepMinutes: 20,
    isFeatured: true,
    image:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Salmon", "Citrus Butter", "Farro", "Asparagus"],
  },
  {
    categorySlug: "pizza",
    name: "Margherita Stone Pizza",
    slug: "margherita-stone-pizza",
    description:
      "San Marzano tomato, fresh mozzarella, basil, olive oil, and sea salt.",
    price: "16.00",
    calories: 880,
    prepMinutes: 16,
    isFeatured: true,
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Pizza Dough", "Mozzarella", "Tomato", "Basil"],
  },
  {
    categorySlug: "pizza",
    name: "Spicy Sausage Pizza",
    slug: "spicy-sausage-pizza",
    description:
      "House sausage, roasted peppers, mozzarella, tomato, and chili honey.",
    price: "18.50",
    calories: 990,
    prepMinutes: 18,
    isFeatured: false,
    image:
      "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Pizza Dough", "Sausage", "Roasted Pepper", "Chili Honey"],
  },
  {
    categorySlug: "bowls",
    name: "Harvest Grain Bowl",
    slug: "harvest-grain-bowl",
    description:
      "Quinoa, roasted sweet potato, kale, chickpeas, avocado, and tahini dressing.",
    price: "14.50",
    calories: 650,
    prepMinutes: 12,
    isFeatured: false,
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Quinoa", "Sweet Potato", "Kale", "Tahini"],
  },
  {
    categorySlug: "drinks",
    name: "Sparkling Blood Orange",
    slug: "sparkling-blood-orange",
    description:
      "Blood orange, rosemary syrup, citrus, and sparkling mineral water.",
    price: "5.50",
    calories: 110,
    prepMinutes: 4,
    isFeatured: false,
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Blood Orange", "Rosemary", "Sparkling Water"],
  },
];

async function main() {
  const adminPasswordHash = await hash("Admin123!", 12);
  const customerPasswordHash = await hash("Customer123!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@firetable.test" },
    update: {
      passwordHash: adminPasswordHash,
      name: "Fire Table Admin",
      phone: "555-0100",
      role: "ADMIN",
    },
    create: {
      email: "admin@firetable.test",
      passwordHash: adminPasswordHash,
      name: "Fire Table Admin",
      phone: "555-0100",
      role: "ADMIN",
    },
  });

  await prisma.admin.upsert({
    where: { userId: adminUser.id },
    update: { displayName: "Fire Table Admin", permissions: "FULL" },
    create: {
      userId: adminUser.id,
      displayName: "Fire Table Admin",
      permissions: "FULL",
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: "customer@firetable.test" },
    update: {
      passwordHash: customerPasswordHash,
      name: "Maya Rivera",
      phone: "555-0188",
      role: "CUSTOMER",
    },
    create: {
      email: "customer@firetable.test",
      passwordHash: customerPasswordHash,
      name: "Maya Rivera",
      phone: "555-0188",
      role: "CUSTOMER",
    },
  });

  const customer = await prisma.customer.upsert({
    where: { userId: customerUser.id },
    update: {
      firstName: "Maya",
      lastName: "Rivera",
      phone: "555-0188",
    },
    create: {
      userId: customerUser.id,
      firstName: "Maya",
      lastName: "Rivera",
      phone: "555-0188",
    },
  });

  const address = await prisma.address.upsert({
    where: { id: "seed-address-home" },
    update: {
      customerId: customer.id,
      label: "Home",
      line1: "42 Market Street",
      city: "Philadelphia",
      state: "PA",
      postalCode: "19106",
      deliveryNotes: "Ring the front bell.",
    },
    create: {
      id: "seed-address-home",
      customerId: customer.id,
      label: "Home",
      line1: "42 Market Street",
      city: "Philadelphia",
      state: "PA",
      postalCode: "19106",
      deliveryNotes: "Ring the front bell.",
    },
  });

  const settings = await prisma.restaurantSettings.findFirst();
  if (settings) {
    await prisma.restaurantSettings.update({
      where: { id: settings.id },
      data: {
        restaurantName: "Fire Table Kitchen",
        addressLine: "118 Cedar Avenue, Philadelphia, PA",
        phone: "555-0199",
        email: "hello@firetable.test",
        heroImageUrl:
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80",
        taxRate: new Prisma.Decimal("0.0825"),
        deliveryFee: new Prisma.Decimal("4.99"),
        minimumOrder: new Prisma.Decimal("12.00"),
        openingHoursJson: {
          monThu: "11:00 AM - 9:00 PM",
          friSat: "11:00 AM - 10:30 PM",
          sun: "12:00 PM - 8:00 PM",
        },
      },
    });
  } else {
    await prisma.restaurantSettings.create({
      data: {
        restaurantName: "Fire Table Kitchen",
        addressLine: "118 Cedar Avenue, Philadelphia, PA",
        phone: "555-0199",
        email: "hello@firetable.test",
        heroImageUrl:
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80",
        taxRate: new Prisma.Decimal("0.0825"),
        deliveryFee: new Prisma.Decimal("4.99"),
        minimumOrder: new Prisma.Decimal("12.00"),
        openingHoursJson: {
          monThu: "11:00 AM - 9:00 PM",
          friSat: "11:00 AM - 10:30 PM",
          sun: "12:00 PM - 8:00 PM",
        },
      },
    });
  }

  const categories = [
    ["Starters", "starters", "Bright opening plates and shareables.", 1],
    ["Mains", "mains", "Chef-led plates cooked to order.", 2],
    ["Pizza", "pizza", "Stone-fired pies with house dough.", 3],
    ["Bowls", "bowls", "Fresh bowls with grains and seasonal produce.", 4],
    ["Drinks", "drinks", "House sodas, iced drinks, and zero-proof sips.", 5],
  ] as const;

  const categoryBySlug = new Map<string, string>();
  for (const [name, slug, description, sortOrder] of categories) {
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name, description, sortOrder, isActive: true },
      create: { name, slug, description, sortOrder, isActive: true },
    });
    categoryBySlug.set(slug, category.id);
  }

  const ingredientByName = new Map<string, string>();
  for (const name of Array.from(new Set(menu.flatMap((item) => item.ingredients)))) {
    const ingredient = await prisma.ingredient.upsert({
      where: { name },
      update: {},
      create: { name, allergen: ["Ricotta", "Mozzarella", "Sourdough", "Pizza Dough"].includes(name) },
    });
    ingredientByName.set(name, ingredient.id);
  }

  const menuItemBySlug = new Map<string, { id: string; price: Prisma.Decimal; name: string }>();
  for (const item of menu) {
    const categoryId = categoryBySlug.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category ${item.categorySlug}`);
    }

    const menuItem = await prisma.menuItem.upsert({
      where: { slug: item.slug },
      update: {
        categoryId,
        name: item.name,
        description: item.description,
        price: new Prisma.Decimal(item.price),
        calories: item.calories,
        prepMinutes: item.prepMinutes,
        isFeatured: item.isFeatured,
        isAvailable: true,
      },
      create: {
        categoryId,
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: new Prisma.Decimal(item.price),
        calories: item.calories,
        prepMinutes: item.prepMinutes,
        isFeatured: item.isFeatured,
        isAvailable: true,
      },
    });

    await prisma.menuItemImage.deleteMany({ where: { menuItemId: menuItem.id } });
    await prisma.menuItemImage.create({
      data: {
        menuItemId: menuItem.id,
        imageUrl: item.image,
        altText: item.name,
        sortOrder: 1,
      },
    });

    await prisma.menuItemIngredient.deleteMany({ where: { menuItemId: menuItem.id } });
    for (const ingredientName of item.ingredients) {
      const ingredientId = ingredientByName.get(ingredientName);
      if (ingredientId) {
        await prisma.menuItemIngredient.create({
          data: {
            menuItemId: menuItem.id,
            ingredientId,
          },
        });
      }
    }

    menuItemBySlug.set(item.slug, {
      id: menuItem.id,
      price: menuItem.price,
      name: menuItem.name,
    });
  }

  const sampleItem = menuItemBySlug.get("margherita-stone-pizza");
  if (sampleItem) {
    await prisma.order.upsert({
      where: { orderNumber: "FTK-1001" },
      update: {},
      create: {
        orderNumber: "FTK-1001",
        customerId: customer.id,
        addressId: address.id,
        createdByUserId: customerUser.id,
        orderType: "DELIVERY",
        status: "CONFIRMED",
        customerName: "Maya Rivera",
        customerEmail: "customer@firetable.test",
        customerPhone: "555-0188",
        subtotal: new Prisma.Decimal("16.00"),
        tax: new Prisma.Decimal("1.32"),
        deliveryFee: new Prisma.Decimal("4.99"),
        total: new Prisma.Decimal("22.31"),
        notes: "Seed order for dashboard testing.",
        items: {
          create: [
            {
              menuItemId: sampleItem.id,
              itemName: sampleItem.name,
              unitPrice: sampleItem.price,
              quantity: 1,
              lineTotal: sampleItem.price,
            },
          ],
        },
        payment: {
          create: {
            method: "DEMO_CARD",
            status: "PAID",
            amount: new Prisma.Decimal("22.31"),
            providerReference: "DEMO-FTK-1001",
            paidAt: new Date(),
          },
        },
        statusHistory: {
          create: [
            { status: "PENDING", note: "Order created from seed data." },
            { status: "CONFIRMED", note: "Confirmed by kitchen." },
          ],
        },
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin: admin@firetable.test / Admin123!");
  console.log("Customer: customer@firetable.test / Customer123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
