import { z } from "zod";

// --- Recipe Search ---

export const RecipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string(),
  matchCount: z.number(),
  totalIngredients: z.number(),
});

export type Recipe = z.infer<typeof RecipeSchema>;

// --- Recipe Detail ---

export const RecipeIngredientSchema = z.object({
  ingredient: z.string(),
  measure: z.string(),
});

export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;

export const RecipeDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string(),
  category: z.string(),
  area: z.string(),
  instructions: z.string(),
  ingredients: z.array(RecipeIngredientSchema),
  tags: z.array(z.string()),
  youtubeUrl: z.string().nullable(),
});

export type RecipeDetail = z.infer<typeof RecipeDetailSchema>;

// --- Ingredient Categories ---

export const IngredientCategorySchema = z.object({
  name: z.string(),
  ingredients: z.array(z.string()),
});

export type IngredientCategory = z.infer<typeof IngredientCategorySchema>;

export const IngredientCategoriesResponseSchema = z.object({
  categories: z.array(IngredientCategorySchema),
});

// --- Query Validation ---

export const SearchIngredientsQuerySchema = z.object({
  ingredients: z.string().min(1, "At least one ingredient is required"),
  cuisines: z.string().optional(),  // comma-separated: "latino", "asian", "soulFood"
  dietary: z.string().optional(),   // now also supports "diabetesFriendly"
  nameContains: z.string().optional(), // keyword to filter by recipe name (e.g. "soup")
  cookingMethod: z.string().optional(), // comma-separated: "baked","boiled","stirFry","grilled","raw"
  avoidAllergens: z.string().optional(), // comma-separated: "gluten","dairy","eggs","nuts","shellfish","fish","soy","sesame"
});
