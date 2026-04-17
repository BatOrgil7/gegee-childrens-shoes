"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistItem = {
  productId: string;
  slug: string;
  image: string;
  nameMn: string;
  nameEn: string;
  price: number;
  brand: string;
};

type WishlistState = {
  items: WishlistItem[];
  toggleItem: (item: WishlistItem) => void;
  removeItem: (productId: string) => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (item) => {
        const exists = get().items.some(
          (wishlistItem) => wishlistItem.productId === item.productId,
        );

        if (exists) {
          set({
            items: get().items.filter(
              (wishlistItem) => wishlistItem.productId !== item.productId,
            ),
          });
          return;
        }

        set({ items: [...get().items, item] });
      },
      removeItem: (productId) =>
        set({
          items: get().items.filter((item) => item.productId !== productId),
        }),
    }),
    {
      name: "gegee-wishlist",
    },
  ),
);
