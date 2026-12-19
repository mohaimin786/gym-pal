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
    id: 'shakshuka', name: 'Shakshuka with toast', meals: ['breakfast'], minutes: 20, serves: 1,
    items: [['egg', 150], ['tomatoes-canned', 200], ['red-pepper', 80], ['onion', 60], ['olive-oil', 7], ['bread-wholemeal', 72]],
    steps: ['Soften the sliced onion and pepper in the oil for 5 minutes.', 'Add the tomatoes and simmer for 5 minutes, then make three dips and crack an egg into each.', 'Cover and cook for 5 to 6 minutes until the whites set. Serve with the toast.'],
  },
  {
    id: 'banana-oat-pancakes', name: 'Banana oat pancakes', meals: ['breakfast'], minutes: 15, serves: 1,
    items: [['oats', 50], ['egg', 100], ['banana', 100], ['greek-yogurt-0', 100], ['blueberries', 60]],
    steps: ['Blend the oats, eggs and banana into a batter.', 'Cook small pancakes in a non-stick pan for 2 minutes a side.', 'Serve with the yogurt and blueberries.'],
  },
  {
    id: 'chicken-burrito-bowl', name: 'Chicken burrito bowl', meals: ['lunch', 'dinner'], minutes: 25, serves: 1,
    items: [['chicken-breast-raw', 150], ['rice-white-dry', 60], ['black-beans-cooked', 100], ['sweetcorn', 60], ['tomato', 80], ['salad-leaves', 30], ['avocado', 50], ['lemon', 15]],
    steps: ['Cook the rice.', 'Season the chicken with paprika, cumin and salt, then fry it for 6 to 8 minutes and slice it.', 'Fill a bowl with the rice, beans, corn, chopped tomato and leaves, then the chicken and avocado. Squeeze the lemon over.'],
  },
  {
    id: 'teriyaki-salmon-bowl', name: 'Teriyaki salmon rice bowl', meals: ['lunch', 'dinner'], minutes: 25, serves: 1,
    items: [['salmon-raw', 130], ['rice-white-dry', 70], ['edamame', 60], ['cucumber', 80], ['soy-sauce', 15], ['honey', 8]],
    steps: ['Cook the rice.', 'Mix the soy sauce and honey, brush it over the salmon and bake at 200°C for 12 to 14 minutes.', 'Serve on the rice with the edamame and sliced cucumber.'],
  },
  {
    id: 'greek-chickpea-salad', name: 'Greek chickpea salad with pita', meals: ['lunch'], minutes: 10, serves: 1,
    items: [['chickpeas-cooked', 150], ['cucumber', 100], ['tomato', 100], ['feta', 40], ['onion', 30], ['olive-oil', 10], ['lemon', 15], ['pita', 60]],
    steps: ['Chop the cucumber, tomato and onion.', 'Toss with the chickpeas, oil and lemon juice, then crumble the feta on top.', 'Serve with the warm pita.'],
  },
  {
    id: 'huevos-rancheros', name: 'Huevos rancheros', meals: ['breakfast'], minutes: 20, serves: 1,
    items: [['egg', 100], ['tortilla', 50], ['black-beans-cooked', 100], ['tomatoes-canned', 100], ['onion', 30], ['avocado', 40], ['feta', 20]],
    steps: ['Simmer the chopped onion and tomatoes with a pinch of chilli for 8 minutes to make a quick salsa.', 'Warm the beans and the tortilla, and fry the eggs.', 'Top the tortilla with the beans, eggs and salsa, then the sliced avocado and crumbled feta.'],
  },
  {
    id: 'bircher-muesli', name: 'Bircher muesli with apple and almonds', meals: ['breakfast'], minutes: 5, serves: 1,
    items: [['oats', 50], ['apple', 100], ['milk-2', 150], ['greek-yogurt-0', 100], ['almonds', 10]],
    steps: ['The night before, stir the oats into the milk and leave them in the fridge.', 'In the morning, grate in the apple and stir in the yogurt.', 'Top with the chopped almonds.'],
  },
  {
    id: 'breakfast-burrito', name: 'Egg and bean breakfast burrito', meals: ['breakfast'], minutes: 15, serves: 1,
    items: [['egg', 100], ['egg-white', 60], ['tortilla', 60], ['black-beans-cooked', 60], ['cheddar', 20], ['red-pepper', 50], ['onion', 30]],
    steps: ['Soften the chopped pepper and onion in a non-stick pan for 4 minutes.', 'Add the beaten eggs and whites and stir until just set.', 'Fill the warm tortilla with the eggs, beans and grated cheese, then roll it up.'],
  },
  {
    id: 'mushroom-omelette', name: 'Mushroom and cheese omelette with toast', meals: ['breakfast'], minutes: 12, serves: 1,
    items: [['egg', 150], ['mushrooms', 80], ['cheddar', 20], ['butter', 5], ['bread-wholemeal', 72], ['salad-leaves', 30]],
    steps: ['Fry the sliced mushrooms in the butter for 4 minutes, then take them out.', 'Pour in the beaten eggs, and when the top is nearly set, add the mushrooms and cheese and fold it over.', 'Serve with the toast and leaves.'],
  },
  {
    id: 'chicken-spinach-pasta', name: 'Chicken, spinach and tomato pasta', meals: ['lunch', 'dinner'], minutes: 20, serves: 1,
    items: [['pasta-dry', 80], ['chicken-breast-raw', 150], ['spinach', 60], ['tomato', 100], ['garlic', 6], ['olive-oil', 8], ['parmesan', 15]],
    steps: ['Cook the pasta.', 'Fry the sliced chicken in the oil for 6 minutes, add the garlic and halved tomatoes for 2 minutes, then wilt in the spinach.', 'Toss in the drained pasta with a splash of its water and top with the parmesan.'],
  },
  {
    id: 'lean-bolognese', name: 'Lean spaghetti bolognese', meals: ['lunch', 'dinner'], minutes: 45, serves: 4,
    items: [['pasta-dry', 320], ['beef-mince-5-raw', 500], ['tomatoes-canned', 800], ['onion', 150], ['carrot', 120], ['garlic', 12], ['olive-oil', 15], ['parmesan', 40]],
    steps: ['Soften the chopped onion, carrot and garlic in the oil for 8 minutes.', 'Add the mince and brown it, then the tomatoes, and simmer for 25 minutes.', 'Cook the spaghetti and serve it with the sauce and parmesan.'],
  },
  {
    id: 'chicken-fajitas', name: 'Chicken fajitas', meals: ['lunch', 'dinner'], minutes: 25, serves: 2,
    items: [['chicken-breast-raw', 300], ['red-pepper', 160], ['onion', 120], ['vegetable-oil', 10], ['tortilla', 200], ['greek-yogurt-0', 100], ['avocado', 80], ['lemon', 15]],
    steps: ['Slice the chicken, pepper and onion, and toss them with paprika, cumin and salt.', 'Fry them in the oil over a high heat for 8 to 10 minutes.', 'Serve in the warm tortillas with the yogurt, sliced avocado and a squeeze of lemon or lime.'],
  },
  {
    id: 'thai-green-curry', name: 'Thai green chicken curry with rice', meals: ['lunch', 'dinner'], minutes: 30, serves: 2,
    items: [['chicken-breast-raw', 300], ['coconut-milk', 160], ['green-beans', 150], ['red-pepper', 100], ['rice-white-dry', 150]],
    steps: ['Cook the rice.', 'Fry 2 tablespoons of green curry paste for a minute, add the sliced chicken and cook for 5 minutes.', 'Add the coconut milk, beans and pepper with a splash of water and simmer for 8 minutes. Serve with the rice.'],
  },
  {
    id: 'chicken-noodle-stir-fry', name: 'Chicken and vegetable noodle stir-fry', meals: ['lunch', 'dinner'], minutes: 20, serves: 2,
    items: [['chicken-breast-raw', 300], ['egg-noodles-cooked', 400], ['broccoli', 150], ['red-pepper', 100], ['carrot', 80], ['soy-sauce', 30], ['honey', 10], ['garlic', 6], ['vegetable-oil', 10]],
    steps: ['Mix the soy sauce and honey with a splash of water.', 'Stir-fry the sliced chicken in the oil for 5 minutes, then the vegetables and garlic for 4 minutes.', 'Add the noodles and the sauce and toss for 2 minutes.'],
  },
  {
    id: 'beef-bibimbap', name: 'Korean beef bibimbap', meals: ['lunch', 'dinner'], minutes: 25, serves: 1,
    items: [['beef-mince-5-raw', 125], ['rice-white-dry', 70], ['spinach', 60], ['carrot', 50], ['cucumber', 50], ['egg', 50], ['kimchi', 40], ['soy-sauce', 10], ['vegetable-oil', 5]],
    steps: ['Cook the rice.', 'Brown the mince with the soy sauce and a little garlic, wilt the spinach, and fry the egg in the oil.', 'Top the rice with the beef, spinach, grated carrot, sliced cucumber, kimchi and the egg.'],
  },
  {
    id: 'prawn-poke-bowl', name: 'Prawn poke bowl', meals: ['lunch', 'dinner'], minutes: 20, serves: 1,
    items: [['prawns-cooked', 120], ['rice-white-dry', 70], ['edamame', 60], ['cucumber', 80], ['avocado', 50], ['mango', 60], ['soy-sauce', 15]],
    steps: ['Cook the rice and let it cool a little.', 'Toss the prawns in the soy sauce.', 'Fill a bowl with the rice, then the prawns, edamame, sliced cucumber, avocado and mango.'],
  },
  {
    id: 'chicken-souvlaki', name: 'Chicken souvlaki with pita and tzatziki', meals: ['lunch', 'dinner'], minutes: 30, serves: 2,
    items: [['chicken-breast-raw', 300], ['olive-oil', 10], ['lemon', 20], ['pita', 120], ['tzatziki', 100], ['tomato', 150], ['cucumber', 100], ['onion', 40]],
    steps: ['Toss the chicken pieces with the oil, lemon juice, oregano and garlic, and leave them for 10 minutes.', 'Grill or pan-fry them on skewers for 10 to 12 minutes, turning them.', 'Serve with the warm pitas, tzatziki and a chopped tomato, cucumber and onion salad.'],
  },
  {
    id: 'moroccan-chicken-soup', name: 'Moroccan chicken, lentil and chickpea soup', meals: ['lunch', 'dinner'], minutes: 45, serves: 4,
    items: [['chicken-breast-raw', 300], ['red-lentils-dry', 100], ['chickpeas-cooked', 240], ['tomatoes-canned', 400], ['onion', 150], ['carrot', 100], ['olive-oil', 15], ['lemon', 30]],
    steps: ['Soften the chopped onion and carrot in the oil with cumin, cinnamon and ginger for 6 minutes.', 'Add the diced chicken, lentils, tomatoes and a litre of water, and simmer for 25 minutes.', 'Stir in the chickpeas for 5 minutes and finish with the lemon juice and chopped coriander.'],
  },
  {
    id: 'jollof-rice-chicken', name: 'Jollof rice with chicken', meals: ['lunch', 'dinner'], minutes: 60, serves: 4,
    items: [['chicken-thigh-raw', 500], ['rice-white-dry', 250], ['tomatoes-canned', 400], ['red-pepper', 150], ['onion', 150], ['vegetable-oil', 20]],
    steps: ['Blend the tomatoes, pepper and half the onion until smooth.', 'Brown the chicken in the oil and take it out, then fry the rest of the onion and cook the blended sauce for 10 minutes with thyme, curry powder and a stock cube.', 'Stir in the washed rice, the chicken and 400 ml of water, cover and cook on a low heat for 25 to 30 minutes.'],
  },
  {
    id: 'beef-kofta-couscous', name: 'Beef kofta with couscous and yogurt', meals: ['lunch', 'dinner'], minutes: 30, serves: 2,
    items: [['beef-mince-5-raw', 250], ['onion', 50], ['garlic', 6], ['olive-oil', 5], ['couscous-cooked', 300], ['cucumber', 100], ['tomato', 100], ['greek-yogurt-0', 100]],
    steps: ['Mix the mince with the grated onion, garlic, cumin and parsley, and shape it into 8 fingers.', 'Fry or grill them in the oil for 8 to 10 minutes, turning them.', 'Serve on the couscous with chopped cucumber and tomato and the yogurt.'],
  },
  {
    id: 'edamame-snack', name: 'Edamame with sea salt', meals: ['snack'], minutes: 5, serves: 1,
    items: [['edamame', 150]],
    steps: ['Boil or microwave the edamame for 3 to 4 minutes.', 'Sprinkle with sea salt and a pinch of chilli.'],
  },
  {
    id: 'hummus-veg-pita', name: 'Hummus with vegetable sticks and pita', meals: ['snack'], minutes: 5, serves: 1,
    items: [['hummus', 60], ['carrot', 80], ['cucumber', 80], ['pita', 30]],
    steps: ['Cut the carrot and cucumber into sticks.', 'Warm the pita and serve it with the hummus and the sticks.'],
  },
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
/** 'mixed' is shown as International */
export type PlanStyle = 'desi' | 'mixed';
export interface PlanDay { name: string; meals: Record<Meal, [string, number][]> }
export interface MealPlan { id: string; goal: Goal; style: PlanStyle; name: string; note: string; days: PlanDay[] }

export const PLAN_STYLES: { id: PlanStyle; label: string; note: string }[] = [
  { id: 'desi', label: 'Desi', note: 'Roti, daal, karahi, tikka and chaat' },
  { id: 'mixed', label: 'International', note: 'Burrito bowls, Thai curry, souvlaki, bibimbap and more' },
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
    id: 'lose', goal: 'lose', style: 'mixed', name: 'Lose fat, international', note: 'High protein at every meal, so a smaller target is easier to keep to.',
    days: [
      day('Day 1', [['yogurt-granola', 1]], [['turkey-wrap', 1]], [['chicken-burrito-bowl', 1]], [['cottage-pineapple', 1]]),
      day('Day 2', [['shakshuka', 1]], [['chicken-souvlaki', 1]], [['teriyaki-salmon-bowl', 1]], [['edamame-snack', 1]]),
      day('Day 3', [['bircher-muesli', 1]], [['moroccan-chicken-soup', 1]], [['beef-kofta-couscous', 1]], [['yogurt-granola', 1]]),
    ],
  },
  {
    id: 'maintain', goal: 'maintain', style: 'mixed', name: 'Maintain, international', note: 'Three meals and a snack from around the world: shakshuka, burrito bowls, Thai curry, poke bowls and fajitas.',
    days: [
      day('Day 1', [['overnight-oats', 1]], [['chicken-burrito-bowl', 1]], [['salmon-potatoes', 1]], [['pb-banana-toast', 1]]),
      day('Day 2', [['shakshuka', 1]], [['turkey-wrap', 1]], [['thai-green-curry', 1]], [['yogurt-granola', 1]]),
      day('Day 3', [['banana-oat-pancakes', 1]], [['prawn-poke-bowl', 1]], [['chicken-fajitas', 1]], [['hummus-veg-pita', 1]]),
    ],
  },
  {
    id: 'gain', goal: 'gain', style: 'mixed', name: 'Build muscle, international', note: 'A smoothie or toast as a fourth meal adds the calories without huge plates.',
    days: [
      day('Day 1', [['banana-oat-pancakes', 1]], [['chicken-burrito-bowl', 1.5]], [['beef-bean-chilli', 1.5]], [['protein-smoothie', 1], ['pb-banana-toast', 1]]),
      day('Day 2', [['breakfast-burrito', 1]], [['chicken-spinach-pasta', 1.5]], [['teriyaki-salmon-bowl', 1.5]], [['protein-smoothie', 1], ['yogurt-granola', 1]]),
      day('Day 3', [['overnight-oats', 1]], [['jollof-rice-chicken', 1.5]], [['beef-bibimbap', 1.5]], [['protein-smoothie', 1], ['cottage-pineapple', 1]]),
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
