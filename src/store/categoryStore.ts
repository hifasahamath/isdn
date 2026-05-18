import { create } from "zustand";
import type { Category } from "@/types";
import { CATEGORIES } from "@/data/seedData";

interface CategoryStore {
  categories: Category[];
  addCategory: (data: Omit<Category, "id">) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  getCategoryById: (id: string) => Category | undefined;
}

export const useCategoryStore = create<CategoryStore>((set, get) => ({
  categories: [...CATEGORIES],

  addCategory: (data) =>
    set((s) => ({
      categories: [
        ...s.categories,
        { id: `cat-${Date.now()}`, ...data },
      ],
    })),

  updateCategory: (id, data) =>
    set((s) => ({
      categories: s.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
    })),

  deleteCategory: (id) =>
    set((s) => ({
      categories: s.categories.filter((c) => c.id !== id),
    })),

  getCategoryById: (id) => get().categories.find((c) => c.id === id),
}));
