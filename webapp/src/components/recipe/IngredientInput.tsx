import { useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface IngredientInputProps {
  ingredients: string[];
  onAdd: (ingredient: string) => void;
  onRemove: (ingredient: string) => void;
  onClear: () => void;
  onSearch: () => void;
}

export function IngredientInput({
  ingredients,
  onAdd,
  onRemove,
  onClear,
  onSearch,
}: IngredientInputProps) {
  const [value, setValue] = useState<string>("");

  const handleAdd = () => {
    const trimmed = value.trim().toLowerCase();
    if (trimmed && !ingredients.includes(trimmed)) {
      onAdd(trimmed);
      setValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (value.trim()) {
        handleAdd();
      } else if (ingredients.length > 0) {
        onSearch();
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="space-y-3"
    >
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type an ingredient (e.g. chicken, garlic)..."
            className="pl-10 ring-primary/30 focus-visible:ring-primary/50"
          />
        </div>
        <Button
          onClick={handleAdd}
          disabled={!value.trim()}
          variant="secondary"
          size="icon"
          className="flex-shrink-0"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {ingredients.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <AnimatePresence mode="popLayout">
            {ingredients.map((ingredient) => (
              <motion.div
                key={ingredient}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                layout
              >
                <Badge
                  variant="default"
                  className="cursor-pointer gap-1 py-1 pl-3 pr-2 text-sm capitalize"
                  onClick={() => onRemove(ingredient)}
                >
                  {ingredient}
                  <X className="h-3 w-3" />
                </Badge>
              </motion.div>
            ))}
          </AnimatePresence>
          <Button
            onClick={onClear}
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground hover:text-destructive"
          >
            Clear all
          </Button>
        </div>
      ) : null}
    </motion.div>
  );
}
