
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Calendar,
  Check,
  RefreshCw,
  AlertCircle,
  Sparkles,
  TrendingUp,
  ChevronDown,
  Loader2,
} from "lucide-react";


const CATEGORIES = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Meat & Seafood",
  "Bakery",
  "Pantry",
  "Beverages",
  "Snacks",
  "Frozen",
  "Other",
];

// NEW: Expanded and flexible list of common units
const COMMON_UNITS = [
  "pcs", "kg", "pack", "btl", "g", "ml", "L", "oz", "lb", "doz", "can", "jar", "bunch", "box", "clove", "head"
];

const TOP_STAPLES = [
  { name: "Milk", category: "Dairy & Eggs" },
  { name: "Eggs", category: "Dairy & Eggs" },
  { name: "Bread", category: "Bakery" },
  { name: "Bananas", category: "Fruits & Vegetables" },
  { name: "Chicken Breast", category: "Meat & Seafood" },
];

const HEALTHIER_ALTERNATIVES_LIST = [
  { original: 'white bread', alternative: 'whole wheat bread', reason: 'More fiber and nutrients', category: 'bakery' },
  { original: 'bread', alternative: 'whole grain bread', reason: 'More fiber and nutrients', category: 'bakery' },
  { original: 'white rice', alternative: 'brown rice', reason: 'Higher fiber and lower glycemic index', category: 'pantry' },
  { original: 'rice', alternative: 'quinoa or brown rice', reason: 'More protein and fiber', category: 'pantry' },
  { original: 'soda', alternative: 'sparkling water', reason: 'Zero sugar, same fizz satisfaction', category: 'beverages' },
  { original: 'cola', alternative: 'sparkling water with lemon', reason: 'No added sugars or artificial sweeteners', category: 'beverages' },
  { original: 'chips', alternative: 'baked veggie chips', reason: 'Less fat, more nutrients', category: 'snacks' },
  { original: 'potato chips', alternative: 'air-popped popcorn', reason: 'Whole grain, less sodium', category: 'snacks' },
  { original: 'ice cream', alternative: 'frozen yogurt', reason: 'Lower fat, probiotics benefit', category: 'frozen' },
  { original: 'butter', alternative: 'olive oil or avocado', reason: 'Heart-healthy unsaturated fats', category: 'dairy' },
  { original: 'whole milk', alternative: 'oat milk or 2% milk', reason: 'Lower saturated fat', category: 'dairy' },
  { original: 'milk', alternative: 'oat milk or almond milk', reason: 'Plant-based, lower calories', category: 'dairy' },
  { original: 'mayo', alternative: 'greek yogurt', reason: 'High protein, lower fat', category: 'pantry' },
  { original: 'mayonnaise', alternative: 'avocado spread', reason: 'Healthy fats, more nutrients', category: 'pantry' },
  { original: 'bacon', alternative: 'turkey bacon', reason: 'Less saturated fat', category: 'meat' },
  { original: 'ground beef', alternative: 'ground turkey', reason: 'Leaner protein option', category: 'meat' },
  { original: 'pasta', alternative: 'whole wheat pasta', reason: 'More fiber, slower energy release', category: 'pantry' },
  { original: 'sugar', alternative: 'honey or maple syrup', reason: 'Natural sweeteners with minerals', category: 'pantry' },
  { original: 'cereal', alternative: 'oatmeal', reason: 'Whole grain, no added sugar', category: 'pantry' },
  { original: 'juice', alternative: 'whole fruit', reason: 'More fiber, less concentrated sugar', category: 'beverages' },
  { original: 'orange juice', alternative: 'fresh oranges', reason: 'Whole fruit fiber, less sugar spike', category: 'beverages' },
  { original: 'candy', alternative: 'dark chocolate', reason: 'Antioxidants, less sugar', category: 'snacks' },
  { original: 'cookies', alternative: 'oat cookies or fruit', reason: 'Less processed, more nutrients', category: 'snacks' },
  { original: 'cream cheese', alternative: 'cottage cheese', reason: 'Higher protein, lower fat', category: 'dairy' },
  { original: 'salad dressing', alternative: 'olive oil and vinegar', reason: 'No added sugars or preservatives', category: 'pantry' },
];

const ITEM_PAIRINGS = {
  bread: ['butter', 'jam', 'peanut butter'],
  pasta: ['tomato sauce', 'parmesan', 'garlic'],
  eggs: ['bacon', 'cheese', 'butter'],
  cereal: ['milk', 'bananas'],
  coffee: ['milk', 'sugar', 'cream'],
  chips: ['salsa', 'dip'],
  hamburger: ['buns', 'ketchup', 'mustard', 'lettuce'],
  'hot dogs': ['buns', 'mustard', 'ketchup'],
  tacos: ['salsa', 'cheese', 'sour cream', 'lettuce'],
  pizza: ['cheese', 'pepperoni'],
  salad: ['dressing', 'croutons', 'tomatoes'],
  sandwich: ['bread', 'mayo', 'lettuce', 'tomatoes'],
};

// Helper functions (same as before)
const createHealthySwaps = (list) => {
  const swaps = {};
  list.forEach(item => {
    swaps[item.original.toLowerCase()] = {
      name: item.alternative,
      reason: item.reason,
    };
  });
  return swaps;
};

const inferCategoryFromKeyword = (keyword, categoryKeywords) => {
    const lower = keyword.toLowerCase();
    for (const kw in categoryKeywords) {
      if (lower.includes(kw)) return categoryKeywords[kw];
    }
    return "Other";
};

const getRules = () =>
  new Promise((resolve) => {
    setTimeout(() => {
        const categoryKeywords = {
            milk: "Dairy & Eggs", cheese: "Dairy & Eggs", eggs: "Dairy & Eggs", butter: "Dairy & Eggs",
            apple: "Fruits & Vegetables", bread: "Bakery", rice: "Pantry", oil: "Pantry",
            soda: "Beverages", chips: "Snacks", "ice cream": "Frozen", jam: "Pantry",
            'peanut butter': "Pantry", 'tomato sauce': "Pantry", parmesan: "Dairy & Eggs",
            garlic: "Fruits & Vegetables", bacon: "Meat & Seafood", salsa: "Pantry",
            dip: "Dairy & Eggs", buns: "Bakery", ketchup: "Pantry", mustard: "Pantry",
            'sour cream': "Dairy & Eggs", pepperoni: "Meat & Seafood", dressing: "Pantry",
            croutons: "Pantry", tomatoes: "Fruits & Vegetables", mayo: "Pantry", cream: "Dairy & Eggs",
        };

        let associationsList = [];
        for (const primaryItem in ITEM_PAIRINGS) {
            ITEM_PAIRINGS[primaryItem].forEach((suggestedItem) => {
                if (primaryItem.toLowerCase() !== suggestedItem.toLowerCase()) {
                    associationsList.push({
                        primary: primaryItem, 
                        suggest: suggestedItem,
                        category: inferCategoryFromKeyword(suggestedItem, categoryKeywords),
                        reason: `You have ${primaryItem}. Don't forget ${suggestedItem}!`,
                    });
                }
            });
        }
        
        const associations = associationsList; 

        resolve({
            healthySwaps: createHealthySwaps(HEALTHIER_ALTERNATIVES_LIST),
            associations,
            categoryKeywords,
        });
    }, 400);
  });

// localStorage helpers
const LS_ITEMS = "sg_items_v1";
const LS_HISTORY = "sg_history_v1";

const RECURRING_MIN_DAYS = 4;
const RECURRING_MAX_DAYS = 10;



// ----------------------------------------------------------------------
// NEW: Browser Notification Helper Function
// ----------------------------------------------------------------------

const triggerBrowserNotification = (title, body) => {
    // Check if browser notifications are supported AND if permission has been granted
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            // You should replace this with a real icon path if deployed
            icon: '/favicon.ico', 
            vibrate: [200, 100, 200],
        });
    }
};


const SmartGroceryApp = () => {
  const TODAY = new Date().toISOString().split("T")[0];
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: "", category: "Other", quantity: 1, unit: "pcs", expiry: "" });
  const [rules, setRules] = useState(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);

  // State to track if notification was sent for the current render cycle (to prevent spamming)
  const [notificationSent, setNotificationSent] = useState(false);
  // Load data and rules
  useEffect(() => {
    let mounted = true;
    getRules().then((r) => {
      if (mounted) {
        setRules(r);
        setLoading(false);
      }
    });
    try {
      const rawItems = localStorage.getItem(LS_ITEMS);
      if (rawItems) setItems(JSON.parse(rawItems));
    } catch (e) {
      console.warn("Failed to parse items from localStorage", e);
    }
    try {
      const rawHist = localStorage.getItem(LS_HISTORY);
      if (rawHist) setHistory(JSON.parse(rawHist));
    } catch (e) {
      console.warn("Failed to parse history from localStorage", e);
    }
    return () => {
      mounted = false;
    };
  }, []);
  
  // NEW: Request Notification Permission
  useEffect(() => {
    if ('Notification' in window) {
        // Request permission if it hasn't been granted or denied yet
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
  }, []);

  // Persist data
  useEffect(() => {
    try {
      localStorage.setItem(LS_ITEMS, JSON.stringify(items));
    } catch (e) {
      console.warn("Failed to save items", e);
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_HISTORY, JSON.stringify(history));
    } catch (e) {
      console.warn("Failed to save history", e);
    }
  }, [history]);

  // Helper: match whole words 
  const matchesKeyword = (text, keyword) => {
    if (!text || !keyword) return false;
    const lowerText = text.toLowerCase(); 
    const escaped = keyword.toLowerCase().replace(/[.*+?^${}()|[\\]\\]/g, "\\$&");
    const pattern = new RegExp(`\\b${escaped}\\b`, "i");
    return pattern.test(lowerText);
  };

  // Category inference
  const inferCategory = useCallback(
    (name) => {
      if (!rules || !name) return "Other";
      const lower = name.toLowerCase();
      for (const kw in rules.categoryKeywords) {
        if (matchesKeyword(lower, kw)) return rules.categoryKeywords[kw];
      }
      return "Other";
    },
    [rules]
  );

  const handleNameChange = (e) => {
    const name = e.target.value;
    const inferred = inferCategory(name);
    setNewItem((prev) => ({
      ...prev,
      name,
      category: prev.category === "Other" || prev.category === inferred ? inferred : prev.category,
    }));
  };

  const recordPurchaseInHistory = (name) => {
    if (!name) return;
    const entry = { name, date: new Date().toISOString() };
    setHistory((prev) => {
      const normalized = name.toLowerCase();
      const others = prev.filter((p) => !matchesKeyword(p.name.toLowerCase(), normalized));
      return [entry, ...others].slice(0, 200);
    });
  };

  const handleAddItem = () => {
    if (!newItem.name.trim()) return;
    const item = { id: Date.now() + Math.random(), ...newItem, completed: false };
    setItems((prev) => [...prev, item]);
    recordPurchaseInHistory(newItem.name);
    setNewItem({ name: "", category: "Other", quantity: 1, unit: "pcs", expiry: "" });
  };

  const handleAddStaple = (st) => {
    const it = { id: Date.now() + Math.random(), ...st, quantity: 1, unit: "pcs", expiry: "", completed: false };
    setItems((prev) => {
      if (prev.some((p) => matchesKeyword(p.name.toLowerCase(), it.name.toLowerCase()))) return prev;
      return [...prev, it];
    });
    recordPurchaseInHistory(it.name);
    setNewItem({ name: "", category: "Other", quantity: 1, unit: "pcs", expiry: "" });
  };

  const handleDelete = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const toggleComplete = (id) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)));

  const applySwap = (originalId, newName) => {
    setItems((prev) => prev.map((it) => (it.id === originalId ? { ...it, name: newName } : it)));
    recordPurchaseInHistory(newName);
  };

  const addSuggestion = (name, category) => {
    if (!name) return;
    const nameLower = name.toLowerCase();
    const exists = items.some(it => matchesKeyword(it.name, nameLower));
    if (exists) return;

    const sug = { id: Date.now() + Math.random(), name, category: category || inferCategory(name), quantity: 1, unit: "pack", expiry: "", completed: false };
    setItems((prev) => [...prev, sug]);
    recordPurchaseInHistory(name);
  };

  // ----------------------------------------------------------------------
  // RULE-BASED AI LOGIC 
  // ----------------------------------------------------------------------

  // FIX: Now returns an ARRAY of ALL valid healthy swaps
  const getHealthSuggestions = useCallback(() => {
    if (!rules) return [];
    
    const allSwaps = [];
    for (let item of items) {
      const name = item.name.toLowerCase();
      const key = Object.keys(rules.healthySwaps).find((k) => matchesKeyword(name, k));
      
      if (key) {
        const swap = rules.healthySwaps[key];
        // Ensure the item is not already the healthy swap 
        if (!matchesKeyword(name, swap.name.toLowerCase())) {
          allSwaps.push({ originalItem: item, suggestion: swap });
        }
      }
    }
    return allSwaps;
  }, [items, rules]);

  // Returns an ARRAY of ALL unique, missing pairing suggestions
  const getContextSuggestions = useCallback(() => {
    if (!rules) return []; 

    const currentItemNames = items.map(i => i.name.toLowerCase());
    const suggestionsMade = new Set(); 
    const contextSuggestions = [];

    rules.associations.forEach(association => {
        const primaryExists = currentItemNames.some(currentName => 
            matchesKeyword(currentName, association.primary.toLowerCase())
        );

        if (!primaryExists) return;

        const suggestedNameLower = association.suggest.toLowerCase();

        const suggestedExists = currentItemNames.some(currentName => 
            matchesKeyword(currentName, suggestedNameLower)
        );

        if (!suggestedExists && !suggestionsMade.has(suggestedNameLower)) {
          
          contextSuggestions.push({ 
              name: association.suggest, 
              category: association.category, 
              reason: association.reason, 
              type: "context" 
          });
          
          suggestionsMade.add(suggestedNameLower);
        }
    });

    return contextSuggestions;
  }, [items, rules]);


  // Recurring / auto suggestion based on purchase history
  const getRecurringSuggestion = useCallback(() => {
    if (!history || history.length === 0) return null;
    const now = new Date();
    for (let entry of history) {
      const lowerName = entry.name.toLowerCase();
      const already = items.some((it) => matchesKeyword(it.name.toLowerCase(), lowerName));
      if (already) continue;
      const lastDate = new Date(entry.date);
      const daysAgo = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
      if (daysAgo >= RECURRING_MIN_DAYS && daysAgo <= RECURRING_MAX_DAYS) {
        return { name: entry.name, daysAgo };
      }
    }
    return null;
  }, [history, items]);

  // FIX: Only show items expiring TODAY or in the FUTURE (within 3 days)
  const getExpiringItems = useCallback(() => {
    return items.filter((item) => {
      if (!item.expiry || item.completed) return false;
      
      // Normalize dates to start of day for comparison
      const itemExpiryDate = new Date(item.expiry).setHours(0, 0, 0, 0);
      const todayDate = new Date(TODAY).setHours(0, 0, 0, 0);
      
      const daysLeft = Math.ceil((itemExpiryDate - todayDate) / (1000 * 60 * 60 * 24));
      
      // We warn only if daysLeft is 0 (expires today) or a positive number up to 3 days.
      // daysLeft < 0 means it expired *before* today, so it's filtered out.
      return daysLeft >= 0 && daysLeft <= 3;
    });
  }, [items, TODAY]);

  // Use the updated functions
  const expiringList = getExpiringItems();
  const healthSwaps = getHealthSuggestions(); // Array
  const smartSuggestions = getContextSuggestions(); // Array
  const recurringSuggest = getRecurringSuggestion(); // Single object or null
  
  // ----------------------------------------------------------------------
  // NEW: Notification Trigger Logic
  // ----------------------------------------------------------------------

  useEffect(() => {
      // Prevent notification spam during initial load/state changes after the first useful one
      if (notificationSent || loading) return; 

      if (expiringList.length > 0) {
          triggerBrowserNotification(
              "⚠️ EXPIRY ALERT!",
              `You have ${expiringList.length} item(s) expiring soon, including ${expiringList[0].name}. Check your fridge!`
          );
          setNotificationSent(true); 
      } else if (recurringSuggest) {
          triggerBrowserNotification(
              "🛒 Restock Suggestion",
              `You last bought ${recurringSuggest.name} ${recurringSuggest.daysAgo} days ago. Time to add it to the list?`
          );
          setNotificationSent(true);
      }
      
      // Reset notificationSent after a delay (e.g., 5 seconds) to allow future notifications 
      // when major states change again (like clearing the expiring item).
      const timer = setTimeout(() => setNotificationSent(false), 5000);
      return () => clearTimeout(timer);
      
  }, [expiringList.length, recurringSuggest, loading, notificationSent]);


  const groupedItems = useMemo(() => {
    const groups = {};
    for (const cat of CATEGORIES) groups[cat] = [];
    for (const it of items) {
      const cat = it.category || inferCategory(it.name || "");
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(it);
    }
    Object.keys(groups).forEach((k) => { if (groups[k].length === 0) delete groups[k]; });
    return groups;
  }, [items, inferCategory]);

  const isAiCardVisible = expiringList.length > 0 || healthSwaps.length > 0 || smartSuggestions.length > 0 || recurringSuggest;

  // Loading UI
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F9F5] flex items-center justify-center font-sans">
        <Loader2 className="animate-spin text-green-600 w-8 h-8 mr-2" />
        <p className="text-xl text-slate-700">Loading AI rules...</p>
      </div>
    );
  }

  // UI
  return (
    <div className="min-h-screen bg-[#F4F9F5] p-6 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center gap-4 mb-8">
          <div className="bg-green-600 p-3 rounded-2xl shadow-green-200 shadow-lg">
            <ShoppingCart className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Smart Grocery Assistant</h1>
            <p className="text-slate-500 font-medium">AI-powered shopping with healthier choices</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Add new item..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                  value={newItem.name}
                  onChange={handleNameChange}
                  onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
                />
                <div className="relative">
                  <select
                    className="appearance-none w-full md:w-48 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                
                {/* FIX: New Flexible Quantity/Unit Input */}
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                  <input
                    type="number"
                    className="w-16 bg-transparent px-3 py-2 outline-none text-center"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                  />
                  <div className="h-6 w-px bg-slate-200"></div>
                  <input
                    list="common-units" // Connects to the datalist
                    type="text"
                    placeholder="unit"
                    className="bg-transparent px-2 py-2 outline-none text-sm text-slate-600 w-20"
                    value={newItem.unit}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                  />
                  <datalist id="common-units">
                    {COMMON_UNITS.map(unit => (
                      <option key={unit} value={unit} />
                    ))}
                  </datalist>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-500 hover:border-green-300 transition-colors cursor-pointer group">
                  <Calendar size={18} className="group-hover:text-green-600" />
                  <input
                    type="date"
                    className="bg-transparent outline-none text-sm w-32 cursor-pointer"
                    value={newItem.expiry}
                    onChange={(e) => setNewItem({ ...newItem, expiry: e.target.value })}
                  />
                </div>

                <button
                  onClick={handleAddItem}
                  className="ml-auto bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md shadow-green-100 active:scale-95"
                >
                  <Plus size={20} /> Add Item
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-sm font-semibold text-slate-500 mb-2">Popular Staples:</p>
                <div className="flex flex-wrap gap-2">
                  {TOP_STAPLES.map((st) => (
                    <button
                      key={st.name}
                      onClick={() => handleAddStaple(st)}
                      className="text-xs bg-slate-100 hover:bg-green-100 text-slate-700 hover:text-green-700 font-medium px-3 py-1.5 rounded-full transition-colors"
                    >
                      <Plus size={10} className="inline mr-1" /> {st.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {Object.keys(groupedItems).length === 0 && (
              <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200 text-slate-400">
                <div className="flex justify-center mb-2">
                  <ShoppingCart size={40} className="text-slate-200" />
                </div>
                Your list is empty. Start adding items to see AI suggestions!
              </div>
            )}

            {Object.keys(groupedItems).map((cat) => (
              <div key={cat} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-lg mb-4 text-slate-800 flex items-center gap-2">{cat}</h3>
                <div className="space-y-3">
                  {groupedItems[cat].map((item) => (
                    <div key={item.id} className="flex items-center group p-2 hover:bg-slate-50 rounded-xl transition-colors -mx-2">
                      <button
                        onClick={() => toggleComplete(item.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-all
                          ${item.completed ? "bg-green-500 border-green-500" : "border-slate-300 hover:border-green-500"}`}
                      >
                        {item.completed && <Check size={14} className="text-white" />}
                      </button>

                      <div className="flex-1">
                        <p className={`font-medium text-slate-800 ${item.completed ? "line-through text-slate-400" : ""}`}>{item.name}</p>
                        <div className="flex gap-2 text-xs text-slate-500">
                          <span>
                            {item.quantity} {item.unit}
                          </span>
                          {item.expiry && (
                            // Display logic for past expiry is now just visual, filtering is handled by getExpiringItems
                            <span className={new Date(item.expiry) < new Date(TODAY) ? "text-red-500 font-bold" : ""}>• Expires {item.expiry}</span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit sticky top-6">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="text-green-600 fill-green-600" />
                <h2 className="text-xl font-bold">AI Assistant</h2>
              </div>

              {/* Standard AI Rules (Expiring, Health, Context, Recurring) */}
              {!isAiCardVisible && <div className="text-center py-8 text-slate-500">Start adding items to your list and I'll provide smart suggestions!</div>}

              {/* 1. Expiry alerts (Highest Priority) */}
              {expiringList.length > 0 && (
                <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-2 mb-2 text-red-500 font-bold text-sm uppercase tracking-wide">
                    <AlertCircle size={16} /> Expiring Soon
                  </div>
                  <div className="bg-red-50 rounded-2xl p-4 border border-red-100">
                    {expiringList.map((it) => (
                      <div key={it.id} className="mb-3 last:mb-0 border-b border-red-100 last:border-0 pb-2 last:pb-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold text-slate-800">{it.name}</p>
                            <p className="text-xs text-red-600 mt-0.5">Expires {it.expiry}</p>
                          </div>
                          <span className="bg-white text-red-600 text-[10px] font-bold px-2 py-1 rounded shadow-sm">ACT NOW</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Healthier Alternatives (Iterates over the array) */}
              {healthSwaps.length > 0 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 mb-4">
                  <div className="flex items-center gap-2 mb-2 text-orange-400 font-bold text-sm uppercase tracking-wide">
                    <Sparkles size={16} /> Healthier Alternatives
                  </div>
                  <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                    {healthSwaps.map((swap) => (
                      <div key={swap.originalItem.id} className="mb-3 last:mb-0 border-b border-orange-100 last:border-0 pb-2 last:pb-0">
                          <div className="flex justify-between items-start mb-2">
                              <div>
                                  <p className="font-bold text-slate-800 line-through decoration-orange-300 decoration-2">{swap.originalItem.name}</p>
                                  <div className="flex items-center gap-1 text-green-700 font-bold text-sm mt-1">
                                      <span>→</span> {swap.suggestion.name}
                                  </div>
                              </div>
                          </div>
                          <p className="text-xs text-slate-500 mb-3 bg-white/50 p-2 rounded-lg">{swap.suggestion.reason}</p>
                          <button
                              onClick={() => applySwap(swap.originalItem.id, swap.suggestion.name)}
                              className="w-full bg-orange-400 hover:bg-orange-500 text-white text-sm py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                          >
                              <RefreshCw size={16} /> Replace {swap.originalItem.name}
                          </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Smart / context suggestions (Iterates over the array) */}
              {smartSuggestions.length > 0 && (
                <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-2 mb-2 text-green-600 font-bold text-sm uppercase tracking-wide">
                    <TrendingUp size={16} /> Smart Pairings
                  </div>
                  <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
                    <p className="text-sm text-slate-700 font-semibold mb-3">Don't forget the pairings for your items:</p>
                    
                    {smartSuggestions.map((suggestion, index) => (
                      <div key={suggestion.name} className="flex flex-col gap-2 mb-3 last:mb-0 border-b border-green-100 last:border-0 pb-2 last:pb-0">
                        <p className="text-xs text-slate-600">{suggestion.reason}</p>
                        <button
                          onClick={() => addSuggestion(suggestion.name, suggestion.category)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white text-sm py-1.5 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                        >
                          <Plus size={16} /> Add {suggestion.name}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Recurring / Auto-suggestion based on history */}
              {recurringSuggest && (
                <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-2 mb-2 text-indigo-600 font-bold text-sm uppercase tracking-wide">
                    <Sparkles size={16} /> Auto Suggestion
                  </div>
                  <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-100">
                    <p className="text-sm text-slate-700 leading-relaxed mb-3">
                      You bought <strong>{recurringSuggest.name}</strong> {recurringSuggest.daysAgo} day{recurringSuggest.daysAgo > 1 ? "s" : ""} ago. Add it again?
                    </p>
                    <button
                      onClick={() => addSuggestion(recurringSuggest.name, inferCategory(recurringSuggest.name))}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      <Plus size={16} /> Add {recurringSuggest.name}
                    </button>
                  </div>
                </div>
              )}

              {/* quick history (small) */}
              {history.length > 0 && (
                <div className="mt-3 text-xs text-slate-500">
                  <div className="font-semibold text-slate-700 mb-1">Recent purchases</div>
                  <div className="flex flex-wrap gap-2">
                    {history.slice(0, 6).map((h, idx) => (
                      <button
                        key={idx}
                        onClick={() => addSuggestion(h.name, inferCategory(h.name))}
                        className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-full"
                      >
                        <Plus size={10} className="inline mr-1" />
                        {h.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartGroceryApp;