// ========== CLOUD SYNC (Firebase) ==========
// To enable cross-device persistence:
// 1. Create a free Firebase project at https://console.firebase.google.com
// 2. Enable Firestore Database (start in test mode)
// 3. Add a Web app and copy the config below
// 4. Paste your config into FIREBASE_CONFIG

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCn1G5rMXXhHL-UhBOEntQRxPTCnkyhP_o",
  authDomain: "recipe-storage-c45b4.firebaseapp.com",
  projectId: "recipe-storage-c45b4",
  storageBucket: "recipe-storage-c45b4.firebasestorage.app",
  messagingSenderId: "916231265917",
  appId: "1:916231265917:web:e6ed2a940c54942ab49b14",
  measurementId: "G-N93155S4LD"
};

let db = null;
let cloudEnabled = false;

async function initCloud() {
  if (!FIREBASE_CONFIG) return;
  try {
    // Load Firebase dynamically
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
    const { getFirestore, doc, setDoc, getDoc, onSnapshot } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    
    const app = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);
    cloudEnabled = true;
    
    // Listen for real-time updates
    onSnapshot(doc(db, 'recipes', 'collection'), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.recipes) {
          recipes = data.recipes;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
          renderFilters();
          renderRecipes();
        }
      }
    });
    console.log('Cloud sync enabled');
  } catch (e) {
    console.warn('Cloud sync failed:', e);
  }
}

async function saveToCloud() {
  if (!cloudEnabled || !db) return;
  try {
    const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    await setDoc(doc(db, 'recipes', 'collection'), { recipes, updatedAt: Date.now() });
  } catch (e) {
    console.warn('Cloud save failed:', e);
  }
}
const STORAGE_KEY = 'recipeBookData';
const PANTRY_KEY = 'recipeBookPantry';

let recipes = [];
let pantry = [];
let currentFilters = { category: null, tags: [], search: '' };
let editingId = null;
let currentPhoto = null;
let viewingId = null;

// Sample recipes for first load
const sampleRecipes = [
  {
    "title": "Buttermilk Waffles",
    "category": "Breakfast",
    "tags": [],
    "servings": 4,
    "calories": 539,
    "source": "",
    "prepTime": "",
    "cookTime": "",
    "ingredients": [
      {
        "quantity": "2",
        "unit": "c",
        "ingredient": "AP flour",
        "substitution": ""
      },
      {
        "quantity": "2",
        "unit": "T",
        "ingredient": "sugar",
        "substitution": ""
      },
      {
        "quantity": "2",
        "unit": "t",
        "ingredient": "baking powder",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "t",
        "ingredient": "baking soda",
        "substitution": ""
      },
      {
        "quantity": "1/2",
        "unit": "t",
        "ingredient": "salt",
        "substitution": ""
      },
      {
        "quantity": "2",
        "unit": "c",
        "ingredient": "low-fat buttermilk",
        "substitution": ""
      },
      {
        "quantity": "1/2",
        "unit": "c",
        "ingredient": "(1 stick) unsalted butter, melted",
        "substitution": ""
      },
      {
        "quantity": "2",
        "unit": "large",
        "ingredient": "eggs",
        "substitution": ""
      },
      {
        "quantity": "",
        "unit": "",
        "ingredient": "oil spray, for waffle iron",
        "substitution": ""
      }
    ],
    "instructions": "1. Preheat oven to 275F; set a rack on a rimmed baking sheet and place in oven\n2. In medium bowl, whisk together flour, sugar, baking powder, baking soda, and salt. In a large bowl, whisk together buttermilk, butter, and eggs. Add flour mixture and mix just until batter is combined\n3. Add paprika and cumin and cook, stirring, until fragrant, ~30 sec. Immediately add tomatoes and stir to combine. Reduce heat to a bare simmer and simmer ~10 minutes, then season to taste with salt and pepper and stir in half of cilantro or parsley\n4. Heat waffle iron per manufacturer's instructions and spray w/ oil. Pour ~1/2 cup batter onto iron, and cook until waffles are golden brown and crisp, ~3-5 min. Transfer to rack in oven to keep warm; repeat w/ remaining batter",
    "notes": "Special equipment: Waffle iron",
    "photo": "",
    "specialEquipment": [
      "Waffle iron"
    ],
    "id": "imp-1",
    "calorieTracking": false,
    "createdAt": 0
  },
  {
    "title": "Pancakes",
    "category": "Breakfast",
    "tags": [
      "dessert"
    ],
    "servings": 2,
    "calories": 254,
    "source": "",
    "prepTime": "",
    "cookTime": "",
    "ingredients": [
      {
        "quantity": "1",
        "unit": "eg",
        "ingredient": "g",
        "substitution": ""
      },
      {
        "quantity": "180",
        "unit": "ml",
        "ingredient": "(3/4 c) Greek yogurt",
        "substitution": ""
      },
      {
        "quantity": "1-2",
        "unit": "T",
        "ingredient": "maple syrup",
        "substitution": ""
      },
      {
        "quantity": "1/2",
        "unit": "t",
        "ingredient": "vanilla extract",
        "substitution": ""
      },
      {
        "quantity": "1/2",
        "unit": "c",
        "ingredient": "AP flour",
        "substitution": ""
      },
      {
        "quantity": "1.5",
        "unit": "t",
        "ingredient": "baking powder",
        "substitution": ""
      }
    ],
    "instructions": "1. Mix wet ingredients together\n2. Add dry ingredients and stir until combined (add a couple tbsps more yogurt if batter seems too thick)\n3. Cook on a non-stick skillet for a few min on each side",
    "notes": "",
    "photo": "",
    "specialEquipment": [],
    "id": "imp-2",
    "calorieTracking": false,
    "createdAt": 0
  },
  {
    "title": "Shakshuka",
    "category": "Breakfast",
    "tags": [],
    "servings": 3,
    "calories": 375,
    "source": "",
    "prepTime": "",
    "cookTime": "",
    "ingredients": [
      {
        "quantity": "3",
        "unit": "T",
        "ingredient": "(45ml) EVOO",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "medium",
        "ingredient": "onion, thinly sliced",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "large",
        "ingredient": "red bell pepper",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "fresh",
        "ingredient": "small jalapeno (stems, seeds, and ribs removed), thinly sliced",
        "substitution": ""
      },
      {
        "quantity": "2-3",
        "unit": "cloves",
        "ingredient": "garlic, thinly sliced",
        "substitution": ""
      },
      {
        "quantity": "1.5",
        "unit": "T",
        "ingredient": "(15g) sweet Hungarian paprika",
        "substitution": ""
      },
      {
        "quantity": "2",
        "unit": "t",
        "ingredient": "(8g) ground cumin",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "",
        "ingredient": "28oz (800g) can whole peeled tomatoes, crushed by hand",
        "substitution": ""
      },
      {
        "quantity": "6",
        "unit": "egg",
        "ingredient": "s",
        "substitution": ""
      },
      {
        "quantity": "",
        "unit": "",
        "ingredient": "kosher salt and freshly ground black pepper",
        "substitution": ""
      },
      {
        "quantity": "",
        "unit": "",
        "ingredient": "large handful minced cilantro",
        "substitution": ""
      }
    ],
    "instructions": "Note: Crush tomatoes by transfering w/ large bowl and squeezing with fingers to create a chunky puree or use pastry blender\n1. Heat olive oil in a large, deep skillet or straight-sided saut\u00e9 pan over high heat until shimmering. Add onion, red pepper, and chile and spread into an even layer. Cook without moving, until bottom veg are deeply browned and beginning to char in spots, ~6 min. Stir and repeat.\n2. Continue to cook until vegetables are fully softened and spottily charred, ~4 min. Add garlic and cook, stirring, until softened and fragrant, about 30 sec. Add paprika and cumin and cook, stirring, until fragrant, ~30 sec\n3. Add paprika and cumin and cook, stirring, until fragrant, ~30 sec. Immediately add tomatoes and stir to combine. Reduce heat to a bare simmer and simmer ~10 minutes, then season to taste with salt and pepper and stir in half of cilantro or parsley\n4. Using a large spoon, make a well near perimeter of pan and break an egg directly into it. Spoon a little sauce over edges of egg white to partially submerge and contain it, leaving yolk exposed. Repeat w/ remaining 5 eggs, working around the pan as you go\n5. Season eggs w/ a little salt, cover, reduce heat to lowest setting, and cook until egg whites are barely set and yolks are still runny, ~5-8 min\n6. Sprinkle w/ remaining cilantro. Serve w/ crusty bread",
    "notes": "Special equipment: Deep 10\" cast iron skillet w/ lid",
    "photo": "",
    "specialEquipment": [
      "Deep 10\" cast iron skillet w/ lid"
    ],
    "id": "imp-4",
    "calorieTracking": false,
    "createdAt": 0
  },
  {
    "title": "Chewy Brownies",
    "category": "Baking",
    "tags": [
      "dessert"
    ],
    "servings": 4,
    "calories": 309,
    "source": "From Benjamin the Baker",
    "prepTime": "",
    "cookTime": "",
    "ingredients": [
      {
        "quantity": "284",
        "unit": "g",
        "ingredient": "(10 oz) unsalted butter",
        "substitution": ""
      },
      {
        "quantity": "450",
        "unit": "g",
        "ingredient": "(2.25 c) superfine sugar*",
        "substitution": ""
      },
      {
        "quantity": "105",
        "unit": "g",
        "ingredient": "(1.25 c) Dutch-processed cocoa powder",
        "substitution": ""
      },
      {
        "quantity": "16",
        "unit": "g",
        "ingredient": "(2 T) toasted milk powder",
        "substitution": ""
      },
      {
        "quantity": "4",
        "unit": "large",
        "ingredient": "eggs",
        "substitution": ""
      },
      {
        "quantity": "2",
        "unit": "egg",
        "ingredient": "yolks",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "T",
        "ingredient": "vanilla extract",
        "substitution": ""
      },
      {
        "quantity": "140",
        "unit": "g",
        "ingredient": "(1 c) AP flour",
        "substitution": ""
      },
      {
        "quantity": "1",
        "unit": "t",
        "ingredient": "table salt",
        "substitution": ""
      },
      {
        "quantity": "227",
        "unit": "g",
        "ingredient": "(8 oz) chocolate chips",
        "substitution": ""
      },
      {
        "quantity": "",
        "unit": "",
        "ingredient": "*superfine sugar helps ensure sugar dissolves to get that shiny crackly top",
        "substitution": ""
      }
    ],
    "instructions": "1. Heat butter over medium heat until it just comes to a boil. Remove from heat and immediately add sugar, cocoa powder, chocolate, and milk powder. Mix together until combined. Let cool for 5 min\n2. In a small bowl, whisk together eggs, yolks, and vanilla. Slowly add eggs to cocoa mixture\n3. Add flour and salt and mix just until combined. Finish by mixing in chocolate chips\n4. Spread into 9x13\" pan that's been prepped w/ nonstick spray and a sheet of parchment paper on bottom\n5. Bake at 350F for ~25-30 min or until toothpick inserted in center comes out w/ streaks of thick batter (shouldn't come out clean or fully coated w/ shiny, wet batter)",
    "notes": "",
    "photo": "",
    "specialEquipment": [],
    "id": "imp-110",
    "calorieTracking": false,
    "createdAt": 0
  },
  {
    "id": "photo-1",
    "title": "Hot Cross Cruffin",
    "category": "Pastry",
    "tags": [
      "lune",
      "easter",
      "cruffin",
      "pastry"
    ],
    "servings": 6,
    "calories": null,
    "calorieTracking": false,
    "source": "Lune",
    "prepTime": "",
    "cookTime": "",
    "ingredients": [
      {
        "quantity": "6",
        "unit": "",
        "ingredient": "proven and unbaked cruffins",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "160",
        "unit": "g",
        "ingredient": "plain (all-purpose) flour",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "2",
        "unit": "g",
        "ingredient": "baking powder",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "2",
        "unit": "g",
        "ingredient": "salt",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "2",
        "unit": "g",
        "ingredient": "sugar",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "160",
        "unit": "g",
        "ingredient": "water",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "30",
        "unit": "g",
        "ingredient": "oil",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "120",
        "unit": "g",
        "ingredient": "caster (superfine) sugar",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "120",
        "unit": "g",
        "ingredient": "water",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "300",
        "unit": "g",
        "ingredient": "milk",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "\u00bd",
        "unit": "",
        "ingredient": "vanilla pod, seeds scraped",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "\u00bc",
        "unit": "tsp",
        "ingredient": "ground cinnamon",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "\u00bc",
        "unit": "tsp",
        "ingredient": "star anise",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "\u00bc",
        "unit": "tsp",
        "ingredient": "mixed spice",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "pinch",
        "ingredient": "nutmeg",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "50",
        "unit": "g",
        "ingredient": "caster (superfine) sugar",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "4",
        "unit": "",
        "ingredient": "egg yolks",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "10",
        "unit": "g",
        "ingredient": "plain (all-purpose) flour",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "10",
        "unit": "g",
        "ingredient": "cornflour (cornstarch)",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "pinch",
        "ingredient": "salt",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "35",
        "unit": "g",
        "ingredient": "sultanas",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "30",
        "unit": "g",
        "ingredient": "mixed peel",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "",
        "ingredient": "lemon zest",
        "substitution": "",
        "calories": null
      }
    ],
    "instructions": "Prepare spiced fruit custard a day in advance: Infuse milk with vanilla and spices. Whisk sugar and yolks, add flours, temper with milk, cook until thick, fold in sultanas, mixed peel and lemon zest. Chill.\n\nMake flour paste for the cross: Mix flour, baking powder, salt, sugar, water and oil until combined. Pipe crosses on egg-washed cruffins.\n\nBake at 210\u00b0C fan (410\u00b0F) for 5 min, then 160\u00b0C fan (320\u00b0F) for 15 min, then finish at 210\u00b0C for 6 min until deep golden.\n\nBrush with glaze (boiled sugar and water). Cool. Fill from the bottom with spiced fruit custard.",
    "notes": "From Lune. Starts with proven, egg-washed cruffins. Special equipment: piping bag, springform or cruffin tins.",
    "photo": "",
    "createdAt": 0
  },
  {
    "id": "photo-2",
    "title": "Tomato Chutney",
    "category": "Preserves",
    "tags": [
      "chutney",
      "preserve",
      "condiment"
    ],
    "servings": 1,
    "calories": null,
    "calorieTracking": false,
    "source": "Cookbook",
    "prepTime": "15 min",
    "cookTime": "30-35 min",
    "ingredients": [
      {
        "quantity": "900",
        "unit": "g",
        "ingredient": "ripe tomatoes",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "240",
        "unit": "g",
        "ingredient": "caster (superfine) sugar",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "18",
        "unit": "g",
        "ingredient": "fresh lemon juice",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1\u00bd",
        "unit": "tsp",
        "ingredient": "ground ginger",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "tsp",
        "ingredient": "ground cumin",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "tsp",
        "ingredient": "ground cloves",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1\u00bd",
        "unit": "tsp",
        "ingredient": "ground coriander",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "\u00bd",
        "unit": "tsp",
        "ingredient": "fine sea salt",
        "substitution": "",
        "calories": null
      }
    ],
    "instructions": "Wash and roughly chop tomatoes. Combine with sugar, lemon juice, spices and salt in a large pan. Cook over medium heat, stirring often, until reduced by half (25-30 min). Cool, then store in sterilized jars in the fridge for up to 2 weeks.",
    "notes": "Makes about 600g. Great in sandwiches or with cheese.",
    "photo": "",
    "createdAt": 0
  },
  {
    "id": "photo-3",
    "title": "Lemon Curd",
    "category": "Preserves",
    "tags": [
      "lemon",
      "curd",
      "preserve"
    ],
    "servings": 1,
    "calories": null,
    "calorieTracking": false,
    "source": "Cookbook",
    "prepTime": "15 min + 12 hours setting",
    "cookTime": "10 min",
    "ingredients": [
      {
        "quantity": "2",
        "unit": "",
        "ingredient": "whole eggs",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "",
        "ingredient": "egg yolk",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "170",
        "unit": "g",
        "ingredient": "caster (superfine) sugar",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "g",
        "ingredient": "fine sea salt",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "3",
        "unit": "g",
        "ingredient": "cornflour (cornstarch)",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "110",
        "unit": "g",
        "ingredient": "fresh lemon juice",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "3",
        "unit": "g",
        "ingredient": "grated lemon zest",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "150",
        "unit": "g",
        "ingredient": "unsalted butter, cubed",
        "substitution": "",
        "calories": null
      }
    ],
    "instructions": "Whisk eggs, yolk, sugar, salt and cornflour. Cook over bain marie with lemon juice and zest until thickened (7-9 min). Strain, stir in butter. Chill completely. Store in sterilized jar for up to 2 weeks.",
    "notes": "Makes about 250g. Used in Looni Lemon Cookies and Babka.",
    "photo": "",
    "createdAt": 0
  },
  {
    "id": "photo-4",
    "title": "Hot Honey",
    "category": "Preserves",
    "tags": [
      "honey",
      "spicy",
      "condiment"
    ],
    "servings": 1,
    "calories": null,
    "calorieTracking": false,
    "source": "Cookbook",
    "prepTime": "2 min + cooling",
    "cookTime": "8 min",
    "ingredients": [
      {
        "quantity": "230",
        "unit": "g",
        "ingredient": "runny honey",
        "substitution": "",
        "calories": null
      },
      {
        "quantity": "1",
        "unit": "",
        "ingredient": "red chilli, thinly sliced",
        "substitution": "",
        "calories": null
      }
    ],
    "instructions": "Simmer honey and chilli for 3 minutes. Cool completely. Store at room temperature for up to a month.",
    "notes": "Makes 230g. Drizzle over warm buttered sourdough or use in salad dressings.",
    "photo": "",
    "createdAt": 0
  }
];

// Initialize
function init() {
  loadData();
  initCloud(); // Start cloud sync if configured
  renderFilters();
  renderRecipes();
  setupEventListeners();
}

function loadData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    recipes = JSON.parse(stored);
  } else {
    recipes = sampleRecipes;
    saveData();
  }
  const pantryStored = localStorage.getItem(PANTRY_KEY);
  pantry = pantryStored ? JSON.parse(pantryStored) : [];
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  saveToCloud();
}

function savePantry() {
  localStorage.setItem(PANTRY_KEY, JSON.stringify(pantry));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Rendering
function renderRecipes() {
  const grid = document.getElementById('recipe-grid');
  const empty = document.getElementById('empty-state');
  
  let filtered = recipes.filter(recipe => {
    // Search
    if (currentFilters.search) {
      const search = currentFilters.search.toLowerCase();
      const searchable = [
        recipe.title,
        recipe.source || '',
        recipe.category || '',
        ...(recipe.tags || []),
        ...(recipe.ingredients || []).map(i => i.ingredient)
      ].join(' ').toLowerCase();
      if (!searchable.includes(search)) return false;
    }
    // Category
    if (currentFilters.category && recipe.category !== currentFilters.category) return false;
    // Tags
    if (currentFilters.tags.length > 0) {
      const recipeTags = (recipe.tags || []).map(t => t.toLowerCase());
      if (!currentFilters.tags.every(t => recipeTags.includes(t.toLowerCase()))) return false;
    }
    return true;
  });

  if (filtered.length === 0 && (currentFilters.search || currentFilters.category || currentFilters.tags.length)) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  if (filtered.length === 0) {
    grid.innerHTML = '';
    return;
  }

  grid.innerHTML = filtered.map(recipe => `
    <article class="recipe-card" data-id="${recipe.id}">
      <div class="card-image">
        ${recipe.photo 
          ? `<img src="${recipe.photo}" alt="${escapeHtml(recipe.title)}">` 
          : `<div class="no-photo">No photo</div>`}
      </div>
      <div class="card-body">
        <div class="card-meta-top">
          ${recipe.category ? `<span class="meta-label">${escapeHtml(recipe.category)}</span>` : ''}
          ${recipe.calories ? `<span>${recipe.calories} cal</span>` : ''}
          ${recipe.servings ? `<span>${recipe.servings} servings</span>` : ''}
        </div>
        <h3 class="card-title">${escapeHtml(recipe.title)}</h3>
        ${(recipe.tags || []).length ? `<div class="card-tags">${(recipe.tags || []).slice(0, 2).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
      </div>
    </article>
  `).join('');

  // Add click handlers
  grid.querySelectorAll('.recipe-card').forEach(card => {
    card.addEventListener('click', () => openDetail(card.dataset.id));
  });
}

let categoryTree = [
  { name: "Baking", children: ["Cakes", "Cookies", "Bars", "Breads", "Pastries"] },
  { name: "Cooking", children: ["Breakfast", "Dinner", "Soups", "Pasta & Rice", "Poultry", "Seafood", "Vegetarian"] },
  { name: "Desserts", children: ["Cakes", "Puddings", "Cookies"] },
  { name: "Preserves", children: ["Chutneys", "Curds", "Pickles"] }
];

function renderFilters() {
  const allTags = [...new Set(recipes.flatMap(r => r.tags || []))].sort();

  // Hierarchical categories
  const treeEl = document.getElementById('category-tree');
  treeEl.innerHTML = categoryTree.map(parent => `
    <div class="cat-parent">
      <div class="cat-parent-label" data-parent="${escapeHtml(parent.name)}">
        <span class="expand-icon">+</span> ${escapeHtml(parent.name)}
      </div>
      <div class="cat-children" style="display:none;">
        ${parent.children.map(child => `
          <span class="filter-chip ${currentFilters.category === child ? 'active' : ''}" data-category="${escapeHtml(child)}">${escapeHtml(child)}</span>
        `).join('')}
      </div>
    </div>
  `).join('') || '<p style="color:#adb5bd;font-size:0.85rem;">No categories defined</p>';

  const tagContainer = document.getElementById('tag-filters');
  tagContainer.innerHTML = '<h4>Tags <button id="manage-tags-btn" class="btn small" style="float:right;padding:0.2rem 0.5rem;font-size:0.75rem;">Manage</button></h4>' + 
    (allTags.length ? allTags.map(t => 
      `<span class="filter-chip ${currentFilters.tags.includes(t) ? 'active' : ''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</span>`
    ).join('') : '<p style="color:#adb5bd;font-size:0.85rem;">No tags yet</p>');

  document.getElementById('manage-tags-btn')?.addEventListener('click', openTagManager);
  document.getElementById('manage-categories-btn')?.addEventListener('click', openCategoryManager);

  treeEl.querySelectorAll('.cat-parent-label').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const children = el.nextElementSibling;
      const icon = el.querySelector('.expand-icon');
      const isOpen = children.style.display !== 'none';
      children.style.display = isOpen ? 'none' : 'block';
      icon.textContent = isOpen ? '+' : '–';
    });
  });
  treeEl.querySelectorAll('.filter-chip[data-category]').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      const cat = chip.dataset.category;
      currentFilters.category = currentFilters.category === cat ? null : cat;
      renderFilters();
      renderRecipes();
    });
  });

  tagContainer.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const tag = chip.dataset.tag;
      const idx = currentFilters.tags.indexOf(tag);
      if (idx > -1) currentFilters.tags.splice(idx, 1);
      else currentFilters.tags.push(tag);
      renderFilters();
      renderRecipes();
    });
  });
}

function openCategoryManager() {
  const modal = document.getElementById('manage-modal');
  document.getElementById('manage-title').textContent = 'Manage Categories';
  const content = document.getElementById('manage-content');
  content.innerHTML = `
    <p style="margin-bottom:1rem;color:#4a5568;">Add parent categories and their children. Recipes can use any category name.</p>
    <div id="cat-manager-list"></div>
    <div style="margin-top:1rem;display:flex;gap:0.5rem;">
      <input type="text" id="new-parent" placeholder="New parent category" style="flex:1;padding:0.5rem;border:1px solid #e8e4df;border-radius:8px;">
      <button id="add-parent-btn" class="btn primary">Add Parent</button>
    </div>
  `;
  renderCategoryManager();
  document.getElementById('add-parent-btn').onclick = () => {
    const name = document.getElementById('new-parent').value.trim();
    if (name && !categoryTree.find(c => c.name === name)) {
      categoryTree.push({ name, children: [] });
      renderCategoryManager();
      renderFilters();
    }
  };
  modal.classList.remove('hidden');
}

function renderCategoryManager() {
  const list = document.getElementById('cat-manager-list');
  list.innerHTML = categoryTree.map((p, pi) => `
    <div style="margin-bottom:1rem;padding:0.75rem;background:#faf8f5;border-radius:8px;">
      <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">
        <input type="text" value="${escapeHtml(p.name)}" data-pi="${pi}" class="edit-parent" style="flex:1;padding:0.4rem 0.5rem;border:1px solid #e8e4df;border-radius:6px;font-weight:600;">
        <button class="btn small danger del-parent" data-pi="${pi}">Delete</button>
      </div>
      <div style="margin:0.5rem 0;display:flex;flex-wrap:wrap;gap:0.3rem;">
        ${p.children.map((c, ci) => `<span class="tag">${escapeHtml(c)} <button data-pi="${pi}" data-ci="${ci}" class="del-child" style="border:none;background:none;color:#dc2626;cursor:pointer;">×</button></span>`).join('')}
      </div>
      <div style="display:flex;gap:0.4rem;">
        <input type="text" placeholder="Add child" data-pi="${pi}" class="new-child" style="flex:1;padding:0.35rem 0.5rem;border:1px solid #e8e4df;border-radius:6px;font-size:0.85rem;">
        <button class="btn small add-child-btn" data-pi="${pi}">Add</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.edit-parent').forEach(inp => {
    inp.addEventListener('change', () => {
      const pi = +inp.dataset.pi;
      const newName = inp.value.trim();
      if (newName) categoryTree[pi].name = newName;
      renderFilters();
    });
  });
  list.querySelectorAll('.del-parent').forEach(btn => {
    btn.onclick = () => {
      const pi = +btn.dataset.pi;
      if (confirm('Delete this parent category and all its children?')) {
        categoryTree.splice(pi, 1);
        renderCategoryManager();
        renderFilters();
      }
    };
  });
  list.querySelectorAll('.del-child').forEach(btn => {
    btn.onclick = () => {
      const pi = +btn.dataset.pi, ci = +btn.dataset.ci;
      categoryTree[pi].children.splice(ci, 1);
      renderCategoryManager();
      renderFilters();
    };
  });
  list.querySelectorAll('.add-child-btn').forEach(btn => {
    btn.onclick = () => {
      const pi = +btn.dataset.pi;
      const input = list.querySelector(`.new-child[data-pi="${pi}"]`);
      const name = input.value.trim();
      if (name && !categoryTree[pi].children.includes(name)) {
        categoryTree[pi].children.push(name);
        renderCategoryManager();
        renderFilters();
      }
    };
  });
}

function openTagManager() {
  const modal = document.getElementById('manage-modal');
  document.getElementById('manage-title').textContent = 'Manage Tags';
  const content = document.getElementById('manage-content');
  const allTags = [...new Set(recipes.flatMap(r => r.tags || []))].sort();
  content.innerHTML = `
    <p style="margin-bottom:1rem;color:#4a5568;">Rename a tag to update it across every recipe. Create new tags here (they become available when you edit recipes).</p>
    <div style="margin-bottom:1.5rem;">
      <strong>Rename tag</strong>
      <div style="display:flex;gap:0.5rem;margin-top:0.5rem;">
        <select id="tag-to-rename" style="flex:1;padding:0.5rem;border-radius:8px;border:1px solid #e8e4df;">
          ${allTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
        </select>
        <input type="text" id="new-tag-name" placeholder="New name" style="flex:1;padding:0.5rem;border:1px solid #e8e4df;border-radius:8px;">
        <button id="rename-tag-btn" class="btn primary">Rename</button>
      </div>
    </div>
    <div>
      <strong>Create new tag</strong>
      <div style="display:flex;gap:0.5rem;margin-top:0.5rem;">
        <input type="text" id="create-tag-input" placeholder="New tag name" style="flex:1;padding:0.5rem;border:1px solid #e8e4df;border-radius:8px;">
        <button id="create-tag-btn" class="btn">Create</button>
      </div>
      <p style="font-size:0.85rem;color:#718096;margin-top:0.4rem;">New tags appear in the filter list once used on a recipe.</p>
    </div>
  `;
  document.getElementById('rename-tag-btn').onclick = () => {
    const oldName = document.getElementById('tag-to-rename').value;
    const newName = document.getElementById('new-tag-name').value.trim();
    if (!oldName || !newName || oldName === newName) return;
    recipes.forEach(r => {
      if (r.tags) {
        const idx = r.tags.indexOf(oldName);
        if (idx > -1) r.tags[idx] = newName;
      }
    });
    saveData();
    renderFilters();
    renderRecipes();
    openTagManager();
  };
  document.getElementById('create-tag-btn').onclick = () => {
    const name = document.getElementById('create-tag-input').value.trim();
    if (name) {
      alert(`Tag "${name}" created. It will appear in filters once you assign it to a recipe.`);
      document.getElementById('create-tag-input').value = '';
    }
  };
  modal.classList.remove('hidden');
}

function openDetail(id) {
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;
  viewingId = id;

  const content = document.getElementById('detail-content');
  content.innerHTML = `
    ${recipe.photo ? `<img src="${recipe.photo}" class="detail-photo" alt="${escapeHtml(recipe.title)}">` : ''}
    <h2 style="font-size:1.65rem;margin-bottom:0.75rem;letter-spacing:-0.02em;">${escapeHtml(recipe.title)}</h2>
    <div class="detail-meta">
      ${recipe.category ? `<span><strong>Category:</strong> ${escapeHtml(recipe.category)}</span>` : ''}
      ${recipe.source ? `<span><strong>Source:</strong> ${escapeHtml(recipe.source)}</span>` : ''}
      <span id="detail-calories"><strong>Calories:</strong> ${recipe.calories || '—'} / serving</span>
      <span><strong>Servings:</strong> <input type="number" id="detail-servings" value="${recipe.servings || 4}" min="1" style="width:60px;padding:0.2rem 0.4rem;border:1px solid #e8e4df;border-radius:6px;font-size:0.9rem;"></span>
      ${recipe.prepTime ? `<span><strong>Prep:</strong> ${escapeHtml(recipe.prepTime)}</span>` : ''}
      ${recipe.cookTime ? `<span><strong>Cook:</strong> ${escapeHtml(recipe.cookTime)}</span>` : ''}
    </div>
    ${(recipe.tags || []).length ? `<div style="margin-bottom:1.25rem;display:flex;flex-wrap:wrap;gap:0.4rem;">${recipe.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
    
    ${recipe.specialEquipment && recipe.specialEquipment.length ? `<h3 style="margin:1.25rem 0 0.75rem;font-size:1.15rem;">Special Equipment</h3><p style="color:var(--text-secondary);">${escapeHtml(Array.isArray(recipe.specialEquipment) ? recipe.specialEquipment.join(', ') : recipe.specialEquipment)}</p>` : ''}
    
    <h3 style="margin:1.25rem 0 0.75rem;font-size:1.15rem;">Ingredients</h3>
    <ul class="ingredients-list">
      ${(recipe.ingredients || []).map(ing => `
        <li>
          <span>${ing.quantity || ''} ${ing.unit || ''} ${escapeHtml(ing.ingredient)}</span>
          <span style="display:flex;gap:0.75rem;align-items:center;">
            ${ing.calories ? `<span style="color:#1a6b4a;font-weight:500;">${ing.calories} cal</span>` : ''}
            ${ing.substitution ? `<span class="substitution">sub: ${escapeHtml(ing.substitution)}</span>` : ''}
          </span>
        </li>
      `).join('')}
    </ul>
    
    <h3 style="margin:1.25rem 0 0.75rem;font-size:1.15rem;">Instructions</h3>
    <div class="instructions">${(recipe.instructions || '').split('\n').map(line => line.trim() ? `<p>${escapeHtml(line)}</p>` : '').join('')}</div>
    
    ${recipe.notes ? `<h3 style="margin:1.25rem 0 0.75rem;font-size:1.15rem;">Notes</h3><p style="color:var(--text-secondary);">${escapeHtml(recipe.notes)}</p>` : ''}
  `;

  document.getElementById('detail-modal').classList.remove('hidden');

  // Re-bind edit button for this specific recipe
  const editBtn = document.getElementById('edit-recipe-btn');
  if (editBtn) {
    editBtn.onclick = () => {
      document.getElementById('detail-modal').classList.add('hidden');
      openRecipeForm(id);
    };
  }

  // Servings scaler in detail view
  const detailServings = document.getElementById('detail-servings');
  if (detailServings) {
    detailServings.addEventListener('input', () => {
      const newServings = parseInt(detailServings.value) || 1;
      const baseServings = recipe.servings || 4;
      const scale = newServings / baseServings;
      const baseCals = recipe.calories || 0;
      const scaledCals = Math.round(baseCals * scale);
      const calEl = document.getElementById('detail-calories');
      if (calEl) calEl.innerHTML = `<strong>Calories:</strong> ${scaledCals} / serving (scaled)`;
    });
  }
}

// Form handling
function populateCategoryDropdown(selected = '') {
  const sel = document.getElementById('category');
  if (!sel) return;
  sel.innerHTML = '<option value="">Select category...</option>';
  categoryTree.forEach(parent => {
    const optGroup = document.createElement('optgroup');
    optGroup.label = parent.name;
    parent.children.forEach(child => {
      const opt = document.createElement('option');
      opt.value = child;
      opt.textContent = child;
      if (child === selected) opt.selected = true;
      optGroup.appendChild(opt);
    });
    sel.appendChild(optGroup);
  });
}

function openRecipeForm(id = null) {
  editingId = id;
  const modal = document.getElementById('recipe-modal');
  const title = document.getElementById('modal-title');
  const form = document.getElementById('recipe-form');

  form.reset();
  document.getElementById('ingredients-list').innerHTML = '';
  currentPhoto = null;
  document.getElementById('photo-preview').innerHTML = '';
  document.getElementById('remove-photo-btn').classList.add('hidden');

  const calTracking = document.getElementById('calorie-tracking');
  const equipInput = document.getElementById('special-equipment');

  if (id) {
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return;
    title.textContent = 'Edit Recipe';
    document.getElementById('recipe-id').value = id;
    document.getElementById('title').value = recipe.title || '';
    populateCategoryDropdown(recipe.category || '');
    document.getElementById('servings').value = recipe.servings || 4;
    document.getElementById('calories').value = recipe.calories || '';
    document.getElementById('source').value = recipe.source || '';
    document.getElementById('tags').value = (recipe.tags || []).join(', ');
    document.getElementById('prep-time').value = recipe.prepTime || '';
    document.getElementById('cook-time').value = recipe.cookTime || '';
    document.getElementById('instructions').value = recipe.instructions || '';
    document.getElementById('notes').value = recipe.notes || '';
    if (equipInput) equipInput.value = Array.isArray(recipe.specialEquipment) ? recipe.specialEquipment.join(', ') : (recipe.specialEquipment || '');
    
    const hasCalData = (recipe.ingredients || []).some(ing => ing.calories) || recipe.calories;
    calTracking.checked = hasCalData;
    
    (recipe.ingredients || []).forEach(ing => addIngredientRow(ing));
    if (recipe.photo) {
      currentPhoto = recipe.photo;
      showPhotoPreview(recipe.photo);
    }
  } else {
    title.textContent = 'Add Recipe';
    populateCategoryDropdown();
    calTracking.checked = false;
    if (equipInput) equipInput.value = '';
    addIngredientRow();
  }

  toggleCalorieUI(calTracking.checked);
  modal.classList.remove('hidden');
}

function toggleCalorieUI(enabled) {
  document.querySelectorAll('.ing-cal').forEach(el => {
    el.style.display = enabled ? '' : 'none';
  });
  const calc = document.getElementById('calorie-calc');
  if (calc) calc.style.display = enabled ? '' : 'none';
  // Adjust grid if needed via class
  document.getElementById('ingredients-list').classList.toggle('calorie-mode', enabled);
}

function addIngredientRow(data = {}) {
  const list = document.getElementById('ingredients-list');
  const row = document.createElement('div');
  row.className = 'ingredient-row';
  const calEnabled = document.getElementById('calorie-tracking')?.checked || false;
  row.innerHTML = `
    <input type="text" placeholder="Qty" value="${escapeHtml(data.quantity || '')}" class="ing-qty">
    <input type="text" placeholder="Unit" value="${escapeHtml(data.unit || '')}" class="ing-unit">
    <input type="text" placeholder="Ingredient *" value="${escapeHtml(data.ingredient || '')}" class="ing-name" required>
    <input type="number" placeholder="Cal" value="${data.calories || ''}" class="ing-cal" min="0" step="1" style="display:${calEnabled ? '' : 'none'}">
    <input type="text" placeholder="Substitution" value="${escapeHtml(data.substitution || '')}" class="ing-sub">
    <button type="button" class="remove-ingredient" title="Remove">&times;</button>
  `;
  row.querySelector('.remove-ingredient').addEventListener('click', () => {
    row.remove();
    updateCalorieCalculation();
  });
  row.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', updateCalorieCalculation);
  });
  list.appendChild(row);
  updateCalorieCalculation();
}

function showPhotoPreview(src) {
  const preview = document.getElementById('photo-preview');
  preview.innerHTML = `<img src="${src}" alt="Preview">`;
  document.getElementById('remove-photo-btn').classList.remove('hidden');
}

function collectIngredients() {
  const rows = document.querySelectorAll('.ingredient-row');
  return Array.from(rows).map(row => ({
    quantity: row.querySelector('.ing-qty').value.trim(),
    unit: row.querySelector('.ing-unit').value.trim(),
    ingredient: row.querySelector('.ing-name').value.trim(),
    calories: parseFloat(row.querySelector('.ing-cal').value) || null,
    substitution: row.querySelector('.ing-sub').value.trim()
  })).filter(ing => ing.ingredient);
}

function updateCalorieCalculation() {
  const ingredients = collectIngredients();
  const totalCals = ingredients.reduce((sum, ing) => sum + (ing.calories || 0), 0);
  const servings = parseInt(document.getElementById('servings').value) || 1;
  const perServing = servings > 0 ? Math.round(totalCals / servings) : 0;
  
  let calcEl = document.getElementById('calorie-calc');
  if (!calcEl) {
    calcEl = document.createElement('div');
    calcEl.id = 'calorie-calc';
    calcEl.style.cssText = 'margin: 0.75rem 0; padding: 0.75rem; background: #f0f7f4; border-radius: 8px; font-size: 0.9rem; color: #1a6b4a;';
    const ingredientsLabel = document.querySelector('#ingredients-list').previousElementSibling;
    if (ingredientsLabel) ingredientsLabel.after(calcEl);
  }
  calcEl.innerHTML = totalCals > 0 
    ? `<strong>Calculated:</strong> ${totalCals} total calories &rarr; <strong>${perServing} cal/serving</strong> (${servings} servings)`
    : 'Enter calories for ingredients to auto-calculate total and per serving.';
  
  // Optionally auto-fill the main calories field if empty or if user wants
  const calInput = document.getElementById('calories');
  if (totalCals > 0 && (!calInput.value || calInput.dataset.auto === 'true')) {
    calInput.value = perServing;
    calInput.dataset.auto = 'true';
  }
}

// Call update when servings change
document.addEventListener('DOMContentLoaded', () => {
  const servingsInput = document.getElementById('servings');
  if (servingsInput) {
    servingsInput.addEventListener('input', updateCalorieCalculation);
  }
});

// Pantry
function openPantry() {
  renderPantry();
  document.getElementById('pantry-modal').classList.remove('hidden');
}

function renderPantry() {
  const list = document.getElementById('pantry-list');
  list.innerHTML = pantry.length 
    ? pantry.map((item, idx) => `
        <div class="pantry-item">
          ${escapeHtml(item)}
          <button data-idx="${idx}">&times;</button>
        </div>
      `).join('')
    : '<p style="color:#adb5bd;">No ingredients added yet.</p>';

  list.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      pantry.splice(parseInt(btn.dataset.idx), 1);
      savePantry();
      renderPantry();
      renderMatches();
    });
  });

  renderMatches();
}

function renderMatches() {
  const container = document.getElementById('matching-recipes');
  if (pantry.length === 0) {
    container.innerHTML = '<p style="color:#adb5bd;">Add ingredients to see matches.</p>';
    return;
  }

  const matches = recipes.map(recipe => {
    const ings = (recipe.ingredients || []).map(i => i.ingredient.toLowerCase());
    const matched = pantry.filter(p => ings.some(ing => ing.includes(p.toLowerCase()) || p.toLowerCase().includes(ing)));
    const score = ings.length ? Math.round((matched.length / ings.length) * 100) : 0;
    return { recipe, score, matchedCount: matched.length, total: ings.length };
  }).filter(m => m.score > 0).sort((a, b) => b.score - a.score);

  container.innerHTML = matches.length
    ? matches.map(m => `
        <div class="match-item" data-id="${m.recipe.id}">
          <strong>${escapeHtml(m.recipe.title)}</strong>
          <span class="match-score">${m.score}% match</span>
          <span style="color:#6c757d;font-size:0.85rem;"> (${m.matchedCount}/${m.total} ingredients)</span>
        </div>
      `).join('')
    : '<p>No matching recipes found.</p>';

  container.querySelectorAll('.match-item').forEach(item => {
    item.addEventListener('click', () => {
      document.getElementById('pantry-modal').classList.add('hidden');
      openDetail(item.dataset.id);
    });
  });
}

// Event Listeners
function setupEventListeners() {
  // Search
  document.getElementById('search-input').addEventListener('input', (e) => {
    currentFilters.search = e.target.value;
    renderRecipes();
  });

  // Buttons
  document.getElementById('add-recipe-btn').addEventListener('click', () => openRecipeForm());
  document.getElementById('pantry-btn').addEventListener('click', openPantry);
  document.getElementById('export-btn').addEventListener('click', exportData);
  document.getElementById('export-pdf-btn').addEventListener('click', exportPDF);
  document.getElementById('import-btn').addEventListener('click', () => document.getElementById('import-file').click());
  document.getElementById('import-file').addEventListener('change', importData);

  // Export scope radio buttons
  document.querySelectorAll('input[name="export-scope"]').forEach(r => {
    r.addEventListener('change', () => {
      document.getElementById('export-category-list').style.display = r.value === 'selected' && r.checked ? 'block' : 'none';
    });
  });
  document.getElementById('confirm-export-json').addEventListener('click', () => { pendingExportType = 'json'; doExport(); });
  document.getElementById('confirm-export-pdf').addEventListener('click', () => { pendingExportType = 'pdf'; doExport(); });
  document.getElementById('load-collection-btn').addEventListener('click', loadFullCollection);
  document.getElementById('import-btn').addEventListener('click', () => document.getElementById('import-file').click());
  document.getElementById('import-file').addEventListener('change', importData);
  document.getElementById('clear-filters-btn').addEventListener('click', () => {
    currentFilters = { category: null, tags: [], search: '' };
    document.getElementById('search-input').value = '';
    renderFilters();
    renderRecipes();
  });

  // Form
  document.getElementById('add-ingredient-btn').addEventListener('click', () => addIngredientRow());
  document.getElementById('recipe-form').addEventListener('submit', saveRecipe);
  document.getElementById('calorie-tracking').addEventListener('change', (e) => {
    toggleCalorieUI(e.target.checked);
    if (e.target.checked) updateCalorieCalculation();
  });
  // Also bind click on the slider itself for reliability
  document.querySelector('.toggle')?.addEventListener('click', () => {
    const cb = document.getElementById('calorie-tracking');
    setTimeout(() => toggleCalorieUI(cb.checked), 0);
  });
  document.getElementById('photo').addEventListener('change', handlePhotoUpload);
  document.getElementById('remove-photo-btn').addEventListener('click', () => {
    currentPhoto = null;
    document.getElementById('photo-preview').innerHTML = '';
    document.getElementById('remove-photo-btn').classList.add('hidden');
    document.getElementById('photo').value = '';
  });

  // Detail actions
  document.getElementById('edit-recipe-btn').addEventListener('click', () => {
    document.getElementById('detail-modal').classList.add('hidden');
    openRecipeForm(viewingId);
  });
  document.getElementById('delete-recipe-btn').addEventListener('click', deleteRecipe);

  // Pantry add
  document.getElementById('add-pantry-btn').addEventListener('click', addPantryIngredient);
  document.getElementById('pantry-ingredient').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addPantryIngredient();
  });

  // Close modals - robust event delegation + Escape key
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.close-modal, .cancel-modal');
    if (closeBtn) {
      e.preventDefault();
      e.stopPropagation();
      document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
      return;
    }
    if (e.target.classList.contains('modal')) {
      e.target.classList.add('hidden');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    }
  });
}

function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    alert('Image is large. For best results, use images under 2MB. Larger images may slow down the app due to localStorage limits.');
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    currentPhoto = ev.target.result;
    showPhotoPreview(currentPhoto);
  };
  reader.readAsDataURL(file);
}

function saveRecipe(e) {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  if (!title) return;

  const recipe = {
    id: editingId || generateId(),
    title,
    category: document.getElementById('category').value.trim(),
    tags: document.getElementById('tags').value.split(',').map(t => t.trim()).filter(Boolean),
    servings: parseInt(document.getElementById('servings').value) || 4,
    calories: parseInt(document.getElementById('calories').value) || null,
    calorieTracking: document.getElementById('calorie-tracking').checked,
    source: document.getElementById('source').value.trim(),
    prepTime: document.getElementById('prep-time').value.trim(),
    cookTime: document.getElementById('cook-time').value.trim(),
    ingredients: collectIngredients(),
    instructions: document.getElementById('instructions').value.trim(),
    notes: document.getElementById('notes').value.trim(),
    specialEquipment: document.getElementById('special-equipment')?.value.split(',').map(s => s.trim()).filter(Boolean) || [],
    photo: currentPhoto || '',
    createdAt: editingId ? (recipes.find(r => r.id === editingId)?.createdAt || Date.now()) : Date.now(),
    updatedAt: Date.now()
  };

  if (editingId) {
    const idx = recipes.findIndex(r => r.id === editingId);
    if (idx > -1) recipes[idx] = recipe;
  } else {
    recipes.unshift(recipe);
  }

  saveData();
  document.getElementById('recipe-modal').classList.add('hidden');
  renderFilters();
  renderRecipes();
}

function deleteRecipe() {
  if (!viewingId) return;
  if (confirm('Delete this recipe? This cannot be undone.')) {
    recipes = recipes.filter(r => r.id !== viewingId);
    saveData();
    document.getElementById('detail-modal').classList.add('hidden');
    renderFilters();
    renderRecipes();
  }
}

function addPantryIngredient() {
  const input = document.getElementById('pantry-ingredient');
  const value = input.value.trim();
  if (value && !pantry.includes(value)) {
    pantry.push(value);
    savePantry();
    input.value = '';
    renderPantry();
  }
}

let pendingExportType = null;

function openExportModal(type) {
  pendingExportType = type;
  const modal = document.getElementById('export-modal');
  const list = document.getElementById('export-category-list');
  list.innerHTML = categoryTree.map(parent => `
    <label style="display:block;margin:0.4rem 0;font-weight:500;">
      <input type="checkbox" class="export-parent" data-parent="${escapeHtml(parent.name)}" checked> ${escapeHtml(parent.name)}
    </label>
    ${parent.children.map(child => `
      <label style="display:block;margin:0.2rem 0 0.2rem 1.25rem;font-weight:400;font-size:0.9rem;">
        <input type="checkbox" class="export-child" data-parent="${escapeHtml(parent.name)}" data-child="${escapeHtml(child)}" checked> ${escapeHtml(child)}
      </label>
    `).join('')}
  `).join('');
  list.style.display = 'none';
  document.querySelector('input[name="export-scope"][value="all"]').checked = true;
  modal.classList.remove('hidden');
}

function getSelectedExportRecipes() {
  const scope = document.querySelector('input[name="export-scope"]:checked')?.value;
  if (scope === 'all') return recipes;
  const selected = new Set();
  document.querySelectorAll('.export-child:checked').forEach(cb => selected.add(cb.dataset.child));
  document.querySelectorAll('.export-parent:checked').forEach(cb => selected.add(cb.dataset.parent));
  return recipes.filter(r => selected.has(r.category));
}

function exportData() {
  openExportModal('json');
}

function exportPDF() {
  openExportModal('pdf');
}

function doExport() {
  const toExport = getSelectedExportRecipes();
  if (!toExport.length) { alert('No recipes match the selected categories.'); return; }
  if (pendingExportType === 'json') {
    const data = { recipes: toExport, pantry, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recipe-book-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    const printWindow = window.open('', '_blank');
    const html = `<!DOCTYPE html><html><head><title>Recipe Book</title>
      <style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:2rem;color:#1a1a1a;}
      h1{font-family:Georgia,serif;font-size:2rem;margin-bottom:2rem;}
      .recipe{page-break-inside:avoid;margin-bottom:2.5rem;padding-bottom:1.5rem;border-bottom:1px solid #eee;}
      h2{font-family:Georgia,serif;font-size:1.4rem;margin-bottom:0.5rem;}
      .meta{font-size:0.85rem;color:#666;margin-bottom:0.75rem;}
      ul{margin:0.5rem 0 1rem 1.25rem;}p{margin:0.4rem 0;line-height:1.6;}</style></head><body>
      <h1>Recipe Book</h1>
      ${toExport.map(r => `<div class="recipe"><h2>${escapeHtml(r.title)}</h2>
        <div class="meta">${[r.category, r.servings ? r.servings+' servings':'', r.calories ? r.calories+' cal':''].filter(Boolean).join(' · ')}</div>
        ${r.specialEquipment && r.specialEquipment.length ? `<p><strong>Special Equipment:</strong> ${escapeHtml(Array.isArray(r.specialEquipment)?r.specialEquipment.join(', '):r.specialEquipment)}</p>` : ''}
        <p><strong>Ingredients</strong></p><ul>${(r.ingredients||[]).map(i=>`<li>${i.quantity||''} ${i.unit||''} ${escapeHtml(i.ingredient)}</li>`).join('')}</ul>
        <p><strong>Instructions</strong></p>${(r.instructions||'').split('\n').map(l=>l.trim()?`<p>${escapeHtml(l)}</p>`:'').join('')}
        ${r.notes?`<p><strong>Notes:</strong> ${escapeHtml(r.notes)}</p>`:''}</div>`).join('')}
      </body></html>`;
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 300);
  }
  document.getElementById('export-modal').classList.add('hidden');
}

function loadFullCollection() {
  if (!confirm('Load the full collection of ~200 recipes from the workbooks? This will replace your current recipes.')) return;
  fetch('imported-recipes.json')
    .then(r => r.json())
    .then(data => {
      if (data.recipes && Array.isArray(data.recipes)) {
        recipes = data.recipes;
        saveData();
        renderFilters();
        renderRecipes();
        alert(`Loaded ${recipes.length} recipes!`);
      }
    })
    .catch(() => alert('Could not load collection. Make sure imported-recipes.json is in the same folder.'));
}

function importData(e) {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  let imported = [];
  let processed = 0;

  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target.result;
        let data;
        // Try JSON first
        try { data = JSON.parse(text); } catch {}
        // Support both {recipes: [...]} and raw array
        const list = Array.isArray(data) ? data : (data && Array.isArray(data.recipes) ? data.recipes : null);
        if (list) {
          list.forEach(r => {
            if (r && r.title) {
              if (!r.id) r.id = generateId();
              imported.push(r);
            }
          });
        }
      } catch (err) {
        console.warn('Failed to parse', file.name, err);
      }
      processed++;
      if (processed === files.length) {
        if (imported.length === 0) {
          alert('No valid recipes found in the selected file(s).');
        } else {
          const mode = confirm(`Found ${imported.length} recipes.\n\nOK = Add to existing collection\nCancel = Replace entire collection`);
          if (mode) {
            // Merge, skip duplicates by title
            const existingTitles = new Set(recipes.map(r => r.title.toLowerCase()));
            const newOnes = imported.filter(r => !existingTitles.has(r.title.toLowerCase()));
            recipes = recipes.concat(newOnes);
            alert(`Added ${newOnes.length} new recipes (${imported.length - newOnes.length} duplicates skipped).`);
          } else {
            recipes = imported;
            alert(`Replaced collection with ${imported.length} recipes.`);
          }
          saveData();
          renderFilters();
          renderRecipes();
        }
      }
    };
    reader.readAsText(file);
  });
  e.target.value = '';
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
