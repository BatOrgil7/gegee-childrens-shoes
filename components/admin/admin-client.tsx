"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Edit3, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { z } from "zod";

import { Button, Card, Input, Select, Skeleton, Textarea } from "@/components/ui/primitives";
import { ageGroups, brandLabels, categories, genders, orderStatusOptions } from "@/lib/constants";
import { formatMNT } from "@/lib/formatMNT";
import { productMutationSchema } from "@/lib/validators";

type ProductFormValues = z.infer<typeof productMutationSchema>;

type AdminProduct = ProductFormValues & {
  id: string;
  sizes: Array<{ id: string; sizeEU: string; sizeUS: string; stock: number }>;
};

type AdminOrderItem = {
  id: string;
  productName: string;
  sizeEU: string;
  qty: number;
  priceMnt: number;
};

type AdminOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  status: string;
  totalMnt: number;
  items: AdminOrderItem[];
};

export function SalesChart({
  data,
}: {
  data: Array<{ date: string; revenue: number }>;
}) {
  return (
    <Card className="p-6">
      <h3 className="font-heading text-2xl font-extrabold">Sales · Last 30 days</h3>
      <div className="mt-6 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#FF6B35" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F4D2C5" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(value) => `${value / 1000}k`} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(value: number) => formatMNT(value)} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#FF6B35"
              fillOpacity={1}
              fill="url(#colorRevenue)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function ProductManagement({
  products,
}: {
  products: AdminProduct[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [uploading, setUploading] = useState(false);
  const {
    register,
    control,
    setValue,
    watch,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productMutationSchema),
    defaultValues: {
      slug: "",
      nameMn: "",
      nameEn: "",
      brand: brandLabels[0],
      descriptionMn: "",
      descriptionEn: "",
      price: 75000,
      gender: "UNISEX",
      ageGroup: "KIDS",
      category: categories[0],
      isFeatured: false,
      images: [""],
      sizes: [
        { sizeEU: "28", sizeUS: "10.5C", stock: 10 },
        { sizeEU: "29", sizeUS: "11C", stock: 8 },
      ],
    },
  });
  const imageFields = watch("images");
  const { fields, append, remove } = useFieldArray({
    control,
    name: "sizes",
  });

  const submit = handleSubmit(async (values) => {
    const response = await fetch("/api/products", {
      method: editing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      toast.error("Could not save product");
      return;
    }

    toast.success(editing ? "Product updated" : "Product created");
    router.refresh();
    setEditing(null);
    reset();
  });

  return (
    <div className="space-y-8">
      <Card className="p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="subtle-kicker">Catalog editor</p>
            <h2 className="font-heading text-3xl font-extrabold">
              {editing ? "Edit product" : "Add product"}
            </h2>
          </div>
          {editing ? (
            <Button
              variant="outline"
              onClick={() => {
                setEditing(null);
                reset();
              }}
            >
              Cancel editing
            </Button>
          ) : null}
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input placeholder="Slug" {...register("slug")} />
            <Input placeholder="Brand" {...register("brand")} list="brand-options" />
            <Input placeholder="Name (MN)" {...register("nameMn")} />
            <Input placeholder="Name (EN)" {...register("nameEn")} />
            <Input
              type="number"
              placeholder="Price"
              {...register("price", { valueAsNumber: true })}
            />
            <Select {...register("ageGroup")}>
              {ageGroups.map((group) => (
                <option key={group.value} value={group.value}>
                  {group.labelEn}
                </option>
              ))}
            </Select>
            <Select {...register("gender")}>
              {genders.map((gender) => (
                <option key={gender.value} value={gender.value}>
                  {gender.labelEn}
                </option>
              ))}
            </Select>
            <Select {...register("category")}>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </div>

          <Textarea placeholder="Description (MN)" {...register("descriptionMn")} />
          <Textarea placeholder="Description (EN)" {...register("descriptionEn")} />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Images</p>
              <label className="text-sm font-semibold text-primary">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) {
                      return;
                    }

                    const formData = new FormData();
                    formData.append("file", file);
                    setUploading(true);
                    const response = await fetch("/api/upload", {
                      method: "POST",
                      body: formData,
                    });
                    setUploading(false);
                    const data = await response.json();
                    if (response.ok) {
                      setValue("images", [...imageFields.filter(Boolean), data.url]);
                    } else {
                      toast.error(data.error ?? "Upload failed");
                    }
                  }}
                />
                {uploading ? "Uploading..." : "Upload with Cloudinary"}
              </label>
            </div>
            {imageFields.map((_, index) => (
              <Input key={index} placeholder="Image URL" {...register(`images.${index}`)} />
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => setValue("images", [...imageFields, ""])}
            >
              Add image URL field
            </Button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Sizes and stock</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ sizeEU: "", sizeUS: "", stock: 0 })}
              >
                Add size
              </Button>
            </div>
            {fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
                <Input placeholder="EU" {...register(`sizes.${index}.sizeEU`)} />
                <Input placeholder="US" {...register(`sizes.${index}.sizeUS`)} />
                <Input
                  type="number"
                  placeholder="Stock"
                  {...register(`sizes.${index}.stock`, { valueAsNumber: true })}
                />
                <Button type="button" variant="ghost" onClick={() => remove(index)}>
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" {...register("isFeatured")} />
            Show in featured sections
          </label>

          <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
            {editing ? "Update product" : "Create product"}
          </Button>
        </form>
        <datalist id="brand-options">
          {brandLabels.map((brand) => (
            <option key={brand} value={brand} />
          ))}
        </datalist>
      </Card>

      <div className="grid gap-4">
        {products.length === 0 ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          products.map((product) => (
            <Card key={product.id} className="p-5">
              <div className="flex flex-col gap-5 md:flex-row md:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0]}
                  alt={product.nameEn}
                  className="h-24 w-24 rounded-[22px] object-cover"
                />
                <div className="flex-1">
                  <p className="font-heading text-2xl font-extrabold">{product.nameMn}</p>
                  <p className="text-sm text-ink/60">
                    {product.brand} · {formatMNT(product.price)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <span
                        key={`${product.id}-${size.sizeEU}`}
                        className="rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold"
                      >
                        EU {size.sizeEU} · {size.stock}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditing(product);
                      reset({
                        ...product,
                        sizes: product.sizes.map((size) => ({
                          sizeEU: size.sizeEU,
                          sizeUS: size.sizeUS,
                          stock: size.stock,
                        })),
                      });
                    }}
                  >
                    <Edit3 className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      const response = await fetch(`/api/products?id=${product.id}`, {
                        method: "DELETE",
                      });
                      if (!response.ok) {
                        toast.error("Could not delete product");
                        return;
                      }
                      toast.success("Product deleted");
                      router.refresh();
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export function OrdersManagement({
  orders,
}: {
  orders: AdminOrder[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("");

  const filteredOrders = statusFilter
    ? orders.filter((order) => order.status === statusFilter)
    : orders;

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="subtle-kicker">Order control</p>
          <h2 className="font-heading text-3xl font-extrabold">Manage orders</h2>
        </div>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="sm:max-w-[220px]"
        >
          <option value="">All statuses</option>
          {orderStatusOptions.map((status) => (
            <option key={status.value} value={status.value}>
              {status.labelEn}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="rounded-[28px] border border-primary/10 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-heading text-xl font-extrabold">{order.customerName}</p>
                <p className="text-sm text-ink/60">
                  {order.customerPhone} · {order.paymentMethod}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] text-primary">
                  {order.status}
                </span>
                <span className="font-semibold">{formatMNT(order.totalMnt)}</span>
                <Select
                  defaultValue={order.status}
                  onChange={async (event) => {
                    const response = await fetch("/api/orders", {
                      method: "PATCH",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        id: order.id,
                        status: event.target.value,
                      }),
                    });

                    if (!response.ok) {
                      toast.error("Could not update order");
                      return;
                    }

                    toast.success("Order updated");
                    router.refresh();
                  }}
                >
                  {orderStatusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.labelEn}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="mt-4 grid gap-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl bg-primary/5 px-4 py-3 text-sm"
                >
                  <p>
                    {item.productName} · EU {item.sizeEU}
                  </p>
                  <p className="font-semibold">
                    {item.qty} × {formatMNT(item.priceMnt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
