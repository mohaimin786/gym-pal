import { FOOD, macrosFor, type Macros } from './foods';

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Recipe {
  id: string;
  name: string;
  meals: Meal[];
  minutes: number;
  serves: number;
  /** [food id, grams for the whole recipe]; raw weights unless the food says cooked */
  items: [string, number][];
  steps: string[];
  /** a Pakistani home recipe */
  desi?: boolean;
}

export const RECIPES: Recipe[] = [
  {
    id: 'overnight-oats', name: 'Overnight oats with blueberries', meals: ['breakfast'], minutes: 5, serves: 1,
    items: [['oats', 60], ['milk-2', 150], ['greek-yogurt-0', 100], ['blueberries', 80], ['chia', 10], ['honey', 10]],
    steps: ['Stir the oats, milk, yogurt and chia together in a jar.', 'Cover and leave in the fridge overnight.', 'Top with the blueberries and honey in the morning.'],
  },
  {
    id: 'eggs-on-toast', name: 'Eggs on toast with spinach', meals: ['breakfast'], minutes: 10, serves: 1,
    items: [['egg', 150], ['bread-wholemeal', 72], ['butter', 5], ['spinach', 60]],
    steps: ['Toast the bread.', 'Wilt the spinach in a pan with the butter, then push it to one side.', 'Scramble the eggs over a low heat and serve on the toast.'],
  },
  {
    id: 'yogurt-granola', name: 'Yogurt, granola and strawberries', meals: ['breakfast', 'snack'], minutes: 3, serves: 1,
    items: [['greek-yogurt-0', 200], ['granola', 30], ['strawberries', 120]],
    steps: ['Spoon the yogurt into a bowl.', 'Slice the strawberries over it and finish with the granola.'],
  },
  {
    id: 'pb-banana-toast', name: 'Peanut butter and banana toast', meals: ['breakfast', 'snack'], minutes: 5, serves: 1,
    items: [['bread-wholemeal', 72], ['peanut-butter', 32], ['banana', 118]],
    steps: ['Toast the bread.', 'Spread the peanut butter and slice the banana on top.'],
  },
  {
    id: 'protein-smoothie', name: 'Banana and oat protein smoothie', meals: ['breakfast', 'snack'], minutes: 5, serves: 1,
    items: [['whey', 30], ['banana', 120], ['milk-2', 300], ['peanut-butter', 16], ['oats', 30]],
    steps: ['Put everything in a blender.', 'Blend for 30 seconds until smooth.'],
  },
  {
    id: 'chicken-rice-broccoli', name: 'Chicken, rice and broccoli', meals: ['lunch', 'dinner'], minutes: 25, serves: 1,
    items: [['chicken-breast-raw', 160], ['rice-white-dry', 75], ['broccoli', 150], ['olive-oil', 7], ['soy-sauce', 10]],
    steps: ['Cook the rice.', 'Slice the chicken and fry it in the oil for 6 to 8 minutes until cooked through.', 'Steam the broccoli for 4 minutes and serve everything with the soy sauce.'],
  },
  {
    id: 'tuna-pasta-salad', name: 'Tuna pasta salad', meals: ['lunch'], minutes: 15, serves: 2,
    items: [['pasta-dry', 160], ['tuna-canned', 200], ['sweetcorn', 100], ['cucumber', 120], ['greek-yogurt-0', 100], ['mayonnaise', 20]],
    steps: ['Cook the pasta and cool it under cold water.', 'Mix the yogurt and mayonnaise into a dressing.', 'Stir in the tuna, sweetcorn and chopped cucumber.'],
  },
  {
    id: 'turkey-wrap', name: 'Turkey and hummus wrap', meals: ['lunch'], minutes: 5, serves: 1,
    items: [['tortilla', 62], ['turkey-breast-cooked', 100], ['hummus', 30], ['salad-leaves', 30], ['tomato', 60]],
    steps: ['Spread the hummus over the wrap.', 'Add the turkey, leaves and sliced tomato.', 'Roll it up tightly and cut it in half.'],
  },
  {
    id: 'beef-bean-chilli', name: 'Beef and bean chilli with rice', meals: ['dinner'], minutes: 45, serves: 4,
    items: [['beef-mince-5-raw', 500], ['kidney-beans-cooked', 400], ['tomatoes-canned', 800], ['onion', 150], ['red-pepper', 150], ['olive-oil', 14], ['rice-white-dry', 300]],
    steps: ['Soften the chopped onion and pepper in the oil.', 'Brown the mince, then add the tomatoes and beans with chilli and cumin to taste.', 'Simmer for 30 minutes while the rice cooks.'],
  },
  {
    id: 'salmon-potatoes', name: 'Salmon, potatoes and green beans', meals: ['dinner'], minutes: 30, serves: 2,
    items: [['salmon-raw', 260], ['potato-raw', 500], ['green-beans', 200], ['olive-oil', 10]],
    steps: ['Boil the potatoes for 15 to 20 minutes.', 'Rub the salmon with the oil and bake at 200°C for 12 to 15 minutes.', 'Steam the green beans for the last 5 minutes.'],
  },
  {
    id: 'tofu-stir-fry', name: 'Tofu and vegetable stir-fry', meals: ['dinner'], minutes: 25, serves: 2,
    items: [['tofu-firm', 300], ['rice-white-dry', 150], ['broccoli', 150], ['red-pepper', 150], ['mushrooms', 100], ['soy-sauce', 30], ['olive-oil', 10]],
    steps: ['Cook the rice. Press the tofu dry and cut it into cubes.', 'Fry the tofu in the oil until golden, then add the vegetables for 4 minutes.', 'Add the soy sauce and serve over the rice.'],
  },
  {
    id: 'lentil-dal', name: 'Red lentil and spinach dal', meals: ['dinner'], minutes: 35, serves: 4,
    items: [['red-lentils-dry', 300], ['onion', 150], ['garlic', 9], ['tomatoes-canned', 400], ['coconut-milk', 200], ['spinach', 200], ['olive-oil', 14], ['rice-white-dry', 300]],
    steps: ['Soften the onion and garlic in the oil with curry spices.', 'Add the lentils, tomatoes, coconut milk and 600 ml of water; simmer for 20 minutes.', 'Stir in the spinach until it wilts and serve with the rice.'],
  },
  {
    id: 'cottage-pineapple', name: 'Cottage cheese and pineapple', meals: ['snack'], minutes: 2, serves: 1,
    items: [['cottage-cheese', 200], ['pineapple', 120]],
    steps: ['Spoon the cottage cheese into a bowl and top with the pineapple.'],
  },
  // desi recipes: spices and salt to taste are left off the ingredient list
  {
    id: 'anda-bhurji-roti', name: 'Anda bhurji with 2 roti', meals: ['breakfast'], minutes: 15, serves: 1, desi: true,
    items: [['egg', 100], ['onion', 40], ['tomato', 60], ['vegetable-oil', 7], ['atta', 60]],
    steps: ['Fry the chopped onion in the oil until soft, then add the tomato, salt, chilli and turmeric.', 'Beat in the eggs and stir until just set.', 'Knead the atta with water, roll 2 roti and cook them on a hot tawa.'],
  },
  {
    id: 'oats-dates-egg', name: 'Milky oats with dates and a boiled egg', meals: ['breakfast'], minutes: 10, serves: 1, desi: true,
    items: [['oats', 60], ['milk-whole', 250], ['dates', 24], ['almonds', 10], ['egg', 50]],
    steps: ['Simmer the oats in the milk for 4 minutes, stirring.', 'Chop the date and almonds over the top.', 'Boil the egg for 9 minutes and have it on the side.'],
  },
  {
    id: 'aloo-paratha-dahi', name: 'Aloo paratha with dahi', meals: ['breakfast'], minutes: 25, serves: 1, desi: true,
    items: [['atta', 80], ['potato-boiled', 120], ['onion', 20], ['ghee', 10], ['yogurt-plain', 150]],
    steps: ['Mash the potato with the chopped onion, salt, chilli and coriander.', 'Fill a ball of atta dough with it, roll it out and cook it on a tawa with the ghee.', 'Serve with the dahi.'],
  },
  {
    id: 'chicken-tikka-salad', name: 'Chicken tikka with salad and raita', meals: ['lunch', 'dinner'], minutes: 30, serves: 1, desi: true,
    items: [['chicken-breast-raw', 200], ['yogurt-plain', 150], ['cucumber', 80], ['onion', 40], ['tomato', 80], ['lemon', 15], ['vegetable-oil', 5]],
    steps: ['Marinate the chicken in a third of the dahi with tikka spices and lemon for 20 minutes or overnight.', 'Grill or pan-fry it in the oil for 12 to 15 minutes, turning once.', 'Grate the cucumber into the rest of the dahi for raita and serve with sliced onion and tomato.'],
  },
  {
    id: 'chana-chaat-bowl', name: 'Chana chaat', meals: ['lunch', 'snack'], minutes: 10, serves: 1, desi: true,
    items: [['chickpeas-cooked', 150], ['potato-boiled', 50], ['onion', 30], ['tomato', 60], ['cucumber', 50], ['lemon', 15], ['imli-chutney', 15]],
    steps: ['Dice the potato, onion, tomato and cucumber.', 'Mix them with the chickpeas, lemon juice and chaat masala.', 'Finish with the imli chutney.'],
  },
  {
    id: 'daal-chawal-tarka', name: 'Masoor daal with rice', meals: ['lunch', 'dinner'], minutes: 35, serves: 2, desi: true,
    items: [['red-lentils-dry', 120], ['rice-white-dry', 140], ['onion', 80], ['tomato', 100], ['garlic', 6], ['ghee', 10]],
    steps: ['Boil the rinsed daal with turmeric and salt in 600 ml of water for 20 minutes.', 'Boil the rice.', 'Fry the onion and garlic in the ghee until golden, add the tomato and pour this tarka over the daal.'],
  },
  {
    id: 'chicken-karahi-roti', name: 'Chicken karahi with 2 roti, less oil', meals: ['lunch', 'dinner'], minutes: 40, serves: 2, desi: true,
    items: [['chicken-thigh-raw', 400], ['tomato', 300], ['yogurt-plain', 60], ['garlic', 10], ['vegetable-oil', 20], ['atta', 120]],
    steps: ['Fry the chicken in the oil with the garlic until it browns.', 'Add the chopped tomatoes, salt, chilli and black pepper and cook on high heat until the oil separates, about 15 minutes.', 'Stir in the dahi, cook 5 more minutes and serve with roti made from the atta.'],
  },
  {
    id: 'aloo-keema-roti', name: 'Aloo keema with 2 roti', meals: ['lunch', 'dinner'], minutes: 40, serves: 2, desi: true,
    items: [['beef-mince-5-raw', 300], ['potato-raw', 200], ['onion', 100], ['tomato', 150], ['vegetable-oil', 15], ['atta', 120]],
    steps: ['Brown the onion in the oil, then the keema with ginger, garlic and spices.', 'Add the tomato and the diced potato with a cup of water and cook covered for 20 minutes.', 'Serve with roti made from the atta.'],
  },
  {
    id: 'chicken-pulao-raita', name: 'Chicken pulao with raita', meals: ['lunch', 'dinner'], minutes: 45, serves: 2, desi: true,
    items: [['chicken-thigh-raw', 300], ['rice-white-dry', 160], ['onion', 100], ['vegetable-oil', 15], ['yogurt-plain', 150], ['cucumber', 80]],
    steps: ['Brown the onion in the oil, add the chicken with whole spices and 2 cups of water and simmer for 15 minutes.', 'Add the soaked rice and cook covered on low heat until the water is gone, about 15 minutes.', 'Mix the grated cucumber into the dahi for raita.'],
  },
  {
    id: 'dahi-fruit-chaat', name: 'Dahi with fruit chaat', meals: ['snack'], minutes: 5, serves: 1, desi: true,
    items: [['yogurt-plain', 150], ['apple', 100], ['banana', 60], ['guava', 50], ['orange', 80]],
    steps: ['Cut the fruit into small pieces and sprinkle with chaat masala.', 'Serve beside or over the dahi.'],
  },
  {
    id: 'mango-shake-whey', name: 'Mango shake with whey', meals: ['breakfast', 'snack'], minutes: 5, serves: 1, desi: true,
    items: [['milk-whole', 250], ['mango', 150], ['whey', 30], ['sugar', 8]],
    steps: ['Blend the mango, milk, whey and sugar with a few ice cubes for 30 seconds.'],
  },
];

export const RECIPE: Record<string, Recipe> = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export function recipeTotals(r: Recipe): Macros {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const [id, g] of r.items) {
    const food = FOOD[id];
    if (!food) continue;
    const m = macrosFor(food, g);
    t.kcal += m.kcal; t.p += m.p; t.c += m.c; t.f += m.f;
  }
  return t;
}

export function perServing(r: Recipe): Macros {
  const t = recipeTotals(r);
  return { kcal: t.kcal / r.serves, p: t.p / r.serves, c: t.c / r.serves, f: t.f / r.serves };
}

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snacks' },
];

/* Meal plans: three days each, servings of the recipes above, in two styles. Portions scale to the user's target. */
export type Goal = 'lose' | 'maintain' | 'gain';
export type PlanStyle = 'desi' | 'mixed';
export interface PlanDay { name: string; meals: Record<Meal, [string, number][]> }
export interface MealPlan { id: string; goal: Goal; style: PlanStyle; name: string; note: string; days: PlanDay[] }

export const PLAN_STYLES: { id: PlanStyle; label: string; note: string }[] = [
  { id: 'desi', label: 'Desi', note: 'Roti, daal, karahi, tikka and chaat' },
  { id: 'mixed', label: 'Mixed', note: 'Oats, wraps, rice bowls and stir-fries' },
];

const day = (name: string, breakfast: [string, number][], lunch: [string, number][], dinner: [string, number][], snack: [string, number][]): PlanDay =>
  ({ name, meals: { breakfast, lunch, dinner, snack } });

export const PLANS: MealPlan[] = [
  {
    id: 'lose-desi', goal: 'lose', style: 'desi', name: 'Lose fat, desi', note: 'Tikka, daal and chaat keep the protein high on a smaller target.',
    days: [
      day('Day 1', [['anda-bhurji-roti', 1]], [['chicken-tikka-salad', 1]], [['daal-chawal-tarka', 1]], [['dahi-fruit-chaat', 1]]),
      day('Day 2', [['oats-dates-egg', 1]], [['chana-chaat-bowl', 1]], [['chicken-karahi-roti', 1]], [['dahi-fruit-chaat', 1]]),
      day('Day 3', [['anda-bhurji-roti', 1]], [['chicken-tikka-salad', 1]], [['aloo-keema-roti', 1]], [['chana-chaat-bowl', 1]]),
    ],
  },
  {
    id: 'maintain-desi', goal: 'maintain', style: 'desi', name: 'Maintain, desi', note: 'Three desi meals and a snack, with roti or rice at each meal.',
    days: [
      day('Day 1', [['oats-dates-egg', 1]], [['chicken-pulao-raita', 1]], [['chicken-karahi-roti', 1]], [['dahi-fruit-chaat', 1]]),
      day('Day 2', [['anda-bhurji-roti', 1]], [['daal-chawal-tarka', 1]], [['aloo-keema-roti', 1]], [['chana-chaat-bowl', 1]]),
      day('Day 3', [['aloo-paratha-dahi', 1]], [['chicken-tikka-salad', 1]], [['chicken-pulao-raita', 1]], [['dahi-fruit-chaat', 1]]),
    ],
  },
  {
    id: 'gain-desi', goal: 'gain', style: 'desi', name: 'Build muscle, desi', note: 'Bigger plates of pulao and karahi, and a mango shake with whey each day.',
    days: [
      day('Day 1', [['aloo-paratha-dahi', 1]], [['chicken-pulao-raita', 1.5]], [['chicken-karahi-roti', 1]], [['mango-shake-whey', 1], ['chana-chaat-bowl', 1]]),
      day('Day 2', [['anda-bhurji-roti', 1.5]], [['aloo-keema-roti', 1.5]], [['daal-chawal-tarka', 1.5]], [['mango-shake-whey', 1]]),
      day('Day 3', [['oats-dates-egg', 1]], [['chicken-tikka-salad', 1]], [['chicken-karahi-roti', 1.5]], [['mango-shake-whey', 1], ['chana-chaat-bowl', 1]]),
    ],
  },
  {
    id: 'lose', goal: 'lose', style: 'mixed', name: 'Lose fat, mixed', note: 'High protein at every meal, so a smaller target is easier to keep to.',
    days: [
      day('Day 1', [['yogurt-granola', 1]], [['turkey-wrap', 1]], [['chicken-rice-broccoli', 1]], [['cottage-pineapple', 1]]),
      day('Day 2', [['eggs-on-toast', 1]], [['tuna-pasta-salad', 1]], [['tofu-stir-fry', 1]], [['cottage-pineapple', 1]]),
      day('Day 3', [['overnight-oats', 1]], [['turkey-wrap', 1]], [['beef-bean-chilli', 1]], [['yogurt-granola', 1]]),
    ],
  },
  {
    id: 'maintain', goal: 'maintain', style: 'mixed', name: 'Maintain, mixed', note: 'Three meals and a snack, built around the same recipes.',
    days: [
      day('Day 1', [['overnight-oats', 1]], [['tuna-pasta-salad', 1]], [['salmon-potatoes', 1]], [['pb-banana-toast', 1]]),
      day('Day 2', [['eggs-on-toast', 1]], [['turkey-wrap', 1]], [['lentil-dal', 1]], [['yogurt-granola', 1]]),
      day('Day 3', [['protein-smoothie', 1]], [['chicken-rice-broccoli', 1]], [['beef-bean-chilli', 1]], [['cottage-pineapple', 1]]),
    ],
  },
  {
    id: 'gain', goal: 'gain', style: 'mixed', name: 'Build muscle, mixed', note: 'A smoothie or toast as a fourth meal adds the calories without huge plates.',
    days: [
      day('Day 1', [['overnight-oats', 1]], [['chicken-rice-broccoli', 1]], [['beef-bean-chilli', 1.5]], [['protein-smoothie', 1], ['pb-banana-toast', 1]]),
      day('Day 2', [['eggs-on-toast', 1]], [['tuna-pasta-salad', 1.5]], [['salmon-potatoes', 1]], [['protein-smoothie', 1], ['yogurt-granola', 1]]),
      day('Day 3', [['pb-banana-toast', 1]], [['turkey-wrap', 2]], [['tofu-stir-fry', 1.5]], [['protein-smoothie', 1], ['cottage-pineapple', 1]]),
    ],
  },
];

export const planFor = (goal: Goal, style: PlanStyle) => PLANS.find((p) => p.goal === goal && p.style === style) ?? PLANS[0];

export function dayTotals(day: PlanDay): Macros {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const meal of Object.values(day.meals)) {
    for (const [id, n] of meal) {
      const m = perServing(RECIPE[id]);
      t.kcal += m.kcal * n; t.p += m.p * n; t.c += m.c * n; t.f += m.f * n;
    }
  }
  return t;
}
