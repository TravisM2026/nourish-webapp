import { motion } from "framer-motion";
import { Leaf } from "lucide-react";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center gap-3 py-6"
    >
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
        className="flex-shrink-0"
      >
        <img
          src="/leafly.png"
          alt="Leafly mascot"
          className="h-10 w-10 object-contain"
        />
      </motion.div>
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            Nourish Kitchen
          </h1>
          <Leaf className="h-5 w-5 text-primary" />
        </div>
        <p className="text-sm text-muted-foreground">
          Find recipes with what you have
        </p>
      </div>
    </motion.header>
  );
}
