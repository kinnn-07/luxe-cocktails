// Express server for Cocktail Explorer
import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3002;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

// Helper: Clean ingredients
function extractIngredients(drink) {
  const ingredients = [];
  for (let i = 1; i <= 15; i++) {
    const ing = drink[`strIngredient${i}`];
    const measure = drink[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredients.push(measure ? `${measure.trim()} ${ing.trim()}` : ing.trim());
    }
  }
  return ingredients;
}

// Helper: Format drink data
function formatDrink(drink) {
  return {
    name: drink.strDrink,
    image: drink.strDrinkThumb,
    category: drink.strCategory,
    alcoholic: drink.strAlcoholic,
    ingredients: extractIngredients(drink),
    instructions: drink.strInstructions
  };
}

// Random cocktail route
app.get('/api/cocktail', async (req, res) => {
  try {
    const response = await axios.get('https://www.thecocktaildb.com/api/json/v1/1/random.php');
    const drink = response.data.drinks[0];
    res.json(formatDrink(drink));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch cocktail. Please try again.' });
  }
});

// Search by name
app.get('/api/search/name/:query', async (req, res) => {
  try {
    const query = req.params.query.trim();
    if (!query) return res.json({ drinks: [] });
    const response = await axios.get(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
    const drinks = response.data.drinks || [];
    const formatted = drinks.map(formatDrink);
    res.json({ drinks: formatted });
  } catch (error) {
    res.json({ drinks: [] });
  }
});

// Search by ingredient
app.get('/api/search/ingredient/:query', async (req, res) => {
  try {
    const query = req.params.query.trim();
    if (!query) return res.json({ drinks: [] });
    const response = await axios.get(`https://www.thecocktaildb.com/api/json/v1/1/search.php?i=${encodeURIComponent(query)}`);
    const drinks = response.data.drinks || [];
    const formatted = drinks.map(formatDrink);
    res.json({ drinks: formatted });
  } catch (error) {
    res.json({ drinks: [] });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
