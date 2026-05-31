import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { IngredientCategory } from "@/types/recipe";

interface IngredientBrowserProps {
  selectedIngredients: string[];
  onToggle: (ingredient: string) => void;
}

export function IngredientBrowser({
  selectedIngredients,
  onToggle,
}: IngredientBrowserProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["ingredients-list"],
    queryFn: () =>
      api.get<{ categories: IngredientCategory[] }>(
        "/api/recipes/ingredients/list"
      ),
  });

  const categories = data?.categories ?? [];

  const toggleCategory = (name: string) => {
    setExpandedCategory((prev) => (prev === name ? null : name));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">
          Loading ingredients...
        </span>
      </div>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="space-y-3"
    >
      <h2 className="font-display text-lg font-semibold text-foreground">
        Browse Ingredients
      </h2>
      <div className="space-y-2">
        {categories.map((category) => {
          const isExpanded = expandedCategory === category.name;
          return (
            <div
              key={category.name}
              className="overflow-hidden rounded-lg border bg-card"
            >
              <button
                onClick={() => toggleCategory(category.name)}
                className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/50"
              >
                <span className="text-sm font-medium text-card-foreground">
                  {category.name}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform duration-200",
                    isExpanded ? "rotate-180" : ""
                  )}
                />
              </button>
              <AnimatePresence>
                {isExpanded ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-wrap gap-2 border-t px-4 py-3">
                      {category.ingredients.map((ingredient) => {
                        const isSelected = selectedIngredients.includes(
                          ingredient.toLowerCase()
                        );
                        return (
                          <Badge
                            key={ingredient}
                            variant={isSelected ? "default" : "outline"}
                            className={cn(
                              "cursor-pointer capitalize transition-all",
                              isSelected
                                ? ""
                                : "hover:bg-primary/10 hover:text-primary"
                            )}
                            onClick={() => onToggle(ingredient.toLowerCase())}
                          >
                            {ingredient}
                          </Badge>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
