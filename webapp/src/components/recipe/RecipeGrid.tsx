import { motion } from "framer-motion";
import { UtensilsCrossed, CheckCircle2, Bookmark } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Recipe } from "@/types/recipe";
import { useSavedRecipes } from "@/hooks/useSavedRecipes";

interface RecipeGridProps {
  recipes: Recipe[];
  isLoading: boolean;
  onSelect: (id: string) => void;
  totalIngredients: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

export function RecipeGrid({ recipes, isLoading, onSelect, totalIngredients }: RecipeGridProps) {
  const { isSaved, saveRecipe, unsaveRecipe } = useSavedRecipes();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-12 text-center"
      >
        <div className="mb-4 rounded-full bg-muted p-4">
          <UtensilsCrossed className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground">
          No recipes found
        </h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Try adding different ingredients or fewer items to broaden your search.
        </p>
      </motion.div>
    );
  }

  const exactCount = recipes.filter((r) => r.matchCount === totalIngredients).length;

  return (
    <div className="space-y-4">
      {exactCount > 0 ? (
        <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <p className="text-sm text-primary font-medium">
            {exactCount} recipe{exactCount !== 1 ? "s" : ""} use all your ingredients
          </p>
        </div>
      ) : null}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {recipes.map((recipe) => {
          const isExact = recipe.matchCount === totalIngredients;
          const saved = isSaved(recipe.id);
          return (
            <motion.div
              key={recipe.id}
              variants={itemVariants}
              whileHover={{ y: -4, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              onClick={() => onSelect(recipe.id)}
              className={cn(
                "cursor-pointer overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md",
                isExact ? "ring-2 ring-primary/40" : ""
              )}
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  loading="lazy"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (saved) {
                      unsaveRecipe(recipe.id);
                    } else {
                      saveRecipe({
                        id: recipe.id,
                        name: recipe.name,
                        image: recipe.image,
                        savedAt: Date.now(),
                      });
                    }
                  }}
                  className="absolute top-2 left-2 bg-white/90 rounded-full p-1.5 shadow hover:bg-white hover:scale-110 transition-all"
                  aria-label={saved ? "Unsave recipe" : "Save recipe"}
                >
                  <Bookmark
                    className={cn(
                      "h-4 w-4",
                      saved ? "fill-primary text-primary" : "text-foreground"
                    )}
                  />
                </button>
                {isExact ? (
                  <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground shadow">
                    <CheckCircle2 className="h-3 w-3" />
                    All matched
                  </div>
                ) : null}
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-semibold leading-snug text-card-foreground">
                  {recipe.name}
                </h3>
                <div className="mt-2">
                  <div
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                      isExact
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {recipe.matchCount} of {totalIngredients} ingredient{totalIngredients !== 1 ? "s" : ""} matched
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
