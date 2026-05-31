import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Bookmark, Leaf, X } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/recipe/Header";
import { IngredientInput } from "@/components/recipe/IngredientInput";
import { IngredientBrowser } from "@/components/recipe/IngredientBrowser";
import { SearchButton } from "@/components/recipe/SearchButton";
import { RecipeGrid } from "@/components/recipe/RecipeGrid";
import { RecipeDetail } from "@/components/recipe/RecipeDetail";
import { FilterPanel, EMPTY_FILTERS } from "@/components/recipe/FilterPanel";
import { useSavedRecipes } from "@/hooks/useSavedRecipes";
import type { Recipe } from "@/types/recipe";
import type { ActiveFilters } from "@/components/recipe/FilterPanel";

const Index = () => {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [filters, setFilters] = useState<ActiveFilters>(EMPTY_FILTERS);
  const { savedRecipes, unsaveRecipe, clearAll } = useSavedRecipes();

  const searchMutation = useMutation({
    mutationFn: ({ ingredients, activeFilters }: { ingredients: string[]; activeFilters: ActiveFilters }) => {
      const params = new URLSearchParams({ ingredients: ingredients.join(",") });
      if (activeFilters.cuisines.length > 0) params.set("cuisines", activeFilters.cuisines.join(","));
      if (activeFilters.dietary.length > 0) params.set("dietary", activeFilters.dietary.join(","));
      if (activeFilters.nameContains) params.set("nameContains", activeFilters.nameContains);
      if (activeFilters.cookingMethods.length > 0) params.set("cookingMethod", activeFilters.cookingMethods.join(","));
      if (activeFilters.avoidAllergens.length > 0) params.set("avoidAllergens", activeFilters.avoidAllergens.join(","));
      return api.get<Recipe[]>(`/api/recipes/search?${params.toString()}`);
    },
    onSuccess: (data) => {
      setRecipes(data ?? []);
      setHasSearched(true);
    },
  });

  const handleAddIngredient = useCallback((ingredient: string) => {
    setSelectedIngredients((prev) => prev.includes(ingredient) ? prev : [...prev, ingredient]);
  }, []);

  const handleRemoveIngredient = useCallback((ingredient: string) => {
    setSelectedIngredients((prev) => prev.filter((i) => i !== ingredient));
  }, []);

  const handleClearIngredients = useCallback(() => setSelectedIngredients([]), []);

  const handleToggleIngredient = useCallback((ingredient: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingredient) ? prev.filter((i) => i !== ingredient) : [...prev, ingredient]
    );
  }, []);

  const handleSearch = useCallback((activeFilters: ActiveFilters = filters) => {
    if (selectedIngredients.length > 0) {
      searchMutation.mutate({ ingredients: selectedIngredients, activeFilters });
    }
  }, [selectedIngredients, filters, searchMutation]);

  const handleFiltersChange = useCallback((newFilters: ActiveFilters) => {
    setFilters(newFilters);
    if (selectedIngredients.length > 0) {
      searchMutation.mutate({ ingredients: selectedIngredients, activeFilters: newFilters });
    }
  }, [selectedIngredients, searchMutation]);

  const handleSelectRecipe = useCallback((id: string) => setSelectedRecipeId(id), []);
  const handleCloseDetail = useCallback(() => setSelectedRecipeId(null), []);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 pb-16">
        <Link to="/" className="inline-block pt-4 text-sm text-muted-foreground hover:text-foreground transition-colors">
          ← Home
        </Link>
        <Header />

        <Tabs defaultValue="find" className="space-y-6">
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="find">Find Recipes</TabsTrigger>
            <TabsTrigger value="saved" className="gap-2">
              <Bookmark className="h-4 w-4" />
              Saved
              {savedRecipes.length > 0 ? (
                <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {savedRecipes.length}
                </span>
              ) : null}
            </TabsTrigger>
          </TabsList>

          {/* ── Find Recipes Tab ── */}
          <TabsContent value="find" className="space-y-8 mt-0">
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Choose Your Ingredients</h2>
              </div>
              <IngredientInput
                ingredients={selectedIngredients}
                onAdd={handleAddIngredient}
                onRemove={handleRemoveIngredient}
                onClear={handleClearIngredients}
                onSearch={() => handleSearch(filters)}
              />
              <IngredientBrowser selectedIngredients={selectedIngredients} onToggle={handleToggleIngredient} />
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Set Your Preferences</h2>
              </div>
              <FilterPanel filters={filters} onChange={handleFiltersChange} />
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Find Recipes</h2>
              </div>
              <SearchButton
                onClick={() => handleSearch(filters)}
                disabled={selectedIngredients.length === 0}
                isLoading={searchMutation.isPending}
              />
            </section>

            {hasSearched ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-semibold text-foreground">
                    {recipes.length > 0
                      ? `Found ${recipes.length} recipe${recipes.length === 1 ? "" : "s"}`
                      : "Search Results"}
                  </h2>
                </div>
                <RecipeGrid
                  recipes={recipes}
                  isLoading={searchMutation.isPending}
                  onSelect={handleSelectRecipe}
                  totalIngredients={selectedIngredients.length}
                />
              </motion.div>
            ) : null}
          </TabsContent>

          {/* ── Saved Recipes Tab ── */}
          <TabsContent value="saved" className="mt-0">
            {savedRecipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                <Bookmark className="h-10 w-10 text-muted-foreground/30" />
                <p className="text-base font-medium text-muted-foreground">No saved recipes yet</p>
                <p className="text-sm text-muted-foreground/70 max-w-xs">
                  Tap the bookmark icon on any recipe card to save it here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{savedRecipes.length} saved recipe{savedRecipes.length === 1 ? "" : "s"}</p>
                  <button
                    onClick={clearAll}
                    className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {savedRecipes.map((recipe) => (
                    <div
                      key={recipe.id}
                      className="group relative cursor-pointer rounded-lg border bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      onClick={() => handleSelectRecipe(recipe.id)}
                    >
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); unsaveRecipe(recipe.id); }}
                        className="absolute top-1.5 right-1.5 rounded-full bg-white/90 p-1 shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                        aria-label="Remove"
                      >
                        <X className="h-3 w-3 text-foreground" />
                      </button>
                      <div className="px-2.5 py-2">
                        <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">{recipe.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <RecipeDetail recipeId={selectedRecipeId} onClose={handleCloseDetail} />
    </div>
  );
};

export default Index;
