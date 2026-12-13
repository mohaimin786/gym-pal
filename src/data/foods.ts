/*
  Gym Pal's food list. Values are per 100 g (per 100 ml for drinks), rounded typical values from public food
  composition tables and common recipes. Cooked dishes, restaurant food and brands vary, so the app calls these
  estimates; anyone can add their own foods. Restaurant menus, with numbers per item as sold, are in
  restaurants.ts and are added to the list at the end.
*/
import { RESTAURANT_FOODS } from './restaurants';

export type FoodCat = 'protein' | 'dairy' | 'grains' | 'fruit' | 'veg' | 'fats' | 'dish' | 'street' | 'fast' | 'sweet' | 'drink' | 'other';
export type Cuisine = 'pk' | 'in' | 'cn' | 'me' | 'jp' | 'kr' | 'th' | 'vn' | 'id' | 'it' | 'us' | 'uk' | 'mx' | 'latam' | 'af';

export interface Serving {
  label: string;
  /** weight; for restaurant items an approximate one */
  g: number;
  /** the numbers for exactly this serving, when known (restaurant items): used instead of g × the per-100 g values */
  m?: Macros;
  /** how many of this serving make the whole thing, such as 8 slices in a medium pizza */
  pieces?: number;
  /** what the serving belongs to, such as the crust of a pizza */
  group?: string;
}

/** where a restaurant item's numbers come from: pub, the restaurant's own; kcal, its calories with our protein,
    carbs and fat; est, our estimate */
export type Src = 'pub' | 'kcal' | 'est';

export interface Food {
  id: string;
  name: string;
  cat: FoodCat;
  /** per 100 g, or per 100 ml when ml is true */
  kcal: number;
  p: number;
  c: number;
  f: number;
  /** ready-made amounts, the first one is the default */
  servings: Serving[];
  /** other names and spellings, matched by search */
  aka?: string;
  cuisine?: Cuisine;
  /** measured in ml (drinks and milk) */
  ml?: boolean;
  /** made by the user on this device */
  mine?: boolean;
  /** restaurant items: the chain's id in restaurants.ts, where the numbers come from, and how they were made */
  brand?: string;
  src?: Src;
  note?: string;
  /** what one serving is called, such as slice, burger or box */
  unit?: string;
  /** counted in servings only, with no grams option */
  byPiece?: boolean;
  /** a plain food whose photo and icon this item shows */
  look?: string;
}

type Opt = { s?: [string, number][]; aka?: string; cu?: Cuisine; ml?: boolean };
type Row = [string, string, FoodCat, number, number, number, number, Opt?];

const rows: Row[] = [
  // protein
  ['chicken-breast-cooked', 'Chicken breast, cooked', 'protein', 165, 31, 0, 3.6, { s: [['1 breast', 150]], aka: 'murgh, chicken boneless' }],
  ['chicken-breast-raw', 'Chicken breast, raw', 'protein', 120, 22.5, 0, 2.6, { s: [['1 breast', 200]], aka: 'murgh, chicken boneless' }],
  ['chicken-thigh-cooked', 'Chicken thigh, skinless, cooked', 'protein', 209, 26, 0, 10.9, { s: [['1 thigh', 90]], aka: 'murgh' }],
  ['turkey-breast-cooked', 'Turkey breast, cooked', 'protein', 135, 30, 0, 1, { s: [['3 slices', 60]] }],
  ['beef-mince-5-raw', 'Beef mince 5% fat, raw', 'protein', 137, 21.4, 0, 5, { aka: 'qeema, keema, kheema, mince' }],
  ['beef-mince-5-cooked', 'Beef mince 5% fat, cooked', 'protein', 164, 26, 0, 6.4, { aka: 'qeema, keema, mince' }],
  ['beef-mince-20-cooked', 'Beef mince 20% fat, cooked', 'protein', 254, 26, 0, 17, { aka: 'qeema, keema, mince' }],
  ['sirloin-cooked', 'Sirloin steak, lean, cooked', 'protein', 201, 30, 0, 8, { s: [['1 steak', 170]], aka: 'beef steak' }],
  ['pork-loin-cooked', 'Pork loin, lean, cooked', 'protein', 187, 29, 0, 7],
  ['salmon-raw', 'Salmon fillet, raw', 'protein', 208, 20, 0, 13, { s: [['1 fillet', 130]], aka: 'machli, fish' }],
  ['salmon-cooked', 'Salmon fillet, cooked', 'protein', 206, 22, 0, 12.4, { s: [['1 fillet', 110]], aka: 'machli, fish' }],
  ['tuna-canned', 'Tuna, canned in water, drained', 'protein', 116, 26, 0, 0.8, { s: [['1 can', 112]], aka: 'tuna' }],
  ['cod-cooked', 'Cod, cooked', 'protein', 105, 23, 0, 0.9, { aka: 'machli, fish' }],
  ['prawns-cooked', 'Prawns, cooked', 'protein', 99, 24, 0.2, 0.3, { aka: 'jhinga, shrimp' }],
  ['egg', 'Egg, whole', 'protein', 143, 12.6, 0.7, 9.5, { s: [['1 large egg', 50], ['2 eggs', 100]], aka: 'anda, anday, boiled egg' }],
  ['egg-white', 'Egg white', 'protein', 52, 10.9, 0.7, 0.2, { s: [['1 egg white', 33]], aka: 'anday ki safedi' }],
  ['tofu-firm', 'Tofu, firm', 'protein', 144, 17.3, 2.8, 8.7],
  ['tempeh', 'Tempeh', 'protein', 192, 20.3, 7.6, 10.8],
  ['whey', 'Whey protein powder', 'protein', 400, 80, 8, 6, { s: [['1 scoop', 30]], aka: 'protein shake, protein powder' }],
  ['lentils-cooked', 'Lentils, cooked', 'protein', 116, 9, 20.1, 0.4, { aka: 'daal, dal, dhal, boiled lentils' }],
  ['red-lentils-dry', 'Red lentils, dry', 'protein', 358, 24, 63, 2.2, { aka: 'masoor daal, dal, dhal' }],
  ['chickpeas-cooked', 'Chickpeas, cooked', 'protein', 164, 8.9, 27.4, 2.6, { aka: 'chana, chole, kabuli chana, boiled' }],
  ['black-beans-cooked', 'Black beans, cooked', 'protein', 132, 8.9, 23.7, 0.5],
  ['kidney-beans-cooked', 'Kidney beans, cooked', 'protein', 127, 8.7, 22.8, 0.5, { aka: 'rajma, lobia' }],
  ['edamame', 'Edamame', 'protein', 121, 11.9, 8.9, 5.2],
  ['baked-beans', 'Baked beans, canned', 'protein', 94, 4.8, 21.1, 0.4, { s: [['half a can', 200]] }],
  ['chicken-thigh-raw', 'Chicken thigh, boneless, raw', 'protein', 121, 19.9, 0, 4.1, { s: [['1 thigh', 100]], aka: 'murgh, chicken boneless' }],
  ['mutton-cooked', 'Mutton (goat meat), cooked', 'protein', 143, 27.1, 0, 3, { s: [['1 serving', 120]], aka: 'bakra gosht, goat, gosht', cu: 'pk' }],
  ['lamb-cooked', 'Lamb, cooked', 'protein', 258, 25.5, 0, 16.5, { s: [['1 chop', 60]], aka: 'dumba, lamb chops' }],
  ['beef-cooked', 'Beef, boneless, cooked', 'protein', 210, 30, 0, 10, { s: [['1 serving', 120]], aka: 'gai ka gosht, bara gosht, beef boti' }],
  ['roast-chicken', 'Roast chicken, with skin', 'protein', 234, 27, 0, 14, { s: [['1 quarter (leg)', 200]], aka: 'murgh, whole chicken' }],
  ['omelette', 'Omelette, plain', 'protein', 154, 10.6, 0.6, 12, { s: [['2-egg omelette', 120]], aka: 'omelet, anda, khageena' }],
  ['fried-egg', 'Fried egg', 'protein', 196, 13.6, 0.8, 14.8, { s: [['1 egg', 46]], aka: 'anda fry, fried anda' }],
  ['moong-dal-dry', 'Moong daal, dry', 'protein', 347, 23.9, 62.6, 1.2, { s: [['1 cup', 200]], aka: 'mung, moong, dal', cu: 'pk' }],
  ['chana-dal-dry', 'Chana daal (split chickpeas), dry', 'protein', 372, 20.5, 61, 5.5, { s: [['1 cup', 200]], aka: 'dal, chickpeas', cu: 'pk' }],
  // dairy
  ['greek-yogurt-0', 'Greek yogurt, 0% fat', 'dairy', 59, 10.3, 3.6, 0.4, { s: [['1 pot', 170]] }],
  ['greek-yogurt-full', 'Greek yogurt, full fat', 'dairy', 97, 9, 4, 5, { s: [['1 pot', 170]] }],
  ['cottage-cheese', 'Cottage cheese, 2% fat', 'dairy', 84, 11, 4.3, 2.3],
  ['milk-whole', 'Milk, whole', 'dairy', 61, 3.2, 4.8, 3.3, { s: [['1 glass', 250], ['1 cup in tea', 50]], aka: 'doodh, full cream', ml: true }],
  ['milk-2', 'Milk, 2% fat', 'dairy', 50, 3.3, 4.8, 2, { s: [['1 glass', 250]], aka: 'doodh', ml: true }],
  ['milk-skimmed', 'Milk, skimmed', 'dairy', 34, 3.4, 5, 0.1, { s: [['1 glass', 250]], aka: 'doodh, low fat', ml: true }],
  ['soy-milk', 'Soy milk, unsweetened', 'dairy', 33, 3.3, 0.6, 1.8, { s: [['1 glass', 250]], ml: true }],
  ['oat-milk', 'Oat milk', 'dairy', 46, 1, 6.7, 1.5, { s: [['1 glass', 250]], ml: true }],
  ['cheddar', 'Cheddar cheese', 'dairy', 403, 25, 1.3, 33, { s: [['1 slice', 25]], aka: 'cheese slice' }],
  ['mozzarella', 'Mozzarella', 'dairy', 300, 22, 2.2, 22, { s: [['1 ball', 125]] }],
  ['feta', 'Feta', 'dairy', 264, 14.2, 4.1, 21.3],
  ['parmesan', 'Parmesan', 'dairy', 392, 35.8, 3.2, 25.8, { s: [['1 tbsp grated', 5]] }],
  ['cream-cheese', 'Cream cheese', 'dairy', 342, 5.9, 4.1, 34],
  ['butter', 'Butter', 'dairy', 717, 0.9, 0.1, 81, { s: [['1 tsp', 5]], aka: 'makhan, makkhan' }],
  ['yogurt-plain', 'Yogurt, plain (dahi)', 'dairy', 61, 3.5, 4.7, 3.3, { s: [['1 bowl', 150], ['1 cup', 245]], aka: 'dahi, curd', cu: 'pk' }],
  ['paneer', 'Paneer', 'dairy', 291, 18.5, 2.5, 23, { s: [['1 serving', 100]], aka: 'cottage cheese, indian cheese', cu: 'pk' }],
  // grains
  ['rice-white-cooked', 'White rice, cooked', 'grains', 130, 2.7, 28.2, 0.3, { s: [['1 cup', 160], ['1 plate', 250]], aka: 'chawal, boiled rice, plain rice, basmati' }],
  ['rice-white-dry', 'White rice, dry', 'grains', 365, 7.1, 80, 0.7, { aka: 'chawal, basmati, uncooked' }],
  ['rice-brown-cooked', 'Brown rice, cooked', 'grains', 123, 2.7, 25.6, 1, { s: [['1 cup', 160]], aka: 'chawal' }],
  ['pasta-cooked', 'Pasta, cooked', 'grains', 158, 5.8, 30.9, 0.9],
  ['pasta-dry', 'Pasta, dry', 'grains', 371, 13, 75, 1.5],
  ['pasta-wholewheat-cooked', 'Wholewheat pasta, cooked', 'grains', 149, 6, 30.1, 1.7],
  ['oats', 'Rolled oats', 'grains', 379, 13.2, 67.7, 6.5, { s: [['1 bowl', 50]], aka: 'jai, porridge, daliya' }],
  ['bread-wholemeal', 'Bread, wholemeal', 'grains', 247, 13, 41, 3.4, { s: [['1 slice', 36]], aka: 'brown bread, atta bread' }],
  ['bread-white', 'Bread, white', 'grains', 265, 9, 49, 3.2, { s: [['1 slice', 30]], aka: 'double roti, sandwich bread' }],
  ['bagel', 'Bagel, plain', 'grains', 250, 10, 48.9, 1.5, { s: [['1 bagel', 95]] }],
  ['tortilla', 'Tortilla wrap, wheat', 'grains', 304, 8.2, 50, 7.9, { s: [['1 wrap', 62]], aka: 'wrap' }],
  ['potato-raw', 'Potato, raw', 'grains', 77, 2, 17, 0.1, { aka: 'aloo' }],
  ['potato-boiled', 'Potato, boiled', 'grains', 87, 1.9, 20.1, 0.1, { aka: 'aloo, ubla aloo' }],
  ['sweet-potato-baked', 'Sweet potato, baked', 'grains', 90, 2, 20.7, 0.2, { s: [['1 medium', 150]], aka: 'shakarkandi' }],
  ['quinoa-cooked', 'Quinoa, cooked', 'grains', 120, 4.4, 21.3, 1.9],
  ['couscous-cooked', 'Couscous, cooked', 'grains', 112, 3.8, 23.2, 0.2],
  ['egg-noodles-cooked', 'Egg noodles, cooked', 'grains', 138, 4.5, 25.2, 2.1],
  ['granola', 'Granola', 'grains', 471, 10, 64, 20, { s: [['1 serving', 45]] }],
  ['corn-flakes', 'Corn flakes', 'grains', 357, 7.5, 84, 0.4, { s: [['1 bowl', 30]] }],
  ['rice-cakes', 'Rice cakes', 'grains', 387, 8.2, 81.5, 2.8, { s: [['1 cake', 9]] }],
  ['popcorn', 'Popcorn, air-popped', 'grains', 387, 13, 78, 4.5],
  ['atta', 'Whole wheat flour (atta)', 'grains', 340, 13.2, 72, 2.5, { s: [['1 cup', 120]], aka: 'aata, chakki atta, gandum', cu: 'pk' }],
  ['maida', 'White flour (maida)', 'grains', 364, 10.3, 76.3, 1, { s: [['1 cup', 125]], aka: 'all-purpose flour, plain flour' }],
  ['besan', 'Gram flour (besan)', 'grains', 387, 22.4, 57.8, 6.7, { s: [['1 tbsp', 10]], aka: 'chickpea flour', cu: 'pk' }],
  ['sooji', 'Semolina (sooji)', 'grains', 360, 12.7, 72.8, 1.1, { s: [['1 tbsp', 12]], aka: 'suji, rava', cu: 'pk' }],
  ['roti', 'Roti (chapati)', 'grains', 271, 9, 52, 3, { s: [['1 medium roti', 45], ['1 large roti', 65], ['1 small roti', 30]], aka: 'chapati, chapatti, phulka, rotti, chapatti', cu: 'pk' }],
  ['tandoori-roti', 'Tandoori roti', 'grains', 279, 9, 55, 2.5, { s: [['1 roti', 90]], aka: 'tandoor roti, khamiri roti', cu: 'pk' }],
  ['naan', 'Naan', 'grains', 290, 9, 50, 6, { s: [['1 naan', 100]], aka: 'nan, tandoori naan', cu: 'pk' }],
  ['roghni-naan', 'Roghni naan', 'grains', 321, 9, 50, 9.5, { s: [['1 naan', 110]], aka: 'roghani naan, kulcha', cu: 'pk' }],
  ['paratha', 'Paratha', 'grains', 325, 7, 45, 13, { s: [['1 paratha', 100]], aka: 'parata, parotha, parantha, lachha paratha', cu: 'pk' }],
  ['aloo-paratha', 'Aloo paratha', 'grains', 252, 5.5, 35, 10, { s: [['1 paratha', 150]], aka: 'potato paratha, aalu paratha', cu: 'pk' }],
  ['anda-paratha', 'Anda paratha (egg paratha)', 'grains', 282, 9, 30, 14, { s: [['1 paratha with egg', 150]], aka: 'egg paratha', cu: 'pk' }],
  ['puri', 'Puri', 'grains', 349, 7, 42, 17, { s: [['1 puri', 30]], aka: 'poori', cu: 'pk' }],
  ['sheermal', 'Sheermal', 'grains', 330, 8, 52, 10, { s: [['1 sheermal', 100]], aka: 'sheer mal', cu: 'pk' }],
  ['makki-roti', 'Makki ki roti', 'grains', 302, 6, 48, 9.5, { s: [['1 roti', 80]], aka: 'makai roti, corn roti', cu: 'pk' }],
  ['pita', 'Pita bread', 'grains', 275, 9.1, 55.7, 1.2, { s: [['1 pita', 60]], aka: 'khubz, arabic bread', cu: 'me' }],
  ['instant-noodles', 'Instant noodles (dry weight)', 'grains', 447, 9, 60, 19, { s: [['1 pack', 75]], aka: 'noodles, cup noodles, ramen' }],
  ['injera', 'Injera', 'grains', 147, 4.5, 30, 1, { s: [['1 injera', 125]], aka: 'enjera', cu: 'af' }],
  // fruit
  ['banana', 'Banana', 'fruit', 89, 1.1, 22.8, 0.3, { s: [['1 medium', 118]], aka: 'kela' }],
  ['apple', 'Apple', 'fruit', 52, 0.3, 13.8, 0.2, { s: [['1 medium', 182]], aka: 'seb' }],
  ['orange', 'Orange', 'fruit', 47, 0.9, 11.8, 0.1, { s: [['1 medium', 131]], aka: 'malta' }],
  ['blueberries', 'Blueberries', 'fruit', 57, 0.7, 14.5, 0.3, { s: [['1 handful', 80]] }],
  ['strawberries', 'Strawberries', 'fruit', 32, 0.7, 7.7, 0.3, { s: [['1 handful', 80]] }],
  ['raspberries', 'Raspberries', 'fruit', 52, 1.2, 11.9, 0.7, { s: [['1 handful', 80]] }],
  ['grapes', 'Grapes', 'fruit', 69, 0.7, 18.1, 0.2, { aka: 'angoor' }],
  ['mango', 'Mango', 'fruit', 60, 0.8, 15, 0.4, { aka: 'aam, chaunsa, sindhri, anwar ratol' }],
  ['pineapple', 'Pineapple', 'fruit', 50, 0.5, 13.1, 0.1, { aka: 'ananas' }],
  ['kiwi', 'Kiwi', 'fruit', 61, 1.1, 14.7, 0.5, { s: [['1 kiwi', 75]] }],
  ['pear', 'Pear', 'fruit', 57, 0.4, 15.2, 0.1, { s: [['1 medium', 178]], aka: 'nashpati' }],
  ['watermelon', 'Watermelon', 'fruit', 30, 0.6, 7.6, 0.2, { aka: 'tarbooz, tarbuz' }],
  ['dates', 'Medjool dates', 'fruit', 277, 1.8, 75, 0.2, { s: [['1 date', 24]], aka: 'khajoor, khajur, aseel' }],
  ['raisins', 'Raisins', 'fruit', 299, 3.1, 79.2, 0.5, { aka: 'kishmish' }],
  ['avocado', 'Avocado', 'fruit', 160, 2, 8.5, 14.7, { s: [['half', 75]] }],
  ['guava', 'Guava (amrood)', 'fruit', 68, 2.6, 14.3, 1, { s: [['1 guava', 100]], aka: 'amrood, amrud', cu: 'pk' }],
  ['kinnow', 'Kinnow (mandarin)', 'fruit', 53, 0.8, 13.3, 0.3, { s: [['1 kinnow', 130]], aka: 'kinoo, mandarin, tangerine', cu: 'pk' }],
  ['pomegranate', 'Pomegranate (anaar)', 'fruit', 83, 1.7, 18.7, 1.2, { s: [['half', 140]], aka: 'anaar, anar', cu: 'pk' }],
  ['papaya', 'Papaya (papita)', 'fruit', 43, 0.5, 10.8, 0.3, { s: [['1 cup', 145]], aka: 'papita' }],
  ['lychee', 'Lychee', 'fruit', 66, 0.8, 16.5, 0.4, { s: [['10 lychees', 100]], aka: 'leechi, litchi' }],
  ['chikoo', 'Chikoo (sapodilla)', 'fruit', 83, 0.4, 20, 1.1, { s: [['1 chikoo', 100]], aka: 'cheeku, sapodilla', cu: 'pk' }],
  ['apricot', 'Apricot (khubani)', 'fruit', 48, 1.4, 11.1, 0.4, { s: [['1 apricot', 35]], aka: 'khubani' }],
  ['peach', 'Peach (aaru)', 'fruit', 39, 0.9, 9.5, 0.3, { s: [['1 peach', 150]], aka: 'aaru, aadu' }],
  ['plum', 'Plum (aloo bukhara)', 'fruit', 46, 0.7, 11.4, 0.3, { s: [['1 plum', 65]], aka: 'aloo bukhara, alu bukhara' }],
  ['melon', 'Melon (kharbooza)', 'fruit', 34, 0.8, 8.2, 0.2, { s: [['1 slice', 150]], aka: 'kharbooza, kharbuza, cantaloupe' }],
  ['fig', 'Fig, fresh (anjeer)', 'fruit', 74, 0.8, 19.2, 0.3, { s: [['1 fig', 50]], aka: 'anjeer, anjir' }],
  ['jamun', 'Jamun (java plum)', 'fruit', 60, 0.7, 15.6, 0.2, { s: [['1 handful', 80]], aka: 'jaman', cu: 'pk' }],
  // veg
  ['broccoli', 'Broccoli', 'veg', 34, 2.8, 6.6, 0.4],
  ['spinach', 'Spinach', 'veg', 23, 2.9, 3.6, 0.4, { aka: 'palak' }],
  ['carrot', 'Carrot', 'veg', 41, 0.9, 9.6, 0.2, { s: [['1 medium', 61]], aka: 'gajar' }],
  ['tomato', 'Tomato', 'veg', 18, 0.9, 3.9, 0.2, { s: [['1 medium', 123]], aka: 'tamatar' }],
  ['tomatoes-canned', 'Chopped tomatoes, canned', 'veg', 21, 1.1, 3.8, 0.1, { s: [['1 can', 400]] }],
  ['cucumber', 'Cucumber', 'veg', 15, 0.7, 3.6, 0.1, { aka: 'kheera' }],
  ['red-pepper', 'Red pepper', 'veg', 31, 1, 6, 0.3, { s: [['1 pepper', 150]], aka: 'shimla mirch, capsicum, bell pepper' }],
  ['onion', 'Onion', 'veg', 40, 1.1, 9.3, 0.1, { s: [['1 medium', 110]], aka: 'pyaz, piyaz' }],
  ['mushrooms', 'Mushrooms', 'veg', 22, 3.1, 3.3, 0.3, { aka: 'khumbi' }],
  ['courgette', 'Courgette', 'veg', 17, 1.2, 3.1, 0.3],
  ['green-beans', 'Green beans', 'veg', 31, 1.8, 7, 0.2, { aka: 'phali' }],
  ['peas', 'Peas, cooked', 'veg', 84, 5.4, 15.6, 0.2, { aka: 'matar' }],
  ['sweetcorn', 'Sweetcorn', 'veg', 86, 3.3, 19, 1.4, { aka: 'makai, corn' }],
  ['salad-leaves', 'Salad leaves', 'veg', 15, 1.4, 2.9, 0.2, { aka: 'salad, lettuce' }],
  ['cauliflower', 'Cauliflower', 'veg', 25, 1.9, 5, 0.3, { aka: 'gobi, phool gobi' }],
  ['kale', 'Kale', 'veg', 35, 2.9, 4.4, 1.5],
  ['cabbage', 'Cabbage', 'veg', 25, 1.3, 5.8, 0.1, { aka: 'band gobi' }],
  ['asparagus', 'Asparagus', 'veg', 20, 2.2, 3.9, 0.1],
  ['garlic', 'Garlic', 'veg', 149, 6.4, 33, 0.5, { s: [['1 clove', 3]], aka: 'lehsan, lahsun' }],
  ['okra', 'Okra (bhindi)', 'veg', 33, 1.9, 7.5, 0.2, { aka: 'bhindi, lady finger', cu: 'pk' }],
  ['eggplant', 'Eggplant (baingan)', 'veg', 25, 1, 5.9, 0.2, { s: [['1 medium', 300]], aka: 'baingan, brinjal, aubergine', cu: 'pk' }],
  ['bottle-gourd', 'Bottle gourd (lauki)', 'veg', 14, 0.6, 3.4, 0, { aka: 'lauki, ghiya, kaddu', cu: 'pk' }],
  ['bitter-gourd', 'Bitter gourd (karela)', 'veg', 17, 1, 3.7, 0.2, { aka: 'karela', cu: 'pk' }],
  ['turnip', 'Turnip (shaljam)', 'veg', 28, 0.9, 6.4, 0.1, { aka: 'shaljam, shalgam', cu: 'pk' }],
  ['radish', 'Radish (mooli)', 'veg', 16, 0.7, 3.4, 0.1, { aka: 'mooli', cu: 'pk' }],
  ['mustard-greens', 'Mustard greens (sarson)', 'veg', 27, 2.9, 4.7, 0.4, { aka: 'sarson, saag', cu: 'pk' }],
  ['taro', 'Taro root (arvi)', 'veg', 112, 1.5, 26.5, 0.2, { aka: 'arvi', cu: 'pk' }],
  ['lemon', 'Lemon', 'veg', 29, 1.1, 9.3, 0.3, { s: [['1 lemon', 60]], aka: 'nimbu, lime' }],
  ['kimchi', 'Kimchi', 'veg', 15, 1.1, 2.4, 0.5, { s: [['1 side dish', 50]], aka: 'kimchee', cu: 'kr' }],
  // fats
  ['olive-oil', 'Olive oil', 'fats', 884, 0, 0, 100, { s: [['1 tbsp', 14]], aka: 'zaitoon tel' }],
  ['peanut-butter', 'Peanut butter', 'fats', 588, 25, 20, 50, { s: [['1 tbsp', 16]], aka: 'moongphali' }],
  ['almonds', 'Almonds', 'fats', 579, 21.2, 21.6, 49.9, { s: [['1 handful', 30]], aka: 'badam' }],
  ['walnuts', 'Walnuts', 'fats', 654, 15.2, 13.7, 65.2, { s: [['1 handful', 30]], aka: 'akhrot' }],
  ['cashews', 'Cashews', 'fats', 553, 18.2, 30.2, 43.9, { s: [['1 handful', 30]], aka: 'kaju' }],
  ['peanuts', 'Peanuts', 'fats', 567, 25.8, 16.1, 49.2, { s: [['1 handful', 30]], aka: 'moongphali, mungphali' }],
  ['chia', 'Chia seeds', 'fats', 486, 16.5, 42.1, 30.7, { s: [['1 tbsp', 10]] }],
  ['pumpkin-seeds', 'Pumpkin seeds', 'fats', 559, 30.2, 10.7, 49, { s: [['1 tbsp', 10]] }],
  ['hummus', 'Hummus', 'fats', 166, 7.9, 14.3, 9.6, { s: [['2 tbsp', 30]] }],
  ['mayonnaise', 'Mayonnaise', 'fats', 680, 1, 0.6, 75, { s: [['1 tbsp', 14]], aka: 'mayo' }],
  ['coconut-milk', 'Coconut milk, canned', 'fats', 230, 2.3, 5.5, 23.8, { aka: 'nariyal' }],
  ['dark-chocolate', 'Dark chocolate, 70%', 'fats', 598, 7.8, 45.9, 42.6, { s: [['2 squares', 20]], aka: 'chocolate' }],
  ['ghee', 'Ghee', 'fats', 876, 0.3, 0, 99.5, { s: [['1 tbsp', 13], ['1 tsp', 4.5]], aka: 'desi ghee, clarified butter', cu: 'pk' }],
  ['vegetable-oil', 'Cooking oil (vegetable)', 'fats', 884, 0, 0, 100, { s: [['1 tbsp', 14], ['1 tsp', 4.5]], aka: 'tel, canola oil, sunflower oil, banaspati' }],
  // dish
  ['chicken-biryani', 'Chicken biryani', 'dish', 176, 8.5, 21, 6.5, { s: [['1 plate', 350], ['half plate', 175]], aka: 'biriyani, biriani, chawal, sindhi biryani', cu: 'pk' }],
  ['beef-biryani', 'Beef or mutton biryani', 'dish', 188, 9, 20, 8, { s: [['1 plate', 350], ['half plate', 175]], aka: 'mutton biryani, biriyani, bakra', cu: 'pk' }],
  ['chicken-pulao', 'Chicken pulao', 'dish', 161, 7, 22, 5, { s: [['1 plate', 350], ['half plate', 175]], aka: 'yakhni pulao, pilau, pulav, chawal', cu: 'pk' }],
  ['mutton-pulao', 'Mutton or beef pulao', 'dish', 175, 8, 21, 6.5, { s: [['1 plate', 350], ['half plate', 175]], aka: 'yakhni pulao, beef pulao, kabuli pulao', cu: 'pk' }],
  ['chicken-karahi', 'Chicken karahi', 'dish', 184, 15, 4, 12, { s: [['1 bowl', 250], ['half bowl', 125]], aka: 'kadai, karahi gosht, murgh karahi', cu: 'pk' }],
  ['mutton-karahi', 'Mutton karahi', 'dish', 212, 14, 3, 16, { s: [['1 bowl', 250], ['half bowl', 125]], aka: 'goat karahi, bakra karahi, shinwari, peshawari, kadai', cu: 'pk' }],
  ['chicken-qorma', 'Chicken qorma', 'dish', 194, 12, 5, 14, { s: [['1 bowl', 250]], aka: 'korma, kurma, murgh qorma', cu: 'pk' }],
  ['chicken-salan', 'Chicken curry (salan)', 'dish', 150, 12, 4, 9.5, { s: [['1 bowl', 250]], aka: 'murgh salan, chicken shorba', cu: 'pk' }],
  ['beef-nihari', 'Nihari', 'dish', 167, 12, 5, 11, { s: [['1 bowl', 300]], aka: 'nahari, nehari, beef nihari', cu: 'pk' }],
  ['haleem', 'Haleem', 'dish', 134, 8, 12, 6, { s: [['1 bowl', 300]], aka: 'daleem, khichra', cu: 'pk' }],
  ['daal-masoor', 'Daal (masoor or moong)', 'dish', 112, 6, 14, 3.5, { s: [['1 bowl', 250]], aka: 'dal, dhal, masoor ki daal, moong daal, lentil curry', cu: 'pk' }],
  ['daal-chana', 'Daal chana', 'dish', 142, 7.5, 18, 4.5, { s: [['1 bowl', 250]], aka: 'chana dal, dal, dhal', cu: 'pk' }],
  ['daal-mash', 'Daal mash', 'dish', 129, 7, 14, 5, { s: [['1 bowl', 250]], aka: 'mash ki daal, urad dal, dal', cu: 'pk' }],
  ['daal-chawal', 'Daal chawal', 'dish', 120, 4.2, 21.8, 1.7, { s: [['1 plate', 450]], aka: 'dal chawal, dal rice', cu: 'pk' }],
  ['chana-masala', 'Chana masala (cholay)', 'dish', 141, 6, 18, 5, { s: [['1 bowl', 250]], aka: 'chholay, chole, cholay, chickpea curry, chana salan', cu: 'pk' }],
  ['rajma', 'Rajma or lobia curry', 'dish', 124, 6, 16, 4, { s: [['1 bowl', 250]], aka: 'lobia, kidney beans, red beans', cu: 'pk' }],
  ['aloo-gosht', 'Aloo gosht', 'dish', 140, 9, 7, 8.5, { s: [['1 bowl', 250]], aka: 'salan, shorba, potato meat curry', cu: 'pk' }],
  ['aloo-sabzi', 'Aloo sabzi', 'dish', 113, 2, 14, 5.5, { s: [['1 bowl', 200]], aka: 'aloo bhujia, aloo ki bhujia, potato curry', cu: 'pk' }],
  ['mixed-sabzi', 'Mixed vegetable curry', 'dish', 90, 2.2, 9, 5, { s: [['1 bowl', 200]], aka: 'sabzi, mix veg, tarkari', cu: 'pk' }],
  ['bhindi-masala', 'Bhindi masala', 'dish', 103, 2, 8, 7, { s: [['1 bowl', 200]], aka: 'bhindi, okra curry', cu: 'pk' }],
  ['baingan-bharta', 'Baingan bharta', 'dish', 103, 2, 8, 7, { s: [['1 bowl', 200]], aka: 'bhurtha, eggplant', cu: 'pk' }],
  ['saag', 'Saag', 'dish', 90, 3, 6, 6, { s: [['1 bowl', 250]], aka: 'sarson ka saag, mustard greens', cu: 'pk' }],
  ['palak-paneer', 'Palak paneer', 'dish', 152, 7, 5, 11.5, { s: [['1 bowl', 250]], aka: 'saag paneer, spinach paneer', cu: 'pk' }],
  ['keema', 'Keema', 'dish', 202, 15, 4, 14, { s: [['1 bowl', 200]], aka: 'qeema, kheema, mince curry', cu: 'pk' }],
  ['keema-aloo', 'Aloo or matar keema', 'dish', 171, 11, 7, 11, { s: [['1 bowl', 250]], aka: 'aloo keema, matar qeema, qeema aloo', cu: 'pk' }],
  ['kofta-curry', 'Kofta curry', 'dish', 181, 11, 6, 12.5, { s: [['1 bowl (3 koftay)', 250]], aka: 'koftay, kofte', cu: 'pk' }],
  ['egg-curry', 'Egg curry (anda salan)', 'dish', 151, 8, 5, 11, { s: [['1 bowl (2 eggs)', 250]], aka: 'anda salan, anday ka salan', cu: 'pk' }],
  ['anda-bhurji', 'Anda bhurji', 'dish', 191, 11, 3, 15, { s: [['2 eggs', 130]], aka: 'egg bhurji, anday, scrambled eggs, khageena', cu: 'pk' }],
  ['chicken-handi', 'Chicken handi', 'dish', 190, 13, 4, 13.5, { s: [['1 bowl', 250]], aka: 'murgh handi', cu: 'pk' }],
  ['butter-chicken', 'Butter chicken', 'dish', 158, 12, 5, 10, { s: [['1 bowl', 250]], aka: 'murgh makhani, chicken makhani', cu: 'pk' }],
  ['chicken-jalfrezi', 'Chicken jalfrezi', 'dish', 122, 12, 5, 6, { s: [['1 bowl', 250]], aka: 'jalfraizi', cu: 'pk' }],
  ['chicken-tikka', 'Chicken tikka', 'dish', 153, 25, 2, 5, { s: [['1 leg or breast piece', 150], ['1 boti', 25]], aka: 'tikka boti, bbq, tandoori chicken', cu: 'pk' }],
  ['malai-boti', 'Malai boti', 'dish', 210, 20, 2, 13.5, { s: [['6 pieces', 150]], aka: 'reshmi kebab, malai tikka, bbq', cu: 'pk' }],
  ['seekh-kebab', 'Seekh kebab', 'dish', 233, 17, 3, 17, { s: [['1 kebab', 60]], aka: 'sikh kabab, seekh kabab, bbq', cu: 'pk' }],
  ['chapli-kebab', 'Chapli kebab', 'dish', 259, 16, 6, 19, { s: [['1 kebab', 100]], aka: 'chapli kabab, peshawari', cu: 'pk' }],
  ['shami-kebab', 'Shami kebab', 'dish', 195, 12, 12, 11, { s: [['1 kebab', 50]], aka: 'shami kabab', cu: 'pk' }],
  ['sajji', 'Sajji', 'dish', 190, 25, 0, 10, { s: [['quarter chicken', 200]], aka: 'balochi sajji, roast chicken', cu: 'pk' }],
  ['chargha', 'Chargha', 'dish', 240, 22, 3, 15.5, { s: [['quarter chicken', 200]], aka: 'charga, steam roast', cu: 'pk' }],
  ['paya', 'Paya', 'dish', 120, 10, 2, 8, { s: [['1 bowl', 300]], aka: 'paye, trotters', cu: 'pk' }],
  ['fish-fry', 'Fried fish (Lahori)', 'dish', 234, 18, 9, 14, { s: [['1 piece', 100], ['quarter kg', 250]], aka: 'lahori machli, fish pakora, machli fry', cu: 'pk' }],
  ['kadhi-pakora', 'Kadhi pakora', 'dish', 111, 4, 9, 6.5, { s: [['1 bowl', 250]], aka: 'karhi, kadhi', cu: 'pk' }],
  ['raita', 'Raita', 'dish', 57, 3, 4.5, 3, { s: [['1 small bowl', 100]], aka: 'dahi raita, kheera raita', cu: 'pk' }],
  ['halwa-puri', 'Halwa puri (plate)', 'dish', 245, 5.5, 31, 11, { s: [['1 plate (2 puri, halwa, chana)', 290]], aka: 'puri, poori, nashta, breakfast', cu: 'pk' }],
  ['chicken-corn-soup', 'Chicken corn soup', 'dish', 59, 4, 7, 1.7, { s: [['1 bowl', 250]], aka: 'chicken soup, corn soup', cu: 'pk' }],
  ['chicken-chow-mein', 'Chicken chow mein', 'dish', 162, 8, 20, 5.5, { s: [['1 plate', 300]], aka: 'chowmein, noodles', cu: 'cn' }],
  ['egg-fried-rice', 'Egg fried rice', 'dish', 166, 5, 24, 5.5, { s: [['1 plate', 300]], aka: 'chicken fried rice, chawal', cu: 'cn' }],
  ['chicken-manchurian', 'Chicken manchurian', 'dish', 161, 11, 10, 8.5, { s: [['1 serving', 250]], aka: 'manchurian', cu: 'cn' }],
  ['chilli-chicken', 'Chilli chicken', 'dish', 212, 15, 12, 11.5, { s: [['1 serving', 200]], aka: 'chili chicken, dry chilli', cu: 'cn' }],
  ['sweet-sour-chicken', 'Sweet and sour chicken', 'dish', 218, 11, 22, 9.5, { s: [['1 serving', 250]], aka: 'sweet & sour', cu: 'cn' }],
  ['kung-pao', 'Kung pao chicken', 'dish', 165, 13, 8, 9, { s: [['1 serving', 250]], aka: 'gong bao', cu: 'cn' }],
  ['hot-sour-soup', 'Hot and sour soup', 'dish', 46, 3, 5, 1.5, { s: [['1 bowl', 250]], aka: 'hot & sour', cu: 'cn' }],
  ['dumplings', 'Dumplings, steamed', 'dish', 196, 9, 22, 8, { s: [['6 dumplings', 150]], aka: 'momos, gyoza, dim sum, jiaozi', cu: 'cn' }],
  ['masala-dosa', 'Masala dosa', 'dish', 164, 3.5, 25, 5.5, { s: [['1 dosa', 200]], aka: 'dosa', cu: 'in' }],
  ['idli', 'Idli', 'dish', 129, 4, 27, 0.5, { s: [['1 idli', 40]], aka: 'idly', cu: 'in' }],
  ['sambar', 'Sambar', 'dish', 62, 3, 8, 2, { s: [['1 bowl', 200]], aka: 'sambhar', cu: 'in' }],
  ['paneer-tikka', 'Paneer tikka', 'dish', 260, 15, 6, 19.5, { s: [['1 serving', 150]], aka: 'paneer', cu: 'in' }],
  ['chicken-tikka-masala', 'Chicken tikka masala', 'dish', 153, 12, 6, 9, { s: [['1 bowl', 250]], aka: 'tikka masala', cu: 'in' }],
  ['dal-makhani', 'Dal makhani', 'dish', 152, 6, 15, 7.5, { s: [['1 bowl', 250]], aka: 'daal makhani', cu: 'in' }],
  ['pav-bhaji', 'Pav bhaji', 'dish', 172, 4, 22, 7.5, { s: [['1 plate (2 pav)', 350]], aka: 'pao bhaji', cu: 'in' }],
  ['poha', 'Poha', 'dish', 130, 2.5, 22, 3.5, { s: [['1 plate', 200]], aka: 'pohe', cu: 'in' }],
  ['upma', 'Upma', 'dish', 130, 3.5, 20, 4, { s: [['1 bowl', 200]], aka: 'uppuma', cu: 'in' }],
  ['shish-tawook', 'Shish tawook', 'dish', 167, 24, 2, 7, { s: [['1 skewer', 100]], aka: 'shish taouk, chicken shish', cu: 'me' }],
  ['kabsa', 'Kabsa (chicken and rice)', 'dish', 161, 9, 20, 5, { s: [['1 plate', 400]], aka: 'machboos, majboos, arabic rice', cu: 'me' }],
  ['mandi', 'Mandi (chicken or lamb rice)', 'dish', 178, 10, 20, 6.5, { s: [['1 plate', 400]], aka: 'arabic rice', cu: 'me' }],
  ['tabbouleh', 'Tabbouleh', 'dish', 120, 2, 10, 8, { s: [['1 bowl', 150]], aka: 'tabouli, salad', cu: 'me' }],
  ['baba-ganoush', 'Baba ganoush', 'dish', 130, 2, 7, 10.5, { s: [['2 tbsp', 30]], aka: 'mutabbal, eggplant dip', cu: 'me' }],
  ['shakshuka', 'Shakshuka', 'dish', 103, 6, 5, 6.5, { s: [['1 portion', 300]], aka: 'eggs in tomato', cu: 'me' }],
  ['ful-medames', 'Ful medames', 'dish', 109, 6.5, 14, 3, { s: [['1 bowl', 250]], aka: 'foul, fava beans', cu: 'me' }],
  ['koshari', 'Koshari', 'dish', 164, 5, 28, 3.5, { s: [['1 plate', 400]], aka: 'kushari', cu: 'me' }],
  ['sushi-nigiri', 'Sushi, nigiri', 'dish', 143, 7, 22, 3, { s: [['1 piece', 35]], aka: 'sushi', cu: 'jp' }],
  ['sushi-roll', 'Sushi roll (California roll)', 'dish', 146, 3.5, 24, 4, { s: [['8 pieces', 220]], aka: 'maki, sushi', cu: 'jp' }],
  ['ramen', 'Ramen (pork broth)', 'dish', 99, 4.5, 10, 4.5, { s: [['1 bowl', 600]], aka: 'tonkotsu, noodle soup', cu: 'jp' }],
  ['teriyaki-chicken', 'Teriyaki chicken with rice', 'dish', 157, 9, 20, 4.5, { s: [['1 plate', 400]], aka: 'teriyaki', cu: 'jp' }],
  ['miso-soup', 'Miso soup', 'dish', 37, 2.5, 4, 1.2, { s: [['1 bowl', 250]], aka: 'miso', cu: 'jp' }],
  ['pad-thai', 'Pad thai', 'dish', 179, 8, 22, 6.5, { s: [['1 plate', 350]], aka: 'thai noodles', cu: 'th' }],
  ['green-curry', 'Thai green curry (chicken)', 'dish', 142, 9, 5, 9.5, { s: [['1 bowl', 300]], aka: 'red curry, thai curry', cu: 'th' }],
  ['pho', 'Pho (beef noodle soup)', 'dish', 57, 4, 7, 1.4, { s: [['1 bowl', 700]], aka: 'pho bo', cu: 'vn' }],
  ['bibimbap', 'Bibimbap', 'dish', 140, 6, 20, 4, { s: [['1 bowl', 450]], aka: 'korean rice bowl', cu: 'kr' }],
  ['nasi-goreng', 'Nasi goreng', 'dish', 166, 6, 22, 6, { s: [['1 plate', 350]], aka: 'fried rice', cu: 'id' }],
  ['spaghetti-bolognese', 'Spaghetti bolognese', 'dish', 145, 7, 18, 5, { s: [['1 plate', 400]], aka: 'pasta, bolognaise', cu: 'it' }],
  ['lasagne', 'Lasagne', 'dish', 164, 9, 14, 8, { s: [['1 portion', 300]], aka: 'lasagna', cu: 'it' }],
  ['pasta-alfredo', 'Chicken alfredo pasta', 'dish', 190, 9, 17, 9.5, { s: [['1 plate', 350]], aka: 'white sauce pasta, creamy pasta', cu: 'it' }],
  ['mac-cheese', 'Mac and cheese', 'dish', 180, 7, 20, 8, { s: [['1 bowl', 250]], aka: 'macaroni cheese, macaroni', cu: 'us' }],
  ['caesar-salad', 'Chicken caesar salad', 'dish', 132, 10, 5, 8, { s: [['1 bowl', 300]], aka: 'salad', cu: 'us' }],
  ['club-sandwich', 'Club sandwich', 'dish', 227, 12, 20, 11, { s: [['1 sandwich', 250]], aka: 'sandwich', cu: 'us' }],
  ['grilled-cheese', 'Grilled cheese sandwich', 'dish', 334, 13, 30, 18, { s: [['1 sandwich', 120]], aka: 'cheese toastie, sandwich', cu: 'us' }],
  ['pancakes', 'Pancakes', 'dish', 227, 6.4, 28.3, 9.7, { s: [['3 pancakes', 120]], aka: 'hotcakes', cu: 'us' }],
  ['fish-chips', 'Fish and chips', 'dish', 232, 9, 23, 11.5, { s: [['1 portion', 450]], aka: 'fish n chips', cu: 'uk' }],
  ['guacamole', 'Guacamole', 'dish', 160, 2, 8.5, 13.5, { s: [['2 tbsp', 30]], aka: 'avocado dip', cu: 'mx' }],
  ['rice-beans', 'Rice and beans', 'dish', 138, 5, 25, 2, { s: [['1 plate', 300]], aka: 'arroz con frijoles, rice and peas', cu: 'latam' }],
  ['jollof-rice', 'Jollof rice', 'dish', 159, 3.5, 26, 4.5, { s: [['1 plate', 300]], aka: 'jollof', cu: 'af' }],
  ['fufu', 'Fufu', 'dish', 161, 1.5, 38, 0.3, { s: [['1 portion', 250]], aka: 'foofoo', cu: 'af' }],
  // street
  ['spring-roll', 'Spring roll, fried', 'street', 251, 5, 25, 14.5, { s: [['1 roll', 60]], aka: 'roll', cu: 'cn' }],
  ['vada-pav', 'Vada pav', 'street', 223, 5.5, 30, 9, { s: [['1 vada pav', 130]], aka: 'wada pav', cu: 'in' }],
  ['falafel', 'Falafel', 'street', 333, 13.3, 31.8, 17.8, { s: [['1 piece', 17], ['5 pieces', 85]], aka: 'taamiya, felafel', cu: 'me' }],
  ['shawarma', 'Chicken shawarma', 'street', 222, 11, 22, 10, { s: [['1 shawarma', 200], ['1 large wrap', 300]], aka: 'shawarma wrap, shwarma, shawerma', cu: 'me' }],
  ['doner-kebab', 'Doner kebab wrap', 'street', 214, 11, 20, 10, { s: [['1 wrap', 300]], aka: 'döner, gyro, gyros', cu: 'me' }],
  ['lahmacun', 'Lahmacun', 'street', 232, 10, 30, 8, { s: [['1 piece', 150]], aka: 'turkish pizza', cu: 'me' }],
  ['beef-taco', 'Beef taco', 'street', 221, 10, 17, 12.5, { s: [['1 taco', 100]], aka: 'tacos', cu: 'mx' }],
  ['chicken-burrito', 'Chicken burrito', 'street', 178, 9, 22, 6, { s: [['1 burrito', 350]], aka: 'burrito', cu: 'mx' }],
  ['quesadilla', 'Cheese quesadilla', 'street', 300, 13, 27, 15.5, { s: [['1 quesadilla', 180]], aka: 'quesadilla', cu: 'mx' }],
  ['nachos', 'Nachos with cheese', 'street', 338, 8, 36, 18, { s: [['1 plate', 200]], aka: 'nachos', cu: 'mx' }],
  ['empanada', 'Empanada', 'street', 278, 10, 28, 14, { s: [['1 empanada', 100]], aka: 'empanadas', cu: 'latam' }],
  ['samosa', 'Samosa (potato)', 'street', 264, 4.5, 30, 14, { s: [['1 samosa', 80]], aka: 'samosay, aloo samosa', cu: 'pk' }],
  ['chicken-samosa', 'Samosa (chicken or keema)', 'street', 280, 9, 25, 16, { s: [['1 samosa', 50]], aka: 'qeema samosa, patti samosa', cu: 'pk' }],
  ['pakora', 'Pakora', 'street', 281, 7, 25, 17, { s: [['1 plate', 100], ['1 pakora', 20]], aka: 'pakoray, pakoda, bhajia, bhaji', cu: 'pk' }],
  ['aloo-tikki', 'Aloo tikki', 'street', 181, 3, 23, 8.5, { s: [['1 tikki', 60]], aka: 'potato cutlet, aloo cutlet', cu: 'pk' }],
  ['chana-chaat', 'Chana chaat', 'street', 131, 6, 20, 3, { s: [['1 plate', 200]], aka: 'chaat, chholay chaat', cu: 'pk' }],
  ['dahi-bhallay', 'Dahi bhallay', 'street', 150, 5, 20, 5.5, { s: [['1 plate', 200]], aka: 'dahi bhalla, dahi baray, dahi vada', cu: 'pk' }],
  ['gol-gappay', 'Gol gappay', 'street', 181, 4, 30, 5, { s: [['6 pieces', 120]], aka: 'golgappa, pani puri, panipuri, puchka', cu: 'pk' }],
  ['fruit-chaat', 'Fruit chaat', 'street', 70, 0.8, 16, 0.3, { s: [['1 bowl', 200]], aka: 'chaat, fruit salad', cu: 'pk' }],
  ['bun-kebab', 'Bun kebab', 'street', 250, 10, 30, 10, { s: [['1 bun kebab', 150]], aka: 'anda shami burger, bun kabab', cu: 'pk' }],
  ['paratha-roll', 'Paratha roll (chicken)', 'street', 252, 11, 25, 12, { s: [['1 roll', 200]], aka: 'chicken roll, kathi roll, roll paratha', cu: 'pk' }],
  ['corn-cob', 'Roasted corn on the cob', 'street', 96, 3.4, 21, 1.5, { s: [['1 cob', 150]], aka: 'challi, bhutta, makai', cu: 'pk' }],
  ['nimko', 'Nimko (mixed savoury snack)', 'street', 520, 13, 45, 32, { s: [['1 handful', 30]], aka: 'bombay mix, namkeen, dal moth', cu: 'pk' }],
  ['crisps', 'Potato crisps', 'street', 536, 7, 53, 34.6, { s: [['1 small pack', 30], ['1 large pack', 70]], aka: 'chips, wafers' }],
  ['popcorn-salted', 'Popcorn, salted, popped in oil', 'street', 507, 9, 57, 27, { s: [['1 small bag', 30], ['cinema medium', 100]], aka: 'popcorn' }],
  ['biscuits', 'Tea biscuits', 'street', 448, 7, 70, 15.5, { s: [['4 biscuits', 30]], aka: 'biscuit, cookies' }],
  ['rusk', 'Rusk', 'street', 408, 12, 72, 8, { s: [['2 rusks', 25]], aka: 'papay, rusks, cake rusk', cu: 'pk' }],
  // fast
  ['pizza-cheese', 'Pizza, cheese', 'fast', 266, 11.4, 33.3, 9.7, { s: [['1 slice, medium pizza', 80], ['1 slice, large pizza', 110]], aka: 'margherita, pizza slice' }],
  ['fries', 'French fries', 'fast', 312, 3.4, 41.4, 15, { s: [['small', 80], ['medium', 115], ['large', 155]], aka: 'chips, french fries, finger chips' }],
  ['korean-fried-chicken', 'Korean fried chicken', 'fast', 290, 18, 15, 17.5, { s: [['5 pieces', 200]], aka: 'yangnyeom, kfc korean', cu: 'kr' }],
  ['hamburger', 'Hamburger', 'fast', 247, 12.5, 29, 9, { s: [['1 burger', 100]], aka: 'burger, beef burger' }],
  ['cheeseburger', 'Cheeseburger', 'fast', 251, 13, 25, 11, { s: [['1 burger', 120]], aka: 'burger, cheese burger' }],
  ['double-cheeseburger', 'Double cheeseburger', 'fast', 266, 15, 20, 14, { s: [['1 burger', 165]], aka: 'burger' }],
  ['large-burger', 'Beef burger, large (two patties)', 'fast', 254, 12, 21, 13.5, { s: [['1 burger', 220]], aka: 'big burger, double decker, double patty' }],
  ['zinger-burger', 'Zinger burger (crispy chicken)', 'fast', 240, 12, 22, 11.5, { s: [['1 burger', 200]], aka: 'zinger, crispy chicken burger, chicken burger' }],
  ['grilled-chicken-burger', 'Chicken burger, grilled', 'fast', 195, 13, 20, 7, { s: [['1 burger', 180]], aka: 'chicken burger' }],
  ['fish-burger', 'Fish burger', 'fast', 273, 11, 28, 13, { s: [['1 burger', 140]], aka: 'fish fillet burger' }],
  ['fried-chicken', 'Fried chicken, breaded', 'fast', 260, 20, 9, 16, { s: [['1 drumstick', 80], ['1 thigh', 110], ['1 breast', 160]], aka: 'crispy fried chicken, broast' }],
  ['broast', 'Chicken broast', 'fast', 252, 20, 8, 15.5, { s: [['quarter chicken', 220]], aka: 'broast chicken, chicken broast', cu: 'pk' }],
  ['nuggets', 'Chicken nuggets', 'fast', 296, 15.3, 16.3, 18.8, { s: [['6 nuggets', 96], ['9 nuggets', 144], ['20 nuggets', 320]], aka: 'nuggets, chicken pops, popcorn chicken' }],
  ['hot-wings', 'Chicken wings, fried', 'fast', 289, 20, 5, 21, { s: [['6 wings', 150]], aka: 'hot wings, buffalo wings' }],
  ['chicken-strips', 'Chicken strips', 'fast', 272, 19, 14, 15.5, { s: [['3 strips', 120]], aka: 'tenders, chicken tenders' }],
  ['chicken-wrap', 'Chicken wrap', 'fast', 217, 12, 22, 9, { s: [['1 wrap', 220]], aka: 'wrap, tortilla wrap' }],
  ['hot-dog', 'Hot dog in a bun', 'fast', 248, 10.6, 18, 14.8, { s: [['1 hot dog', 100]], aka: 'hotdog, sausage' }],
  ['sub-sandwich', 'Sub sandwich, chicken', 'fast', 140, 9, 18, 3.5, { s: [['6-inch sub', 230], ['footlong', 460]], aka: 'submarine, hoagie, sub' }],
  ['pizza-pepperoni', 'Pizza, pepperoni', 'fast', 290, 12, 30, 13.5, { s: [['1 slice, medium pizza', 80], ['1 slice, large pizza', 110]], aka: 'pizza slice' }],
  ['pizza-chicken-tikka', 'Pizza, chicken tikka', 'fast', 258, 12, 30, 10, { s: [['1 slice, medium pizza', 80], ['1 slice, large pizza', 110]], aka: 'fajita pizza, chicken pizza, pizza slice', cu: 'pk' }],
  ['garlic-bread', 'Garlic bread', 'fast', 353, 8, 42, 17, { s: [['2 slices', 60]], aka: 'garlic bread' }],
  ['loaded-fries', 'Loaded fries', 'fast', 249, 8, 25, 13, { s: [['1 box', 300]], aka: 'pizza fries, cheese fries' }],
  ['onion-rings', 'Onion rings', 'fast', 332, 4.5, 38, 18, { s: [['1 portion', 100]], aka: 'onion rings' }],
  ['mozzarella-sticks', 'Mozzarella sticks', 'fast', 318, 14, 25, 18, { s: [['4 sticks', 110]], aka: 'cheese sticks' }],
  ['milkshake', 'Milkshake', 'fast', 130, 3.5, 20, 4, { s: [['regular', 350], ['large', 500]], aka: 'shake, chocolate shake, vanilla shake, strawberry shake' }],
  ['soft-serve', 'Soft-serve ice cream cone', 'fast', 214, 4, 28, 9.5, { s: [['1 cone', 120]], aka: 'cone, sundae, ice cream' }],
  // sweet
  ['ice-cream', 'Ice cream, vanilla', 'sweet', 207, 3.5, 23.6, 11, { s: [['1 scoop', 65]], aka: 'ice cream, vanilla' }],
  ['croissant', 'Croissant', 'sweet', 406, 8.2, 45.8, 21, { s: [['1 croissant', 57]] }],
  ['gulab-jamun', 'Gulab jamun', 'sweet', 324, 5, 50, 11.5, { s: [['1 piece', 40]], aka: 'gulabjamun, gulab jaman, mithai', cu: 'pk' }],
  ['jalebi', 'Jalebi', 'sweet', 387, 3, 60, 15, { s: [['2 pieces', 50]], aka: 'jalaibi, jilebi, mithai', cu: 'pk' }],
  ['ras-malai', 'Ras malai', 'sweet', 200, 7, 25, 8, { s: [['1 piece with milk', 80]], aka: 'rasmalai, mithai', cu: 'pk' }],
  ['barfi', 'Barfi', 'sweet', 400, 9, 55, 16, { s: [['1 piece', 30]], aka: 'burfi, mithai', cu: 'pk' }],
  ['laddu', 'Laddu', 'sweet', 450, 8, 55, 22, { s: [['1 laddu', 40]], aka: 'ladoo, laddoo, mithai', cu: 'pk' }],
  ['kheer', 'Kheer', 'sweet', 139, 3.5, 20, 5, { s: [['1 bowl', 150]], aka: 'rice pudding, firni, phirni', cu: 'pk' }],
  ['sheer-khurma', 'Sheer khurma', 'sweet', 181, 4.5, 25, 7, { s: [['1 bowl', 200]], aka: 'sheer korma, seviyan, vermicelli', cu: 'pk' }],
  ['gajar-halwa', 'Gajar ka halwa', 'sweet', 263, 4.5, 32, 13, { s: [['1 serving', 100]], aka: 'gajrela, carrot halwa', cu: 'pk' }],
  ['suji-halwa', 'Suji halwa', 'sweet', 360, 4, 50, 16, { s: [['1 serving', 80]], aka: 'sooji halwa, halva, semolina pudding', cu: 'pk' }],
  ['kulfi', 'Kulfi', 'sweet', 224, 5, 24, 12, { s: [['1 kulfi', 70]], aka: 'qulfi, malai kulfi', cu: 'pk' }],
  ['zarda', 'Zarda', 'sweet', 232, 2.5, 42, 6, { s: [['1 plate', 150]], aka: 'sweet rice, meethe chawal', cu: 'pk' }],
  ['falooda', 'Falooda', 'sweet', 133, 3, 20, 4.5, { s: [['1 glass', 300]], aka: 'faluda', cu: 'pk' }],
  ['custard', 'Custard or trifle', 'sweet', 118, 3.5, 18, 3.5, { s: [['1 bowl', 150]], aka: 'trifle, fruit custard', cu: 'pk' }],
  ['baklava', 'Baklava', 'sweet', 433, 6, 37, 29, { s: [['1 piece', 40]], aka: 'baklawa', cu: 'me' }],
  ['kunafa', 'Kunafa', 'sweet', 346, 6, 40, 18, { s: [['1 piece', 120]], aka: 'knafeh, kunafeh', cu: 'me' }],
  ['chocolate-cake', 'Chocolate cake', 'sweet', 372, 4, 53, 16, { s: [['1 slice', 95]], aka: 'cake' }],
  ['cookie', 'Chocolate chip cookie', 'sweet', 484, 5, 62, 24, { s: [['1 large cookie', 60]], aka: 'cookies, biscuit' }],
  ['brownie', 'Brownie', 'sweet', 420, 5, 55, 20, { s: [['1 brownie', 60]], aka: 'brownies' }],
  ['donut', 'Doughnut, glazed', 'sweet', 420, 6.4, 49, 22, { s: [['1 doughnut', 60]], aka: 'donut' }],
  ['milk-chocolate', 'Milk chocolate', 'sweet', 535, 7.7, 59.4, 29.7, { s: [['1 bar', 45]], aka: 'chocolate bar, chocolate' }],
  // drink
  ['orange-juice', 'Orange juice', 'drink', 45, 0.7, 10.4, 0.2, { s: [['1 glass', 250]], aka: 'malta juice, fresh juice', ml: true }],
  ['cola', 'Cola', 'drink', 42, 0, 10.6, 0, { s: [['1 can', 330], ['1 glass', 250], ['large cup', 700]], aka: 'soft drink, soda, cold drink, fizzy drink', ml: true }],
  ['beer', 'Beer, lager', 'drink', 43, 0.5, 3.6, 0, { s: [['1 pint', 568]], ml: true }],
  ['red-wine', 'Red wine', 'drink', 85, 0.1, 2.6, 0, { s: [['1 glass', 175]], ml: true }],
  ['chai', 'Chai (milk tea with sugar)', 'drink', 50, 1.8, 7, 1.7, { s: [['1 cup', 150]], aka: 'tea, doodh patti, karak chai, chaye, chay', cu: 'pk', ml: true }],
  ['chai-no-sugar', 'Chai, no sugar', 'drink', 34, 1.8, 2.8, 1.7, { s: [['1 cup', 150]], aka: 'tea, doodh patti, sugar free', cu: 'pk', ml: true }],
  ['kashmiri-chai', 'Kashmiri chai (pink tea)', 'drink', 81, 2.5, 10, 3.5, { s: [['1 cup', 200]], aka: 'pink tea, noon chai, gulabi chai', cu: 'pk', ml: true }],
  ['green-tea', 'Green tea (kahwa)', 'drink', 1, 0, 0.2, 0, { s: [['1 cup', 200]], aka: 'qehwa, kahwa, sabz chai', cu: 'pk', ml: true }],
  ['black-coffee', 'Black coffee', 'drink', 2, 0.3, 0, 0, { s: [['1 mug', 250]], aka: 'americano, espresso, coffee', ml: true }],
  ['latte', 'Latte', 'drink', 46, 3, 4.5, 1.8, { s: [['medium', 350]], aka: 'cappuccino, flat white, coffee with milk', ml: true }],
  ['iced-coffee', 'Iced coffee, blended', 'drink', 99, 2, 16, 3, { s: [['medium', 400]], aka: 'frappe, cold coffee', ml: true }],
  ['lassi-sweet', 'Lassi, sweet', 'drink', 91, 3, 14, 2.5, { s: [['1 glass', 300]], aka: 'meethi lassi', cu: 'pk', ml: true }],
  ['lassi-salted', 'Lassi, salted', 'drink', 55, 3, 4.5, 2.8, { s: [['1 glass', 300]], aka: 'namkeen lassi, chaas, chaach', cu: 'pk', ml: true }],
  ['mango-shake', 'Mango shake', 'drink', 102, 2.8, 17, 2.5, { s: [['1 glass', 300]], aka: 'mango milkshake, aam shake', cu: 'pk', ml: true }],
  ['banana-shake', 'Banana shake', 'drink', 94, 3, 16, 2, { s: [['1 glass', 300]], aka: 'kela shake', cu: 'pk', ml: true }],
  ['badam-milk', 'Badam milk', 'drink', 103, 3.5, 12, 4.5, { s: [['1 glass', 250]], aka: 'doodh badam, almond milk', cu: 'pk', ml: true }],
  ['rose-sharbat', 'Rose sharbat', 'drink', 40, 0, 10, 0, { s: [['1 glass', 250]], aka: 'sharbat, sherbet', cu: 'pk', ml: true }],
  ['sugarcane-juice', 'Sugarcane juice', 'drink', 55, 0.2, 13.5, 0, { s: [['1 glass', 300]], aka: 'ganne ka ras, gannay ka juice', cu: 'pk', ml: true }],
  ['fresh-lime', 'Fresh lime with sugar', 'drink', 35, 0, 9, 0, { s: [['1 glass', 300]], aka: 'nimbu pani, shikanjvi, lemonade, fresh lime soda', cu: 'pk', ml: true }],
  ['coconut-water', 'Coconut water', 'drink', 19, 0.7, 3.7, 0.2, { s: [['1 glass', 250]], aka: 'nariyal pani', ml: true }],
  ['apple-juice', 'Apple juice', 'drink', 46, 0.1, 11.3, 0.1, { s: [['1 glass', 250]], aka: 'juice', ml: true }],
  ['diet-cola', 'Diet cola', 'drink', 1, 0, 0, 0, { s: [['1 can', 330]], aka: 'zero sugar, diet soft drink, cold drink', ml: true }],
  ['lemon-lime-soda', 'Lemon-lime soda', 'drink', 40, 0, 10, 0, { s: [['1 can', 330], ['1 glass', 250]], aka: 'soft drink, cold drink, soda', ml: true }],
  ['energy-drink', 'Energy drink', 'drink', 45, 0, 11, 0, { s: [['1 can', 250]], aka: 'energy', ml: true }],
  // other
  ['honey', 'Honey', 'other', 304, 0.3, 82.4, 0, { s: [['1 tsp', 7]], aka: 'shehad, shahad' }],
  ['sugar', 'Sugar', 'other', 387, 0, 100, 0, { s: [['1 tsp', 4]], aka: 'cheeni, chini, shakkar' }],
  ['jam', 'Jam', 'other', 278, 0.4, 69, 0.1, { s: [['1 tbsp', 20]] }],
  ['soy-sauce', 'Soy sauce', 'other', 53, 8.1, 4.9, 0.6, { s: [['1 tbsp', 16]] }],
  ['ketchup', 'Ketchup', 'other', 112, 1.2, 26, 0.1, { s: [['1 tbsp', 17]], aka: 'tomato ketchup, sauce' }],
  ['imli-chutney', 'Imli chutney (tamarind)', 'other', 232, 0.5, 57, 0.2, { s: [['1 tbsp', 20]], aka: 'imli, saunth, sweet chutney', cu: 'pk' }],
  ['achar', 'Achar (pickle in oil)', 'other', 182, 1, 5, 17.5, { s: [['1 tbsp', 15]], aka: 'achaar, pickle', cu: 'pk' }],
  ['jaggery', 'Jaggery (gur)', 'other', 383, 0.4, 98, 0.1, { s: [['1 piece', 20]], aka: 'gur, shakkar', cu: 'pk' }],
];

export const FOODS: Food[] = [
  ...rows.map(([id, name, cat, kcal, p, c, f, o]): Food => ({
    id, name, cat, kcal, p, c, f,
    servings: (o?.s ?? []).map(([label, g]) => ({ label, g })),
    aka: o?.aka, cuisine: o?.cu, ml: o?.ml,
  })),
  ...RESTAURANT_FOODS,
];

export const FOOD: Record<string, Food> = Object.fromEntries(FOODS.map((x) => [x.id, x]));

export const CAT_LABEL: Record<FoodCat, string> = {
  protein: 'Meat, fish, eggs and pulses',
  dairy: 'Dairy',
  grains: 'Bread, rice, flour and pasta',
  fruit: 'Fruit',
  veg: 'Vegetables',
  fats: 'Oils, nuts and seeds',
  dish: 'Cooked dishes',
  street: 'Street food and snacks',
  fast: 'Fast food',
  sweet: 'Sweets and desserts',
  drink: 'Drinks',
  other: 'Sauces, sugar and spreads',
};

export const CUISINE_LABEL: Record<Cuisine, string> = {
  pk: 'Pakistani', in: 'Indian', cn: 'Chinese', me: 'Middle Eastern', jp: 'Japanese', kr: 'Korean', th: 'Thai',
  vn: 'Vietnamese', id: 'Indonesian', it: 'Italian', us: 'American', uk: 'British', mx: 'Mexican', latam: 'Latin American',
  af: 'African',
};

/** The browse chips in the food search. */
export type Shelf = 'all' | 'pk' | 'rest' | 'fast' | 'world' | 'basics' | 'sweet' | 'drink' | 'mine';
export const SHELVES: { id: Shelf; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pk', label: 'Pakistani' },
  { id: 'rest', label: 'Restaurants' },
  { id: 'fast', label: 'Fast food' },
  { id: 'world', label: 'World dishes' },
  { id: 'basics', label: 'Basics' },
  { id: 'sweet', label: 'Sweets' },
  { id: 'drink', label: 'Drinks' },
  { id: 'mine', label: 'My foods' },
];

const BASIC: FoodCat[] = ['protein', 'dairy', 'grains', 'fruit', 'veg', 'fats', 'other'];
/** restaurant items live on their own shelf (and in search), so the other shelves stay plain food */
export function onShelf(x: Food, shelf: Shelf): boolean {
  if (shelf === 'all') return true;
  if (shelf === 'rest') return !!x.brand;
  if (x.brand) return false;
  switch (shelf) {
    case 'pk': return x.cuisine === 'pk';
    case 'fast': return x.cat === 'fast';
    case 'world': return (x.cat === 'dish' || x.cat === 'street') && x.cuisine !== 'pk';
    case 'basics': return BASIC.includes(x.cat) && !x.mine;
    case 'sweet': return x.cat === 'sweet';
    case 'drink': return x.cat === 'drink';
    case 'mine': return !!x.mine;
  }
}

export interface Macros { kcal: number; p: number; c: number; f: number }

export function macrosFor(food: Food, grams: number): Macros {
  const k = grams / 100;
  return { kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k };
}

/** `count` of a serving: its own numbers when it has them, otherwise from its weight */
export function servingMacros(food: Food, s: Serving, count: number): Macros {
  if (!s.m) return macrosFor(food, s.g * count);
  return { kcal: s.m.kcal * count, p: s.m.p * count, c: s.m.c * count, f: s.m.f * count };
}

export const unitOf = (food: Food) => (food.ml ? 'ml' : 'g');

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim();
const hayCache = new WeakMap<Food, { name: string; hay: string; tokens: string[] }>();
function hayOf(x: Food) {
  let h = hayCache.get(x);
  if (!h) {
    const name = norm(x.name);
    const hay = [name, norm(x.aka ?? ''), x.cuisine ? norm(CUISINE_LABEL[x.cuisine]) : '', norm(CAT_LABEL[x.cat])].join(' ');
    h = { name, hay, tokens: hay.split(' ') };
    hayCache.set(x, h);
  }
  return h;
}

/** Every word must start a word of the name, another name, the cuisine or the group (or, failing that, appear
    anywhere in them). Names that start with the first word come first. */
export function searchFoods(q: string, list: Food[] = FOODS): Food[] {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return list;
  const hits = rank(list, words, (h, w) => h.tokens.some((t) => t.startsWith(w)));
  return hits.length ? hits : rank(list, words, (h, w) => h.hay.includes(w));
}

function rank(list: Food[], words: string[], has: (h: { hay: string; tokens: string[] }, w: string) => boolean): Food[] {
  return list
    .map((x) => {
      const h = hayOf(x);
      const { name } = h;
      if (!words.every((w) => has(h, w))) return null;
      let score = 4;
      if (name.startsWith(words[0])) score = 0;
      else if (name.split(' ').some((t) => t.startsWith(words[0]))) score = 1;
      else if (words.every((w) => name.includes(w))) score = 2;
      else if (norm(x.aka ?? '').split(' ').some((t) => t.startsWith(words[0]))) score = 3;
      return { x, score: score + name.length / 1000 };
    })
    .filter((r): r is { x: Food; score: number } => r !== null)
    .sort((a, b) => a.score - b.score)
    .map((r) => r.x);
}
