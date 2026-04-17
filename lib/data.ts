import { Prisma, UserRole } from "@prisma/client";

import { brandLabels } from "@/lib/constants";
import { mockAccountData, mockOrders, mockProducts } from "@/lib/mock-data";
import { getDb } from "@/lib/prisma";

type CatalogFilters = {
  ageGroup?: string;
  brand?: string;
  gender?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  cursor?: string;
  take?: number;
  sort?: string;
};

async function safeQuery<T>(operation: () => Promise<T>, fallback: T) {
  try {
    return await operation();
  } catch (error) {
    console.error("[data]", error);
    return fallback;
  }
}

function buildProductWhere(filters: CatalogFilters): Prisma.ProductWhereInput {
  return {
    ageGroup: filters.ageGroup ? (filters.ageGroup as never) : undefined,
    brand: filters.brand || undefined,
    gender: filters.gender ? (filters.gender as never) : undefined,
    price: {
      gte: filters.minPrice || undefined,
      lte: filters.maxPrice || undefined,
    },
  };
}

function buildProductOrderBy(sort?: string): Prisma.ProductOrderByWithRelationInput {
  if (sort === "price-asc") {
    return { price: "asc" };
  }

  if (sort === "price-desc") {
    return { price: "desc" };
  }

  return { createdAt: sort === "best-selling" ? "desc" : "desc" };
}

const catalogInclude = {
  sizes: {
    orderBy: {
      sizeEU: "asc",
    },
  },
  reviews: true,
} satisfies Prisma.ProductInclude;

export async function getHomePageData() {
  return safeQuery(
    async () => {
      const db = getDb();
      const [newArrivals, featuredProducts] = await Promise.all([
        db.product.findMany({
          take: 8,
          orderBy: { createdAt: "desc" },
          include: catalogInclude,
        }),
        db.product.findMany({
          where: { isFeatured: true },
          take: 4,
          orderBy: { createdAt: "desc" },
          include: catalogInclude,
        }),
      ]);

      return {
        newArrivals,
        featuredProducts:
          featuredProducts.length > 0 ? featuredProducts : newArrivals.slice(0, 4),
        brands: brandLabels,
      };
    },
    {
      newArrivals: mockProducts.slice(0, 8),
      featuredProducts: mockProducts.filter((product) => product.isFeatured).slice(0, 4),
      brands: brandLabels,
    },
  );
}

export async function getCatalogProducts(filters: CatalogFilters = {}) {
  const applyMockFilters = () => {
    const take = filters.take ?? 8;
    let items = [...mockProducts];

    if (filters.ageGroup) {
      items = items.filter((item) => item.ageGroup === filters.ageGroup);
    }

    if (filters.brand) {
      const brand = filters.brand.toLowerCase();
      items = items.filter(
        (item) =>
          item.brand.toLowerCase().includes(brand) ||
          item.category.toLowerCase().includes(brand),
      );
    }

    if (filters.gender) {
      items = items.filter((item) => item.gender === filters.gender);
    }

    if (filters.minPrice) {
      items = items.filter((item) => item.price >= filters.minPrice!);
    }

    if (filters.maxPrice) {
      items = items.filter((item) => item.price <= filters.maxPrice!);
    }

    if (filters.sort === "price-asc") {
      items.sort((a, b) => a.price - b.price);
    } else if (filters.sort === "price-desc") {
      items.sort((a, b) => b.price - a.price);
    } else {
      items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    const start = filters.cursor
      ? Math.max(
          items.findIndex((item) => item.id === filters.cursor) + 1,
          0,
        )
      : 0;
    const slice = items.slice(start, start + take);
    const nextCursor =
      start + take < items.length ? slice[slice.length - 1]?.id ?? null : null;

    return {
      items: slice,
      total: items.length,
      nextCursor,
    };
  };

  return safeQuery(
    async () => {
      const db = getDb();
      const take = filters.take ?? 8;
      const where = buildProductWhere(filters);
      const [items, total] = await Promise.all([
        db.product.findMany({
          where,
          include: catalogInclude,
          orderBy: buildProductOrderBy(filters.sort),
          take: take + 1,
          ...(filters.cursor ? { cursor: { id: filters.cursor }, skip: 1 } : {}),
        }),
        db.product.count({ where }),
      ]);

      const hasMore = items.length > take;
      const slice = hasMore ? items.slice(0, take) : items;

      return {
        items: slice,
        total,
        nextCursor: hasMore ? slice[slice.length - 1]?.id : null,
      };
    },
    applyMockFilters(),
  );
}

export async function getProductBySlug(slug: string) {
  return safeQuery(
    async () => {
      const db = getDb();
      return db.product.findUnique({
        where: { slug },
        include: {
          sizes: {
            orderBy: { sizeEU: "asc" },
          },
          reviews: {
            include: {
              user: {
                select: {
                  name: true,
                  image: true,
                },
              },
            },
            orderBy: { createdAt: "desc" },
          },
        },
      });
    },
    mockProducts.find((product) => product.slug === slug) ?? null,
  );
}

export async function getRelatedProducts(ageGroup: string, productId: string) {
  return safeQuery(
    async () => {
      const db = getDb();
      return db.product.findMany({
        where: {
          ageGroup: ageGroup as never,
          id: { not: productId },
        },
        include: catalogInclude,
        take: 4,
        orderBy: { createdAt: "desc" },
      });
    },
    mockProducts
      .filter((product) => product.ageGroup === ageGroup && product.id !== productId)
      .slice(0, 4),
  );
}

export async function getAdminOverview() {
  return safeQuery(
    async () => {
      const db = getDb();
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const chartStart = new Date();
      chartStart.setDate(chartStart.getDate() - 29);
      chartStart.setHours(0, 0, 0, 0);

      const [ordersToday, productsTotal, lowStockCount, recentOrders, customers] =
        await Promise.all([
          db.order.findMany({
            where: {
              createdAt: { gte: start },
              status: { not: "CANCELLED" },
            },
          }),
          db.product.count(),
          db.productSize.count({
            where: {
              stock: {
                lte: 3,
              },
            },
          }),
          db.order.findMany({
            where: { createdAt: { gte: chartStart } },
            orderBy: { createdAt: "asc" },
            select: {
              totalMnt: true,
              createdAt: true,
            },
          }),
          db.user.findMany({
            take: 5,
            where: { role: "CUSTOMER" },
            orderBy: { createdAt: "desc" },
          }),
        ]);

      const salesMap = new Map<string, number>();
      recentOrders.forEach((order) => {
        const key = order.createdAt.toISOString().slice(0, 10);
        salesMap.set(key, (salesMap.get(key) ?? 0) + order.totalMnt);
      });

      const salesChart = Array.from({ length: 30 }, (_, index) => {
        const date = new Date(chartStart);
        date.setDate(chartStart.getDate() + index);
        const key = date.toISOString().slice(0, 10);

        return {
          date: key,
          revenue: salesMap.get(key) ?? 0,
        };
      });

      return {
        revenueToday: ordersToday.reduce((sum, order) => sum + order.totalMnt, 0),
        ordersToday: ordersToday.length,
        productsTotal,
        lowStockCount,
        salesChart,
        customers,
      };
    },
    {
      revenueToday: mockOrders[0]?.totalMnt ?? 0,
      ordersToday: mockOrders.length,
      productsTotal: mockProducts.length,
      lowStockCount: mockProducts.reduce(
        (sum, product) => sum + product.sizes.filter((size) => size.stock <= 3).length,
        0,
      ),
      salesChart: Array.from({ length: 30 }, (_, index) => ({
        date: new Date(Date.now() - (29 - index) * 86400000)
          .toISOString()
          .slice(0, 10),
        revenue: 120000 + index * 8500,
      })),
      customers: [
        {
          id: "mock-customer-1",
          name: "Preview Parent",
          email: "preview@example.com",
          emailVerified: null,
          image: null,
          phone: "+976 9911 2233",
          passwordHash: null,
          role: UserRole.CUSTOMER,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    },
  );
}

export async function getAdminProducts() {
  return safeQuery(
    async () =>
      getDb().product.findMany({
        include: {
          sizes: {
            orderBy: { sizeEU: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    mockProducts,
  );
}

export async function getAdminOrders(status?: string) {
  return safeQuery(
    async () =>
      getDb().order.findMany({
        where: status ? { status: status as never } : undefined,
        include: {
          items: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    status ? mockOrders.filter((order) => order.status === status) : mockOrders,
  );
}

export async function getAccountData(userId: string) {
  return safeQuery(
    async () => {
      const db = getDb();
      const [user, orders, wishlist, addresses] = await Promise.all([
        db.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
          },
        }),
        db.order.findMany({
          where: { userId },
          include: {
            items: true,
          },
          orderBy: { createdAt: "desc" },
        }),
        db.wishlist.findMany({
          where: { userId },
          include: {
            product: {
              include: {
                sizes: true,
                reviews: true,
              },
            },
          },
          take: 8,
        }),
        db.address.findMany({
          where: { userId },
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        }),
      ]);

      return { user, orders, wishlist, addresses };
    },
    {
      user: mockAccountData.user,
      orders: mockAccountData.orders,
      wishlist: mockAccountData.wishlist,
      addresses: mockAccountData.addresses,
    },
  );
}
