import { randomInt } from "node:crypto";

import {
  AgeGroup,
  DeliveryType,
  Gender,
  OrderStatus,
  PaymentMethod,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";

import { ageGroups, brandLabels, categories, sizeGuide } from "@/lib/constants";
import { getDb } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const db = getDb();

async function main() {
  await db.review.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.productSize.deleteMany();
  await db.wishlist.deleteMany();
  await db.address.deleteMany();
  await db.product.deleteMany();
  await db.account.deleteMany();
  await db.session.deleteMany();
  await db.user.deleteMany();

  const passwordHash = await bcrypt.hash("Admin1234!", 10);

  const admin = await db.user.create({
    data: {
      name: "Gegee Admin",
      email: "admin@gegee.mn",
      phone: "+976 9027 8585",
      role: UserRole.ADMIN,
      passwordHash,
    },
  });

  const customers = await Promise.all(
    [
      ["Anu Bat", "anu@example.com", "+976 9911 2233"],
      ["Temuulen Erdene", "temuulen@example.com", "+976 8811 2244"],
      ["Sarangerel Munkh", "saraa@example.com", "+976 7711 2255"],
    ].map(([name, email, phone]) =>
      db.user.create({
        data: {
          name,
          email,
          phone,
          passwordHash: passwordHash,
        },
      }),
    ),
  );

  const products = [];

  for (const group of ageGroups) {
    for (const brand of brandLabels) {
      const price = randomInt(group.priceRange[0], group.priceRange[1] + 1);
      const label = `${brand} ${group.labelEn} Cloud Step`;
      const slug = slugify(`${brand}-${group.labelEn}-${price}`);
      const sizeRows = sizeGuide[group.value].slice(
        0,
        randomInt(3, Math.min(sizeGuide[group.value].length, 6) + 1),
      );

      const product = await db.product.create({
        data: {
          slug,
          nameMn: `${brand} ${group.labelMn} алхалт`,
          nameEn: label,
          brand,
          descriptionMn:
            "Зөөлөн ултай, өдөр тутмын идэвхтэй алхалт болон цэцэрлэг, сургуульд өмсөхөд тохиромжтой загвар.",
          descriptionEn:
            "A cushioned everyday shoe built for school runs, weekend play, and bright little adventures.",
          price,
          images: [1, 2, 3].map(
            (index) =>
              `https://picsum.photos/seed/${slug}-${index}/900/900`,
          ),
          gender: ([Gender.BOY, Gender.GIRL, Gender.UNISEX] as const)[
            randomInt(0, 3)
          ],
          ageGroup: group.value as AgeGroup,
          category: categories[randomInt(0, categories.length)],
          isFeatured: randomInt(0, 3) === 1,
          sizes: {
            create: sizeRows.map((row) => ({
              sizeEU: row.eu,
              sizeUS: row.us,
              stock: randomInt(2, 20),
            })),
          },
        },
        include: {
          sizes: true,
        },
      });

      products.push(product);
    }
  }

  for (const product of products) {
    const reviewCount = randomInt(2, 4);
    const reviewers = customers.slice(0, reviewCount);

    for (let index = 0; index < reviewers.length; index += 1) {
      const user = reviewers[index];
      await db.review.create({
        data: {
          userId: user.id,
          productId: product.id,
          rating: 4 + (index % 2),
          comment:
            index % 2 === 0
              ? "Размер таарсан, хөнгөн бас тав тухтай санагдсан."
              : "Fast delivery and a very parent-friendly fit guide.",
        },
      });
    }
  }

  for (let index = 0; index < customers.length; index += 1) {
    const user = customers[index];
    await db.address.create({
      data: {
        userId: user.id,
        label: index === 0 ? "Home" : "Office",
        district: ["Сүхбаатар", "Баянзүрх", "Хан-Уул"][index],
        khoroo: `${index + 3}-р хороо`,
        building: `${index + 11}-р байр`,
        apt: `${index + 24}`,
        isDefault: index === 0,
      },
    });
  }

  for (const product of products.slice(0, 6)) {
    await db.wishlist.create({
      data: {
        userId: customers[0].id,
        productId: product.id,
      },
    });
  }

  for (let index = 0; index < 5; index += 1) {
    const orderItems = products
      .slice(index * 2, index * 2 + 2)
      .map((product) => ({
        productId: product.id,
        productName: product.nameMn,
        productBrand: product.brand,
        image: product.images[0],
        sizeEU: product.sizes[0]?.sizeEU ?? "26",
        qty: 1 + (index % 2),
        priceMnt: product.price,
      }));

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.priceMnt * item.qty,
      0,
    );

    await db.order.create({
      data: {
        userId: customers[index % customers.length].id,
        customerName: customers[index % customers.length].name ?? "Customer",
        customerEmail: customers[index % customers.length].email,
        customerPhone: customers[index % customers.length].phone ?? "",
        totalMnt: subtotal + (index % 2 === 0 ? 0 : 8000),
        shippingMnt: index % 2 === 0 ? 0 : 8000,
        status: [
          OrderStatus.PENDING,
          OrderStatus.PACKED,
          OrderStatus.DELIVERED,
          OrderStatus.CANCELLED,
          OrderStatus.PACKED,
        ][index],
        deliveryType:
          index % 2 === 0
            ? DeliveryType.PICKUP
            : DeliveryType.ULAANBAATAR_DELIVERY,
        address:
          index % 2 === 0
            ? undefined
            : {
                district: "Баянзүрх",
                khoroo: "5-р хороо",
                building: "24Б",
                apt: "102",
              },
        paymentMethod:
          index === 0
            ? PaymentMethod.STRIPE
            : index === 1
              ? PaymentMethod.QPAY
              : PaymentMethod.COD,
        items: {
          create: orderItems,
        },
      },
    });
  }

  console.log(`Seeded admin ${admin.email}`);
  console.log(`Seeded ${products.length} products and sample orders`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
