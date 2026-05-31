export interface Recipe {
  id: string;
  name: string;
  image: string;
  matchCount: number;
  totalIngredients: number;
}

export interface RecipeIngredient {
  ingredient: string;
  measure: string;
}

export interface RecipeDetail {
  id: string;
  name: string;
  image: string;
  category: string;
  area: string;
  instructions: string;
  ingredients: RecipeIngredient[];
  tags: string[];
  youtubeUrl: string | null;
}

export interface IngredientCategory {
  name: string;
  ingredients: string[];
}
