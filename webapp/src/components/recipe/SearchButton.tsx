import { motion } from "framer-motion";
import { ChefHat, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SearchButtonProps {
  onClick: () => void;
  disabled: boolean;
  isLoading: boolean;
}

export function SearchButton({ onClick, disabled, isLoading }: SearchButtonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Button
        onClick={onClick}
        disabled={disabled || isLoading}
        size="lg"
        className="w-full text-base font-semibold shadow-md transition-all hover:shadow-lg md:w-auto md:min-w-[220px]"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <ChefHat className="h-5 w-5" />
        )}
        {isLoading ? "Searching..." : "Find Recipes"}
      </Button>
    </motion.div>
  );
}
