import { Utensils, Globe2, Flame, Coffee, ShieldAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ActiveFilters {
  cuisines: string[];
  dietary: string[];
  nameContains: string;
  cookingMethods: string[];
  avoidAllergens: string[];
}

interface FilterPanelProps {
  filters: ActiveFilters;
  onChange: (filters: ActiveFilters) => void;
}

interface FilterChipDef {
  label: string;
  group: "cuisines" | "dietary" | "nameContains" | "cookingMethods" | "avoidAllergens";
  value: string;
}

interface FilterGroupDef {
  heading: string;
  icon: React.ReactNode;
  chips: FilterChipDef[];
}

const FILTER_GROUPS: FilterGroupDef[] = [
  {
    heading: "Dietary Needs",
    icon: <Utensils className="h-3.5 w-3.5" />,
    chips: [
      { label: "Vegan", group: "dietary", value: "vegan" },
      { label: "Vegetarian", group: "dietary", value: "vegetarian" },
      { label: "Diabetes-Friendly", group: "dietary", value: "diabetesFriendly" },
      { label: "Kid-Friendly", group: "dietary", value: "kidFriendly" },
    ],
  },
  {
    heading: "Avoid Allergens",
    icon: <ShieldAlert className="h-3.5 w-3.5" />,
    chips: [
      { label: "Gluten-Free", group: "avoidAllergens", value: "gluten" },
      { label: "Dairy-Free", group: "avoidAllergens", value: "dairy" },
      { label: "Egg-Free", group: "avoidAllergens", value: "eggs" },
      { label: "Nut-Free", group: "avoidAllergens", value: "nuts" },
      { label: "Shellfish-Free", group: "avoidAllergens", value: "shellfish" },
      { label: "Fish-Free", group: "avoidAllergens", value: "fish" },
      { label: "Soy-Free", group: "avoidAllergens", value: "soy" },
      { label: "Sesame-Free", group: "avoidAllergens", value: "sesame" },
    ],
  },
  {
    heading: "Cuisine & Flavor",
    icon: <Globe2 className="h-3.5 w-3.5" />,
    chips: [
      { label: "Latino Flavors", group: "cuisines", value: "latino" },
      { label: "Asian Flavors", group: "cuisines", value: "asian" },
      { label: "Soul Food", group: "cuisines", value: "soulFood" },
    ],
  },
  {
    heading: "Cooking Method",
    icon: <Flame className="h-3.5 w-3.5" />,
    chips: [
      { label: "Baked / Roasted", group: "cookingMethods", value: "baked" },
      { label: "Boiled / Steamed", group: "cookingMethods", value: "boiled" },
      { label: "Stir-Fry", group: "cookingMethods", value: "stirFry" },
      { label: "Grilled", group: "cookingMethods", value: "grilled" },
      { label: "Salads & Raw", group: "cookingMethods", value: "raw" },
    ],
  },
  {
    heading: "Meal Type",
    icon: <Coffee className="h-3.5 w-3.5" />,
    chips: [
      { label: "Soups & Stews", group: "nameContains", value: "soup" },
      { label: "Desserts", group: "dietary", value: "dessert" },
      { label: "Breakfast", group: "dietary", value: "breakfast" },
    ],
  },
];

export const EMPTY_FILTERS: ActiveFilters = {
  cuisines: [],
  dietary: [],
  nameContains: "",
  cookingMethods: [],
  avoidAllergens: [],
};

function countActiveFilters(filters: ActiveFilters): number {
  return (
    filters.cuisines.length +
    filters.dietary.length +
    (filters.nameContains ? 1 : 0) +
    filters.cookingMethods.length +
    filters.avoidAllergens.length
  );
}

function isChipActive(chip: FilterChipDef, filters: ActiveFilters): boolean {
  if (chip.group === "cuisines") return filters.cuisines.includes(chip.value);
  if (chip.group === "dietary") return filters.dietary.includes(chip.value);
  if (chip.group === "nameContains") return filters.nameContains === chip.value;
  if (chip.group === "cookingMethods") return filters.cookingMethods.includes(chip.value);
  if (chip.group === "avoidAllergens") return filters.avoidAllergens.includes(chip.value);
  return false;
}

function toggleChip(chip: FilterChipDef, filters: ActiveFilters): ActiveFilters {
  if (chip.group === "cuisines") {
    const active = filters.cuisines.includes(chip.value);
    return { ...filters, cuisines: active ? filters.cuisines.filter((v) => v !== chip.value) : [...filters.cuisines, chip.value] };
  }
  if (chip.group === "dietary") {
    const active = filters.dietary.includes(chip.value);
    return { ...filters, dietary: active ? filters.dietary.filter((v) => v !== chip.value) : [...filters.dietary, chip.value] };
  }
  if (chip.group === "nameContains") {
    return { ...filters, nameContains: filters.nameContains === chip.value ? "" : chip.value };
  }
  if (chip.group === "cookingMethods") {
    const active = filters.cookingMethods.includes(chip.value);
    return { ...filters, cookingMethods: active ? filters.cookingMethods.filter((v) => v !== chip.value) : [...filters.cookingMethods, chip.value] };
  }
  if (chip.group === "avoidAllergens") {
    const active = filters.avoidAllergens.includes(chip.value);
    return { ...filters, avoidAllergens: active ? filters.avoidAllergens.filter((v) => v !== chip.value) : [...filters.avoidAllergens, chip.value] };
  }
  return filters;
}

function groupActiveCount(group: FilterGroupDef, filters: ActiveFilters): number {
  return group.chips.filter((chip) => isChipActive(chip, filters)).length;
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const totalActive = countActiveFilters(filters);

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      {totalActive > 0 ? (
        <div className="flex items-center justify-between border-b px-4 py-2 bg-primary/5">
          <span className="text-xs font-medium text-primary">
            {totalActive} filter{totalActive === 1 ? "" : "s"} active
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
          >
            <X className="h-3 w-3" />
            Clear all
          </Button>
        </div>
      ) : null}

      <div className="divide-y">
        {FILTER_GROUPS.map((group) => {
          const activeCount = groupActiveCount(group, filters);
          return (
            <div key={group.heading} className="px-4 py-3 space-y-2">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">{group.icon}</span>
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group.heading}
                </span>
                {activeCount > 0 ? (
                  <span className="ml-auto flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {activeCount}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.chips.map((chip) => {
                  const active = isChipActive(chip, filters);
                  return (
                    <button
                      key={chip.value}
                      type="button"
                      onClick={() => onChange(toggleChip(chip, filters))}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                      )}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
