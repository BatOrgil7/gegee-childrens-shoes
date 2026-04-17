import { DeliveryType, OrderStatus, PaymentMethod, UserRole } from "@prisma/client";

import { ageGroups, brandLabels, categories, orderStatusOptions, sizeGuide } from "@/lib/constants";

type MockReview = {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: Date;
  user: {
    name: string;
    image: string | null;
  };
};

type MockProduct = {
  id: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  brand: string;
  descriptionMn: string;
  descriptionEn: string;
  price: number;
  images: string[];
  gender: "BOY" | "GIRL" | "UNISEX";
  ageGroup: "BABY" | "TODDLER" | "KIDS" | "YOUTH";
  category: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
  sizes: Array<{
    id: string;
    productId: string;
    sizeEU: string;
    sizeUS: string;
    stock: number;
  }>;
  reviews: MockReview[];
};

type MockOrder = {
  id: string;
  userId: string | null;
  user: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  totalMnt: number;
  shippingMnt: number;
  status: OrderStatus;
  deliveryType: DeliveryType;
  address: {
    district: string;
    khoroo: string;
    building: string;
    apt: string;
  } | null;
  paymentMethod: PaymentMethod;
  paymentReference: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: Array<{
    id: string;
    orderId: string;
    productId: string;
    productName: string;
    productBrand: string;
    image: string;
    sizeEU: string;
    qty: number;
    priceMnt: number;
  }>;
};

const sampleComments = [
  "Lightweight and easy for school mornings.",
  "The sole feels soft and supportive for active kids.",
  "Sizing guide matched perfectly for our child.",
];

export const mockProducts: MockProduct[] = ageGroups.flatMap((group, groupIndex) =>
  brandLabels.slice(0, 3).map((brand, brandIndex) => {
    const id = `${group.value.toLowerCase()}-${brandIndex + 1}`;
    const priceStep = Math.floor(
      (group.priceRange[1] - group.priceRange[0]) / 4,
    );
    const price = group.priceRange[0] + priceStep * brandIndex + groupIndex * 2500;
    const slug = `${brand.toLowerCase().replace(/\s+/g, "-")}-${group.value.toLowerCase()}-spark`;
    const sizes = sizeGuide[group.value]
      .slice(0, Math.min(sizeGuide[group.value].length, 4))
      .map((size, index) => ({
        id: `${id}-size-${size.eu}`,
        productId: id,
        sizeEU: size.eu,
        sizeUS: size.us,
        stock: 4 + index * 2,
      }));
    const reviews = sampleComments.slice(0, 2 + (brandIndex % 2)).map((comment, reviewIndex) => ({
      id: `${id}-review-${reviewIndex + 1}`,
      userId: `mock-user-${reviewIndex + 1}`,
      productId: id,
      rating: 4 + (reviewIndex % 2),
      comment,
      createdAt: new Date(Date.now() - reviewIndex * 86400000),
      user: {
        name: ["Anu", "Temuulen", "Saraa"][reviewIndex] ?? "Parent",
        image: null,
      },
    }));

    return {
      id,
      slug,
      nameMn: `${brand} ${group.labelMn} Spark`,
      nameEn: `${brand} ${group.labelEn} Spark`,
      brand,
      descriptionMn:
        "Өдөр тутмын хөдөлгөөнд зориулсан зөөлөн ултай, өнгөлөг, тухтай хүүхдийн гутал.",
      descriptionEn:
        "A bright everyday shoe with flexible comfort for nursery, school, and weekend play.",
      price,
      images: [1, 2, 3].map(
        (imageIndex) =>
          `https://picsum.photos/seed/${slug}-${imageIndex}/900/900`,
      ),
      gender: (["BOY", "GIRL", "UNISEX"] as const)[(groupIndex + brandIndex) % 3],
      ageGroup: group.value,
      category: categories[(groupIndex + brandIndex) % categories.length],
      isFeatured: brandIndex === 0,
      createdAt: new Date(Date.now() - (groupIndex * 3 + brandIndex) * 86400000),
      updatedAt: new Date(),
      sizes,
      reviews,
    };
  }),
);

export const mockOrders: MockOrder[] = orderStatusOptions.slice(0, 4).map((status, index) => {
  const orderId = `mock-order-${index + 1}`;
  const items = mockProducts.slice(index, index + 2).map((product, itemIndex) => ({
    id: `${orderId}-item-${itemIndex + 1}`,
    orderId,
    productId: product.id,
    productName: product.nameMn,
    productBrand: product.brand,
    image: product.images[0],
    sizeEU: product.sizes[itemIndex]?.sizeEU ?? product.sizes[0]?.sizeEU ?? "28",
    qty: itemIndex + 1,
    priceMnt: product.price,
  }));
  const shippingMnt = index % 2 === 0 ? 0 : 8000;

  return {
    id: orderId,
    userId: "mock-user-1",
    user: {
      id: "mock-user-1",
      name: "Preview Parent",
      email: "preview@example.com",
    },
    customerName: ["Anu Bat", "Temuulen Erdene", "Saraa Munkh", "Bilegt Od"][index] ?? "Customer",
    customerEmail: ["anu@example.com", "temuulen@example.com", "saraa@example.com", "bilegt@example.com"][index] ?? "preview@example.com",
    customerPhone: ["+976 9911 2233", "+976 8811 2244", "+976 7711 2255", "+976 6611 2266"][index] ?? "+976 9911 2233",
    totalMnt: items.reduce((sum, item) => sum + item.priceMnt * item.qty, 0) + shippingMnt,
    shippingMnt,
    status: status.value,
    deliveryType: index % 2 === 0 ? DeliveryType.PICKUP : DeliveryType.ULAANBAATAR_DELIVERY,
    address:
      index % 2 === 0
        ? null
        : {
            district: "Сүхбаатар",
            khoroo: "6-р хороо",
            building: "12A",
            apt: "44",
          },
    paymentMethod: ([PaymentMethod.STRIPE, PaymentMethod.QPAY, PaymentMethod.COD] as const)[index % 3],
    paymentReference: null,
    notes: null,
    createdAt: new Date(Date.now() - index * 86400000),
    updatedAt: new Date(Date.now() - index * 86400000),
    items,
  };
});

export const mockAccountData = {
  user: {
    id: "mock-user-1",
    name: "Preview Parent",
    email: "preview@example.com",
    phone: "+976 9911 2233",
    role: UserRole.CUSTOMER,
    createdAt: new Date(),
  },
  orders: mockOrders.slice(0, 2),
  wishlist: mockProducts.slice(0, 4).map((product, index) => ({
    id: `mock-wishlist-${index + 1}`,
    userId: "mock-user-1",
    productId: product.id,
    createdAt: new Date(Date.now() - index * 86400000),
    product,
  })),
  addresses: [
    {
      id: "mock-address-1",
      userId: "mock-user-1",
      label: "Home",
      district: "Сүхбаатар",
      khoroo: "6-р хороо",
      building: "12A",
      apt: "44",
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
};
