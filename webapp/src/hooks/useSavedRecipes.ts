import { useState, useEffect } from "react";

export interface SavedRecipe {
  id: string;
  name: string;
  image: string;
  savedAt: number;
}

const STORAGE_KEY = "nourish-saved-recipes";

function readFromStorage(): SavedRecipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedRecipe[];
  } catch {
    return [];
  }
}

export function useSavedRecipes() {
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>(() =>
    readFromStorage()
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRecipes));
    } catch {
      // ignore storage errors
    }
  }, [savedRecipes]);

  const saveRecipe = (recipe: SavedRecipe) => {
    setSavedRecipes((prev) => {
      if (prev.some((r) => r.id === recipe.id)) return prev;
      return [...prev, recipe];
    });
  };

  const unsaveRecipe = (id: string) => {
    setSavedRecipes((prev) => prev.filter((r) => r.id !== id));
  };

  const isSaved = (id: string): boolean => {
    return savedRecipes.some((r) => r.id === id);
  };

  const clearAll = () => {
    setSavedRecipes([]);
  };

  return { savedRecipes, saveRecipe, unsaveRecipe, isSaved, clearAll };
}
