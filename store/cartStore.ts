"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartItem = {
  productId: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  brand: string;
  price: number;
  image: string;
  quantity: number;
  sizeEU: string;
  sizeUS: string;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, sizeEU: string) => void;
  updateQuantity: (productId: string, sizeEU: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
      addItem: (item) => {
        const existing = get().items.find(
          (cartItem) =>
            cartItem.productId === item.productId && cartItem.sizeEU === item.sizeEU,
        );

        if (existing) {
          set({
            items: get().items.map((cartItem) =>
              cartItem.productId === item.productId &&
              cartItem.sizeEU === item.sizeEU
                ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
                : cartItem,
            ),
            isOpen: true,
          });
          return;
        }

        set({ items: [...get().items, item], isOpen: true });
      },
      removeItem: (productId, sizeEU) =>
        set({
          items: get().items.filter(
            (item) => item.productId !== productId || item.sizeEU !== sizeEU,
          ),
        }),
      updateQuantity: (productId, sizeEU, quantity) =>
        set({
          items: get().items.map((item) =>
            item.productId === productId && item.sizeEU === sizeEU
              ? { ...item, quantity: Math.max(quantity, 1) }
              : item,
          ),
        }),
      clear: () => set({ items: [], isOpen: false }),
    }),
    {
      name: "gegee-cart",
    },
  ),
);
