import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Loader2, Tag, Bookmark } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSavedRecipes } from "@/hooks/useSavedRecipes";
import { cn } from "@/lib/utils";
import type { RecipeDetail as RecipeDetailType } from "@/types/recipe";

interface RecipeDetailProps {
  recipeId: string | null;
  onClose: () => void;
}

function parseInstructionSteps(instructions: string): string[] {
  // Try splitting by numbered patterns: "1.", "Step 1:", "STEP 1 -", etc.
  const numberedPattern = /(?:^|\n)\s*(?:step\s*)?\d+[\s.:\-–]+/gi;
  const parts = instructions.split(numberedPattern);
  const cleaned = parts
    .map((p) => p.replace(/^[\d\s.:\-–]+/, "").trim())
    .filter((p) => p.length > 0);

  // If we found multiple meaningful parts, use them
  if (cleaned.length > 1) {
    return cleaned;
  }

  // Fall back to splitting by newlines
  return instructions
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\d\s.:\-–]+/, "").trim())
    .filter((line) => line.length > 0);
}

function RecipeDetailContent({ recipeId }: { recipeId: string }) {
  const { data: recipe, isLoading } = useQuery({
    queryKey: ["recipe-detail", recipeId],
    queryFn: () => api.get<RecipeDetailType>(`/api/recipes/${recipeId}`),
    enabled: !!recipeId,
  });
  const { isSaved, saveRecipe, unsaveRecipe } = useSavedRecipes();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Recipe not found.
      </div>
    );
  }

  const saved = isSaved(recipe.id);
  const steps = parseInstructionSteps(recipe.instructions);

  return (
    <ScrollArea className="h-full max-h-[70vh]">
      <div className="space-y-6 pb-4">
        <div className="overflow-hidden rounded-lg">
          <img
            src={recipe.image}
            alt={recipe.name}
            className="aspect-video w-full object-cover"
          />
        </div>

        {recipe.category || recipe.area ? (
          <div className="flex flex-wrap items-center gap-2">
            {recipe.category ? (
              <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                🍽️ {recipe.category}
              </span>
            ) : null}
            {recipe.area ? (
              <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                🌍 {recipe.area}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0" />
          <button
            onClick={() => {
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
            className="flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm font-medium shadow-sm hover:bg-muted transition-colors flex-shrink-0"
            aria-label={saved ? "Unsave recipe" : "Save recipe"}
          >
            <Bookmark
              className={cn(
                "h-4 w-4",
                saved ? "fill-primary text-primary" : "text-muted-foreground"
              )}
            />
            <span className={cn(saved ? "text-primary" : "text-muted-foreground")}>
              {saved ? "Saved" : "Save"}
            </span>
          </button>
        </div>

        {recipe.tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-muted-foreground" />
            {recipe.tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-xs text-muted-foreground"
              >
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}

        <div>
          <h3 className="font-display mb-3 text-base font-semibold text-foreground">
            Ingredients
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {recipe.ingredients.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2"
              >
                <span className="text-sm capitalize text-foreground">
                  {item.ingredient}
                </span>
                <span className="text-sm text-muted-foreground">
                  {item.measure}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display mb-3 text-base font-semibold text-foreground">
            Instructions
          </h3>
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={index} className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {index + 1}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>

        {recipe.youtubeUrl ? (
          <Button variant="outline" className="w-full" asChild>
            <a
              href={recipe.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              Watch on YouTube
            </a>
          </Button>
        ) : null}
      </div>
    </ScrollArea>
  );
}

export function RecipeDetail({ recipeId, onClose }: RecipeDetailProps) {
  const isMobile = useIsMobile();
  const isOpen = recipeId !== null;

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={() => onClose()}>
        <SheetContent side="bottom" className="h-[90vh] rounded-t-xl px-4 pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display text-lg">
              Recipe Details
            </SheetTitle>
            <SheetDescription className="sr-only">
              Full recipe information including ingredients and instructions
            </SheetDescription>
          </SheetHeader>
          {recipeId ? <RecipeDetailContent recipeId={recipeId} /> : null}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-hidden p-6">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Recipe Details
          </DialogTitle>
          <DialogDescription className="sr-only">
            Full recipe information including ingredients and instructions
          </DialogDescription>
        </DialogHeader>
        {recipeId ? <RecipeDetailContent recipeId={recipeId} /> : null}
      </DialogContent>
    </Dialog>
  );
}
