# Nourish Kitchen - Recipe Finder

Find recipes based on the ingredients you already have in your kitchen.

## Features

- **Ingredient Search**: Type in ingredients you have and find matching recipes
- **Browse Ingredients**: Browse common ingredients organized by category (Proteins, Vegetables, Grains, Dairy, Pantry)
- **Smart Matching**: Recipes are ranked by how many of your ingredients they use
- **Recipe Details**: View full recipe instructions, ingredient lists, and cooking videos
- **Responsive Design**: Works on both desktop and mobile

## Tech Stack

### Frontend (webapp/)
- React 18 with TypeScript
- Vite dev server (port 8000)
- Tailwind CSS with shadcn/ui components
- Framer Motion for animations
- React Query for data fetching
- Varela Round + Playfair Display fonts
- Green color theme inspired by Project Nourish

### Backend (backend/)
- Bun runtime with Hono framework
- TheMealDB API integration for recipe data
- Zod validation for API contracts
- Endpoints:
  - `GET /api/recipes/search?ingredients=...` - Search recipes by ingredients
  - `GET /api/recipes/:id` - Get full recipe details
  - `GET /api/recipes/ingredients/list` - Browse ingredient categories

## Design

The app uses a green color scheme inspired by Project Nourish, featuring:
- Olive green primary color (#92aa5c)
- Light green accents and cards
- Leafly mascot character
- Varela Round body font and Playfair Display headings
