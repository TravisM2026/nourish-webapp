import { useState } from "react";
import { Bookmark, ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSavedRecipes } from "@/hooks/useSavedRecipes";

interface SavedRecipesProps {
  onSelect: (id: string) => void;
}

export function SavedRecipes({ onSelect }: SavedRecipesProps) {
  const { savedRecipes, unsaveRecipe, clearAll } = useSavedRecipes();
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      <div className="flex items-center gap-2 px-4 py-3">
        <Bookmark className="h-4 w-4 text-primary" />
        <span className="font-medium text-sm text-foreground flex-1">
          Saved Recipes ({savedRecipes.length})
        </span>
        {savedRecipes.length > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              clearAll();
            }}
          >
            Clear all
          </Button>
        ) : null}
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className="rounded p-0.5 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={isExpanded ? "Collapse saved recipes" : "Expand saved recipes"}
        >
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {isExpanded ? (
        <div className="px-4 pb-4">
          {savedRecipes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
              <Bookmark className="h-6 w-6 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground max-w-xs">
                No saved recipes yet. Click the bookmark on any recipe to save it for later.
              </p>
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {savedRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="relative flex-shrink-0 w-[140px] cursor-pointer rounded-md border bg-background shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
                  onClick={() => onSelect(recipe.id)}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={recipe.image}
                      alt={recipe.name}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      loading="lazy"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        unsaveRecipe(recipe.id);
                      }}
                      className="absolute top-1 right-1 rounded-full bg-white/90 p-0.5 shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                      aria-label="Remove from saved"
                    >
                      <X className="h-3 w-3 text-foreground" />
                    </button>
                  </div>
                  <div className="px-2 py-1.5">
                    <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">
                      {recipe.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
