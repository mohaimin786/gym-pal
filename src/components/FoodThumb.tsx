/*
  Food icons. Every food shows a small tile with an icon of what it is, tinted by its kind (protein rose, carbs
  ochre, plants green, fats and drinks blue). Restaurant items borrow the icon of a similar plain food (their
  `look`), never the restaurant's own pictures or logo.
*/
import type { CSSProperties } from 'react';
import { Icon } from './ui';
import type { IconName } from './icons';
import { FOOD, type Food, type FoodCat } from '../data/foods';
import '../styles/photos.css';

type Tone = 'rose' | 'ochre' | 'green' | 'blue' | 'plain';
type ThumbFood = Pick<Food, 'id' | 'name' | 'cat' | 'look'>;

const TONE: Record<FoodCat, Tone> = {
  protein: 'rose', dish: 'rose', grains: 'ochre', street: 'ochre', fast: 'ochre', sweet: 'ochre',
  fruit: 'green', veg: 'green', dairy: 'blue', drink: 'blue', fats: 'blue', other: 'plain',
};

/* Words that pick an icon, tried in order within each kind of food. The first match wins. */
type Rule = [RegExp, IconName];
const RICE = /biryani|pulao|pilaf|\brice|chawal|kabsa|mandi|bibimbap|nasi|jollof|koshari|khichdi|paella|risotto|poha|upma|zarda|fufu|ugali|congee|plov|maqluba|machboos|mansaf|mujaddara|chelo|quinoa|couscous|bulgur|com tam|oyakodon|donburi|burrito.bowl/;
const NOODLES = /noodle|ramen|\bpho\b|chow mein|chowmein|pad thai|see ew|kway teow|\bmie\b|\bmee\b|bun cha|spaghetti|pasta|penne|lasagne|lasagna|alfredo|mac.{0,5}cheese|macaroni|udon|soba|laksa|japchae|pancit|lo mein|gnocchi|ravioli|fettuccine/;
const SANDWICH = /sandwich|club|grilled cheese|toastie|panini|croque|wrap|burrito|enchilada|fajita|shawarma|doner|döner|frankie|\broll\b|twister|\bsub\b|hot dog|hotdog|gyro|taco|quesadilla|banh mi/;
const CURRY = /curry|karahi|qorma|korma|salan|handi|jalfrezi|masala|makhani|keema|kofta|gosht|sabzi|bhindi|bharta|saag|palak|manchurian|chilli|chili|kung pao|sweet.sour|teriyaki|adobo|vindaloo|tagine|stroganoff/;

const RULES: Record<FoodCat, Rule[]> = {
  protein: [
    [/fried.egg|omelette|omelet/, 'egg-fried'], [/\begg/, 'egg'], [/prawn|shrimp|lobster|crab/, 'shrimp'],
    [/salmon|tuna|\bcod\b|fish|tilapia|mackerel|sardine|rohu|pomfret|surmai|trout|sea bass/, 'fish'],
    [/mutton|lamb|goat/, 'ham'], [/beef|sirloin|steak|pork|mince|veal/, 'beef'],
    [/lentil|bean|chickpea|daal|\bdal\b|chana|moong|masoor|tofu|tempeh|edamame|\bsoy/, 'bean'],
    [/whey|casein|protein powder/, 'milk'],
  ],
  dairy: [[/cheese|cheddar|mozzarella|feta|parmesan|paneer|halloumi|ricotta|gouda|labneh/, 'cheese'], [/butter|cream\b/, 'droplet']],
  grains: [
    [/rice.?cake/, 'wheat'], [RICE, 'rice-bowl'], [NOODLES, 'noodles'], [/bagel|simit/, 'torus'], [/croissant/, 'croissant'],
    [/\bbread|toast|\bbun\b|rusk|baguette|brioche/, 'bread'], [/potato|\byam\b|cassava/, 'potato'], [/popcorn/, 'popcorn'],
  ],
  fruit: [
    [/banana/, 'banana'], [/grape|raisin/, 'grape'], [/orange|kinnow|mandarin|lemon|lime|grapefruit|malta|mosambi/, 'citrus'],
    [/berr|cherr|jamun|lychee|date|plum|pomegranate|falsa/, 'cherry'],
  ],
  veg: [
    [/lemon|lime/, 'citrus'], [/potato|\byam\b|cassava/, 'potato'],
    [/carrot|turnip|radish|beet|onion|garlic|ginger|taro|arvi|mooli|shalgam/, 'carrot'],
    [/spinach|kale|lettuce|leaves|greens|cabbage|kimchi|broccoli|cauliflower|bok choy|saag|methi|coriander|mint|herb/, 'leafy-green'],
    [/\bpeas?\b|green.beans|edamame/, 'bean'], [/corn/, 'wheat'],
  ],
  fats: [
    [/coconut.milk/, 'milk'], [/peanut|almond|cashew|walnut|pistachio|seed|chia|\bnuts?\b/, 'nut'], [/oil|ghee|butter|mayo|lard/, 'droplet'],
    [/chocolate/, 'candy'], [/hummus|tahini/, 'bean'],
  ],
  dish: [
    [/salad|tabbouleh|fattoush|raita|caesar|slaw|chaat|guacamole|baba.ganoush|mutabal|hummus/, 'salad'],
    [NOODLES, 'noodles'], [RICE, 'rice-bowl'], [/sushi|sashimi|ceviche/, 'fish'], [/prawn|shrimp/, 'shrimp'], [/fish/, 'fish'],
    [/full english|breakfast|menemen|shakshuka|omelette|bhurji|frittata|quiche/, 'egg-fried'],
    [/porridge|oatmeal|soup|nihari|haleem|daal|\bdal\b|sambar|\bpaya\b|miso|kadhi|stew|broth|harira|shorba|rasam|tom yum|chowder|goulash|sinigang|soto|gazpacho|jjigae|egusi/, 'soup'],
    [/jacket potato|baked potato|mashed potato/, 'potato'], [/chana|chole|rajma|ful.medames|lobia|beans|feijoada/, 'bean'], [/bunny chow/, 'bread'],
    [/tikka.masala/, 'cooking-pot'], [/chapli|shami|burger|patty|brisket|picanha|steak|bulgogi|rendang|lomo|broccoli|mongolian/, 'beef'],
    [/kebab|kabab|kofte|tikka|boti|tawook|shashlik|satay|souvlaki|skewer|seekh|tandoori|bbq|barbecue|yakitori|suya/, 'skewer'],
    [/sajji|chargha|roast.chicken|roast dinner|rotisserie|broast|wings|peri.peri|karaage|fried chicken/, 'drumstick'],
    [/pancake|waffle|crepe|french toast|dosa|idli|appam|uttapam/, 'utensils'], [/halwa.puri|\bpuri\b|paratha|naan/, 'wheat'],
    [CURRY, 'cooking-pot'], [/\begg/, 'egg-fried'], [SANDWICH, 'sandwich'], [/pizza|lahmacun|manakish|flatbread/, 'pizza'],
  ],
  street: [
    [/prawn|shrimp|tempura/, 'shrimp'],
    [/samosa|sambusa|pakora|pakoda|kachori|empanada|spring.roll|lumpia|gyoza|dumpling|momo|kibbeh|spanakopita/, 'samosa'],
    [/nimko|crisps|chips|nachos|bhujia|popcorn/, 'popcorn'],
    [/falafel|nakhod|chickpea|chole|cholay/, 'bean'], [/tikki|potato|aloo|patatas|bravas/, 'potato'],
    [/lahmacun|pizza|pide|manakish/, 'pizza'], [/bun.kebab|vada.pav|burger|\bpav\b/, 'hamburger'],
    [/onigiri|kimbap|gimbap|\brice/, 'rice-bowl'], [/tteokbokki/, 'cooking-pot'],
    [/bruschetta|queijo|rusk/, 'bread'], [/bolani|gozleme|arepa/, 'wheat'], [SANDWICH, 'sandwich'],
    [/chaat|bhall|gol.gapp|pani.puri|bhel|dahi/, 'salad'], [/corn|elote/, 'wheat'], [/biscuit|cookie/, 'cookie'],
    [/kebab|tikka|boti|skewer|satay/, 'skewer'], [/fries/, 'fries'],
  ],
  fast: [
    [/garlic bread|\bbread\b/, 'bread'], [/pizza|calzone/, 'pizza'], [/fries|wedges/, 'fries'], [/onion ring/, 'torus'],
    [/mozzarella stick|cheese stick/, 'cheese'], [/coleslaw|salad/, 'salad'],
    [/soft.serve|ice cream|sundae|mcflurry|\bcone\b/, 'ice-cream-cone'], [/shake|soda|cola|float/, 'cup-soda'],
    [/burger|zinger|whopper/, 'hamburger'], [SANDWICH, 'sandwich'], [RICE, 'rice-bowl'], [NOODLES, 'noodles'],
    [/chicken|wing|nugget|strip|broast|tender/, 'drumstick'], [/corn/, 'wheat'],
  ],
  sweet: [
    [/kulfi|popsicle|lolly|gola/, 'popsicle'], [/falooda|sundae/, 'ice-cream-bowl'], [/ice.cream|soft.serve|gelato|\bcone\b/, 'ice-cream-cone'],
    [/zarda|sticky rice/, 'rice-bowl'], [/donut|doughnut|mandazi|churro/, 'donut'], [/cookie|biscuit|nankhatai/, 'cookie'],
    [/croissant|pain au/, 'croissant'], [/crepe|waffle|pancake/, 'utensils'],
    [/cake|brownie|\bpie\b|muffin|tart\b|baklava|kunafa|cinna|tiramisu|scone/, 'cake-slice'],
    [/sohan|pinni|turkish delight|lokum|gulab|jamun|jalebi|barfi|laddu|ladoo|mithai|chocolate|candy|toffee|fudge|peda|rasgulla|chum.chum/, 'candy'],
    [/kheer|custard|pudding|sheer|ras.?malai|halwa|firni|phirni|rabri|sutlac|sholeh|umm ali|shahi|trifle|mousse|mahalabia|sago/, 'dessert'],
  ],
  drink: [
    [/beer/, 'beer'], [/wine/, 'wine'], [/iced|cold brew|frapp/, 'cup-soda'],
    [/chai|\btea\b|coffee|latte|kahwa|qahwa|cappuccino|espresso|americano|mocha/, 'coffee'],
    [/shake|cola|soda|energy|smoothie|slush|fizz/, 'cup-soda'],
  ],
  other: [[/sugar|jaggery|\bgur\b|shakkar/, 'candy']],
};

const FALLBACK: Record<FoodCat, IconName> = {
  protein: 'drumstick', dairy: 'milk', grains: 'wheat', fruit: 'apple', veg: 'salad', fats: 'nut', dish: 'cooking-pot',
  street: 'utensils', fast: 'hamburger', sweet: 'cake-slice', drink: 'glass-water', other: 'droplet',
};

export function iconFor(f: ThumbFood): IconName {
  if (f.look && FOOD[f.look]) return iconFor(FOOD[f.look]);
  const t = `${f.id.replace(/-/g, ' ')} ${f.name}`.toLowerCase();
  return RULES[f.cat]?.find(([re]) => re.test(t))?.[1] ?? FALLBACK[f.cat] ?? 'utensils';
}

/**
 * A square food icon, `size` px wide. With no food (a quick add or a recipe entry) it shows a neutral tile.
 * Leave `alt` empty where the food's name is shown next to it.
 */
export function FoodThumb({ food, kind = 'quick', size = 44, alt = '', className = '' }: {
  food?: ThumbFood | null; kind?: 'quick' | 'recipe'; size?: number; alt?: string; className?: string;
}) {
  const tone: Tone = food ? TONE[food.cat] ?? 'plain' : 'plain';
  const icon: IconName = food ? iconFor(food) : kind === 'recipe' ? 'chef-hat' : 'flame';
  return (
    <span
      className={`fthumb fthumb--${tone}${size >= 80 ? ' fthumb--big' : ''} ${className}`}
      style={{ '--s': `${size}px` } as CSSProperties}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
    >
      <Icon name={icon} />
    </span>
  );
}
