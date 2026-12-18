export type ProductStatus = "active" | "hidden";

export type ProductSize = {
  id: string;
  label: string;
  stock: number;
  sort_order: number;
};

export type ProductImage = {
  id: string;
  path: string;
  sort_order: number;
};

export type Product = {
  id: string;
  department: "women" | "men";
  category: string;
  slug: string;
  name: string;
  brand: string;
  description: string;
  price_kes: number;
  status: ProductStatus;
  created_at: string;
  product_sizes: ProductSize[];
  product_images: ProductImage[];
};
