import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
  SearchIngredientsQuerySchema,
  type Recipe,
  type RecipeDetail,
  type IngredientCategory,
} from "../types";

const recipesRouter = new Hono();

// --- TheMealDB API helpers ---

interface MealDBFilterResult {
  strMeal: string;
  strMealThumb: string;
  idMeal: string;
}

interface MealDBFilterResponse {
  meals: MealDBFilterResult[] | null;
}

interface MealDBLookupMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strTags: string | null;
  strYoutube: string | null;
  [key: string]: string | null;
}

interface MealDBLookupResponse {
  meals: MealDBLookupMeal[] | null;
}

const MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";

// TheMealDB area names for cuisine filters
const CUISINE_AREAS: Record<string, string[]> = {
  latino: ["Mexican", "Spanish", "Portuguese", "Peruvian"],
  asian: ["Chinese", "Japanese", "Indian", "Thai", "Filipino", "Vietnamese", "Malaysian"],
  soulFood: ["American", "Jamaican"],
};

// TheMealDB category names for dietary/meal type filters
const DIETARY_CATEGORIES: Record<string, string[]> = {
  vegan: ["Vegan"],
  vegetarian: ["Vegetarian"],
  dessert: ["Dessert"],
  breakfast: ["Breakfast"],
  kidFriendly: ["Pasta", "Chicken"],
  diabetesFriendly: ["Vegetarian", "Vegan", "Side"],
};

// Allergen-to-ingredient mapping for exclusion filtering
const ALLERGEN_INGREDIENTS: Record<string, string[]> = {
  gluten: ["flour", "wheat"],
  dairy: ["milk", "butter", "cream", "cheese"],
  eggs: ["eggs"],
  nuts: ["peanuts", "almonds", "walnuts", "cashews", "hazelnuts", "pecans"],
  shellfish: ["shrimp", "crab", "lobster", "scallops", "mussels"],
  fish: ["salmon", "tuna", "cod", "anchovies", "tilapia"],
  soy: ["soy sauce", "tofu", "tempeh"],
  sesame: ["sesame", "tahini"],
};

// Keywords used to filter recipes by cooking method via meal name
const COOKING_METHOD_KEYWORDS: Record<string, string[]> = {
  baked: ["baked", "roasted", "roast"],
  boiled: ["boiled", "steamed"],
  stirFry: ["stir-fry", "stir fry", "stir-fried"],
  grilled: ["grilled", "grill", "bbq", "barbecue"],
  raw: ["salad", "raw"],
};

async function fetchMealsByIngredient(
  ingredient: string
): Promise<MealDBFilterResult[]> {
  const url = `${MEALDB_BASE}/filter.php?i=${encodeURIComponent(ingredient.trim())}`;
  const response = await fetch(url);
  if (!response.ok) {
    return [];
  }
  const data = (await response.json()) as MealDBFilterResponse;
  return data.meals ?? [];
}

async function fetchMealIdsByCategory(category: string): Promise<Set<string>> {
  const url = `${MEALDB_BASE}/filter.php?c=${encodeURIComponent(category)}`;
  const response = await fetch(url);
  if (!response.ok) return new Set();
  const data = (await response.json()) as MealDBFilterResponse;
  return new Set((data.meals ?? []).map((m) => m.idMeal));
}

async function fetchMealIdsByArea(area: string): Promise<Set<string>> {
  const url = `${MEALDB_BASE}/filter.php?a=${encodeURIComponent(area)}`;
  const response = await fetch(url);
  if (!response.ok) return new Set();
  const data = (await response.json()) as MealDBFilterResponse;
  return new Set((data.meals ?? []).map((m) => m.idMeal));
}

async function fetchMealById(
  id: string
): Promise<MealDBLookupMeal | null> {
  const url = `${MEALDB_BASE}/lookup.php?i=${encodeURIComponent(id)}`;
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as MealDBLookupResponse;
  return data.meals?.[0] ?? null;
}

function parseMealIngredients(
  meal: MealDBLookupMeal
): Array<{ ingredient: string; measure: string }> {
  const ingredients: Array<{ ingredient: string; measure: string }> = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push({
        ingredient: ingredient.trim(),
        measure: (measure ?? "").trim(),
      });
    }
  }
  return ingredients;
}

// --- Hardcoded ingredient categories ---

const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  {
    name: "Poultry & Meat",
    ingredients: [
      "chicken", "beef", "pork", "lamb", "turkey", "bacon",
      "sausage", "duck", "veal", "ground beef",
    ],
  },
  {
    name: "Seafood",
    ingredients: [
      "salmon", "shrimp", "tuna", "cod", "tilapia", "crab",
      "scallops", "lobster", "mussels", "anchovies",
    ],
  },
  {
    name: "Eggs & Plant Proteins",
    ingredients: [
      "eggs", "tofu", "lentils", "chickpeas", "black beans",
      "kidney beans", "tempeh", "edamame",
    ],
  },
  {
    name: "Vegetables",
    ingredients: [
      "onion", "garlic", "tomato", "potato", "carrot", "broccoli",
      "spinach", "pepper", "mushroom", "corn", "zucchini", "eggplant",
      "cauliflower", "asparagus", "kale", "leek", "celery", "cucumber",
      "green beans", "sweet potato", "peas",
    ],
  },
  {
    name: "Fruits",
    ingredients: [
      "lemon", "lime", "orange", "apple", "banana", "mango",
      "avocado", "tomato", "coconut", "pineapple", "strawberry",
    ],
  },
  {
    name: "Grains & Pasta",
    ingredients: [
      "rice", "pasta", "bread", "flour", "oats", "quinoa",
      "couscous", "noodles", "tortilla", "pita", "cornmeal",
    ],
  },
  {
    name: "Dairy & Cheese",
    ingredients: [
      "milk", "butter", "cream", "yogurt", "cheddar cheese",
      "mozzarella", "parmesan", "feta", "cream cheese",
      "sour cream", "heavy cream",
    ],
  },
  {
    name: "Herbs & Spices",
    ingredients: [
      "basil", "parsley", "cilantro", "rosemary", "thyme", "oregano",
      "cumin", "paprika", "chili powder", "turmeric", "ginger",
      "cinnamon", "coriander", "cayenne", "bay leaves",
    ],
  },
  {
    name: "Sauces & Condiments",
    ingredients: [
      "olive oil", "soy sauce", "vinegar", "tomato sauce", "hot sauce",
      "worcestershire sauce", "fish sauce", "oyster sauce",
      "ketchup", "mustard", "mayonnaise", "tahini",
    ],
  },
  {
    name: "Pantry Staples",
    ingredients: [
      "sugar", "salt", "pepper", "honey", "olive oil", "vegetable oil",
      "baking powder", "baking soda", "cornstarch", "breadcrumbs",
      "chicken broth", "beef broth", "coconut milk", "tomato paste",
    ],
  },
  {
    name: "Baking & Desserts",
    ingredients: [
      "chocolate", "cocoa powder", "vanilla extract", "brown sugar",
      "powdered sugar", "maple syrup", "condensed milk", "golden syrup",
      "butter", "eggs", "flour", "baking powder", "cream cheese",
      "whipped cream", "almond flour", "hazelnuts", "walnuts", "pecans",
      "raisins", "dried cranberries", "caramel", "peanut butter",
    ],
  },
];

// --- Routes ---

/**
 * GET /api/recipes/ingredients/list
 * Returns hardcoded ingredient categories for browsing.
 */
recipesRouter.get("/ingredients/list", (c) => {
  return c.json({
    data: {
      categories: INGREDIENT_CATEGORIES,
    },
  });
});

/**
 * GET /api/recipes/search?ingredients=chicken,rice,garlic
 * Searches TheMealDB for recipes matching the given ingredients.
 * Returns recipes sorted by number of matching ingredients (most first).
 */
recipesRouter.get(
  "/search",
  zValidator("query", SearchIngredientsQuerySchema),
  async (c) => {
    const { ingredients: rawIngredients, cuisines, dietary, nameContains, cookingMethod, avoidAllergens } = c.req.valid("query");

    const cuisineList = cuisines ? cuisines.split(",").map((s) => s.trim()).filter(Boolean) : [];
    const dietaryList = dietary ? dietary.split(",").map((s) => s.trim()).filter(Boolean) : [];

    // Resolve to TheMealDB area/category names
    const areasToFetch = [...new Set(cuisineList.flatMap((cu) => CUISINE_AREAS[cu] ?? []))];
    const categoriesToFetch = [...new Set(dietaryList.flatMap((d) => DIETARY_CATEGORIES[d] ?? []))];

    const ingredientList = rawIngredients
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (ingredientList.length === 0) {
      return c.json(
        { error: { message: "At least one ingredient is required", code: "INVALID_INPUT" } },
        400
      );
    }

    // Resolve allergen names to the concrete ingredients they map to
    const allergenList = avoidAllergens
      ? avoidAllergens.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const allergenIngredients = [...new Set(allergenList.flatMap((a) => ALLERGEN_INGREDIENTS[a] ?? []))];

    // Fetch meals for each ingredient in parallel, plus area/category ID sets for filters
    // and allergen exclusion sets
    const [results, areaIdSets, categoryIdSets, allergenIdSets] = await Promise.all([
      Promise.all(ingredientList.map((ingredient) => fetchMealsByIngredient(ingredient))),
      Promise.all(areasToFetch.map((area) => fetchMealIdsByArea(area))),
      Promise.all(categoriesToFetch.map((cat) => fetchMealIdsByCategory(cat))),
      Promise.all(allergenIngredients.map((ing) => fetchMealsByIngredient(ing))),
    ]);

    const excludedIds = new Set(allergenIdSets.flatMap((meals) => meals.map((m) => m.idMeal)));

    // Union within each dimension
    const allowedAreaIds = areaIdSets.length > 0
      ? new Set(areaIdSets.flatMap((s) => [...s]))
      : null;
    const allowedCategoryIds = categoryIdSets.length > 0
      ? new Set(categoryIdSets.flatMap((s) => [...s]))
      : null;

    // Count how many ingredients each meal matches
    const mealMatchCount = new Map<
      string,
      { meal: MealDBFilterResult; count: number }
    >();

    for (const meals of results) {
      for (const meal of meals) {
        const existing = mealMatchCount.get(meal.idMeal);
        if (existing) {
          existing.count += 1;
        } else {
          mealMatchCount.set(meal.idMeal, { meal, count: 1 });
        }
      }
    }

    // Sort by match count descending, then by name
    let candidates = Array.from(mealMatchCount.values());

    // Apply cuisine filter (OR within cuisines, AND with other filters)
    if (allowedAreaIds) {
      candidates = candidates.filter(({ meal }) => allowedAreaIds.has(meal.idMeal));
    }
    // Apply dietary/meal type filter
    if (allowedCategoryIds) {
      candidates = candidates.filter(({ meal }) => allowedCategoryIds.has(meal.idMeal));
    }
    // Apply name keyword filter (e.g. "soup", "stew")
    if (nameContains) {
      const keywords = nameContains.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
      candidates = candidates.filter(({ meal }) =>
        keywords.some((kw) => meal.strMeal.toLowerCase().includes(kw))
      );
    }

    // Apply cooking method filter (OR within methods)
    if (cookingMethod) {
      const methods = cookingMethod.split(",").map((s) => s.trim()).filter(Boolean);
      const keywords = methods.flatMap((m) => COOKING_METHOD_KEYWORDS[m] ?? [m]);
      if (keywords.length > 0) {
        candidates = candidates.filter(({ meal }) =>
          keywords.some((kw) => meal.strMeal.toLowerCase().includes(kw))
        );
      }
    }

    // Apply allergen exclusion filter — remove any meal that contains an allergen ingredient
    if (excludedIds.size > 0) {
      candidates = candidates.filter(({ meal }) => !excludedIds.has(meal.idMeal));
    }

    const sorted = candidates.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.meal.strMeal.localeCompare(b.meal.strMeal);
    });

    // Separate recipes that match ALL selected ingredients from partial matches.
    // Exact matches appear first so users immediately see what they can fully make.
    const exactMatches = sorted.filter(({ count }) => count === ingredientList.length);
    const partialMatches = sorted.filter(({ count }) => count < ingredientList.length);
    const ordered = [...exactMatches, ...partialMatches].slice(0, 50);

    // Skip fetching full details here — totalIngredients is loaded in the detail view.
    // This removes the N×API-call bottleneck and allows returning many more results fast.
    const recipes: Recipe[] = ordered.map(({ meal, count }) => ({
      id: meal.idMeal,
      name: meal.strMeal,
      image: meal.strMealThumb,
      matchCount: count,
      totalIngredients: 0,
    }));

    return c.json({ data: recipes });
  }
);

/**
 * GET /api/recipes/:id
 * Returns full details for a single recipe.
 */
recipesRouter.get("/:id", async (c) => {
  const id = c.req.param("id");

  const meal = await fetchMealById(id);

  if (!meal) {
    return c.json(
      { error: { message: "Recipe not found", code: "NOT_FOUND" } },
      404
    );
  }

  const ingredients = parseMealIngredients(meal);

  const tags: string[] = meal.strTags
    ? meal.strTags.split(",").map((t) => t.trim()).filter((t) => t.length > 0)
    : [];

  const recipeDetail: RecipeDetail = {
    id: meal.idMeal,
    name: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory ?? "",
    area: meal.strArea ?? "",
    instructions: meal.strInstructions ?? "",
    ingredients,
    tags,
    youtubeUrl: meal.strYoutube || null,
  };

  return c.json({ data: recipeDetail });
});

export { recipesRouter };
