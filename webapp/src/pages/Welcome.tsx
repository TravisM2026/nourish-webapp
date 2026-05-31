import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const steps = [
  {
    emoji: "🥕",
    title: "Add Your Ingredients",
    description: "Tell us what's in your fridge, pantry, or kitchen",
  },
  {
    emoji: "🔍",
    title: "Find Matching Recipes",
    description:
      "We search thousands of recipes and rank them by how many ingredients you have",
  },
  {
    emoji: "🍽️",
    title: "Start Cooking!",
    description: "Follow step-by-step instructions and cook something delicious",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative flex-1 flex items-center justify-center bg-gradient-to-br from-primary to-accent overflow-hidden px-4 py-20 md:py-32">
        {/* Subtle background texture */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_20%,white_0%,transparent_60%)]" />
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_80%,white_0%,transparent_55%)]" />

        <motion.div
          className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Floating mascot — uses named variants to avoid array keyframe type issues */}
          <motion.div
            className="mb-8"
            animate="float"
            variants={{
              float: {
                y: -12,
                transition: {
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                },
              },
            }}
          >
            <img
              src="/leafly.png"
              alt="Leafly mascot"
              className="w-24 h-24 md:w-28 md:h-28 object-contain drop-shadow-lg"
            />
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-display text-4xl md:text-6xl font-bold text-green-900 leading-tight mb-4"
          >
            Cook More.
            <br />
            Waste Less.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-green-900/80 mb-10 max-w-md leading-relaxed"
          >
            Discover delicious recipes made from the ingredients you already
            have.
          </motion.p>

          <motion.div variants={itemVariants}>
            <Button
              onClick={() => navigate("/app")}
              size="lg"
              className="bg-white text-primary hover:bg-white/90 font-semibold text-base md:text-lg px-10 py-6 rounded-full shadow-xl transition-all duration-200 hover:shadow-2xl hover:scale-105"
            >
              Get Started
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section className="bg-muted py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-display text-2xl md:text-4xl font-semibold text-center text-primary mb-12"
          >
            How it works
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.12 }}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <span className="text-4xl mb-4">{step.emoji}</span>
                <h3 className="font-display text-lg font-semibold text-primary mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted border-t border-border py-6 px-4">
        <p className="text-center text-xs text-muted-foreground">
          Powered by TheMealDB · Inspired by Project Nourish
        </p>
      </footer>
    </div>
  );
};

export default Welcome;
