export type Department = "women" | "men";

export const DEPARTMENTS: { id: Department; label: string }[] = [
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
];

/** Suggested categories shown in the admin form and the shop filters. */
export const CATEGORIES: Record<Department, string[]> = {
  women: [
    "Dresses",
    "Evening Gowns",
    "Tops & Blouses",
    "Skirts",
    "Trousers & Jumpsuits",
    "Jackets & Coats",
    "Handbags",
    "Shoes",
  ],
  men: ["Suits", "Blazers", "Shirts", "Shoes"],
};

export function isDepartment(v: unknown): v is Department {
  return v === "women" || v === "men";
}
