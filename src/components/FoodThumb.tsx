/*
  Food photos. A food's photo (a 240 px Commons thumbnail listed in data/food-photos.ts), or, when it has none
  yet, a tile with a food icon on a soft tint by category, so the list looks finished either way. Restaurant items
  borrow the photo and icon of a similar plain food (their `look`), never the restaurant's own pictures. Also the
  photo credit for one food and the full list of photo credits that the licences ask for.
*/
import { useMemo, useState, type CSSProperties } from 'react';
import { Icon, Sheet } from './ui';
import type { IconName } from './icons';
import { FOOD, FOODS, type Food, type FoodCat } from '../data/foods';
import { FOOD_PHOTOS, type FoodPhoto } from '../data/food-photos';
import '../styles/photos.css';

type Tone = 'rose' | 'ochre' | 'green' | 'blue' | 'plain';
type ThumbFood = Pick<Food, 'id' | 'name' | 'cat' | 'look'>;

/** the id whose photo a food shows: its own, or the similar plain food's it borrows */
export const photoIdOf = (f: ThumbFood) => (FOOD_PHOTOS[f.id] || !f.look ? f.id : f.look);

/** tints follow the app's colours: protein rose, carbs ochre, fat and drinks blue, plants green */
const TONE: Record<FoodCat, Tone> = {
  protein: 'rose', dish: 'rose', grains: 'ochre', street: 'ochre', fast: 'ochre', sweet: 'ochre',
  fruit: 'green', veg: 'green', dairy: 'blue', drink: 'blue', fats: 'blue', other: 'plain',
};

function iconFor(f: ThumbFood): IconName {
  if (f.look && FOOD[f.look]) return iconFor(FOOD[f.look]);
  const t = `${f.id} ${f.name}`.toLowerCase();
  const is = (re: RegExp) => re.test(t);
  switch (f.cat) {
    case 'grains': return 'wheat';
    case 'dairy': return 'milk';
    case 'fats': return 'nut';
    case 'street': return 'sandwich';
    case 'protein':
      if (is(/\begg|omelette/)) return 'egg';
      if (is(/salmon|tuna|\bcod\b|prawn|fish/)) return 'fish';
      if (is(/beef|sirloin|steak|pork|mutton|lamb|goat/)) return 'beef';
      if (is(/lentil|bean|chickpea|daal|\bdal\b|tofu|tempeh|edamame/)) return 'bean';
      if (is(/whey/)) return 'milk';
      return 'drumstick';
    case 'fruit':
      if (is(/orange|kinnow|mandarin|lemon|lime/)) return 'citrus';
      if (is(/berr|grape|cherr|jamun|lychee|date|raisin|plum|pomegranate/)) return 'cherry';
      return 'apple';
    case 'veg':
      if (is(/lemon|lime/)) return 'citrus';
      if (is(/carrot|turnip|radish|taro|onion|garlic/)) return 'carrot';
      return 'salad';
    case 'dish':
      return is(/soup|nihari|haleem|daal|\bdal\b|sambar|paya|ramen|pho\b|miso|kadhi|curry|salan|qorma|korma|rajma|chana|makhani/) ? 'soup' : 'cooking-pot';
    case 'fast':
      if (is(/pizza|garlic bread/)) return 'pizza';
      if (is(/coleslaw|salad/)) return 'salad';
      if (is(/soft-serve|ice cream/)) return 'ice-cream-cone';
      if (is(/milkshake/)) return 'cup-soda';
      return 'hamburger';
    case 'sweet': return is(/ice-cream|ice cream|kulfi|falooda/) ? 'ice-cream-cone' : 'cake-slice';
    case 'drink': return is(/chai|tea|coffee|latte|kahwa/) ? 'coffee' : 'cup-soda';
    default: return 'cooking-pot';
  }
}

/**
 * A square food picture, `size` px wide. With no food (a quick add or a recipe entry) it shows a neutral tile.
 * Leave `alt` empty where the food's name is shown next to it.
 */
export function FoodThumb({ food, kind = 'quick', size = 44, alt = '', className = '' }: {
  food?: ThumbFood | null; kind?: 'quick' | 'recipe'; size?: number; alt?: string; className?: string;
}) {
  const photo = food ? FOOD_PHOTOS[photoIdOf(food)] : undefined;
  const [failed, setFailed] = useState<string | null>(null);
  const tone: Tone = food ? TONE[food.cat] ?? 'plain' : 'plain';
  const style = { '--s': `${size}px` } as CSSProperties;
  const cls = `fthumb fthumb--${tone}${size >= 80 ? ' fthumb--big' : ''} ${className}`;

  if (photo && failed !== photo.src) {
    return (
      <span className={cls} style={style}>
        <img src={photo.src} alt={alt} width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(photo.src)} />
      </span>
    );
  }
  const icon: IconName = food ? iconFor(food) : kind === 'recipe' ? 'cooking-pot' : 'flame';
  return (
    <span className={`${cls} fthumb--tile`} style={style} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      <Icon name={icon} />
    </span>
  );
}

/** "Photo: author, licence", linking to the photo's page on Wikimedia Commons. A borrowed photo says it shows a
    similar food. */
export function PhotoCredit({ food, className = '' }: { food: ThumbFood; className?: string }) {
  const id = photoIdOf(food);
  const p = FOOD_PHOTOS[id];
  if (!p) return null;
  return (
    <a className={`photo-credit ${className}`} href={p.url} target="_blank" rel="noopener noreferrer">
      <span>{id !== food.id ? 'Photo of a similar food' : 'Photo'}: {p.by}, {p.lic}</span>
      <Icon name="external-link" size="sm" />
      <span className="sr-only"> (Wikimedia Commons, opens in a new tab)</span>
    </a>
  );
}

/** the licence's own page, for the Creative Commons ones */
const licenceUrl = (lic: string) => {
  const m = /^CC (BY(?:-SA)?) ([\d.]+)(?: ([a-z]{2,3}))?$/i.exec(lic);
  if (m) return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? `${m[3].toLowerCase()}/` : ''}`;
  if (lic === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/';
  return null;
};

/** every photo once, with the foods it is used for */
function creditList() {
  const byPhoto = new Map<string, { photo: FoodPhoto; foods: Food[] }>();
  for (const f of FOODS) {
    const photo = FOOD_PHOTOS[f.id]; // restaurant items only borrow these, so they are not listed
    if (!photo) continue;
    const g = byPhoto.get(photo.src);
    if (g) g.foods.push(f);
    else byPhoto.set(photo.src, { photo, foods: [f] });
  }
  return [...byPhoto.values()].sort((a, b) => a.foods[0].name.localeCompare(b.foods[0].name));
}

export function PhotoCredits({ open, onClose }: { open: boolean; onClose: () => void }) {
  const list = useMemo(creditList, []);
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Photo credits"
      footer={<button type="button" className="btn btn--line btn--lg" onClick={onClose}>Done</button>}
    >
      <p className="small muted credits__intro">
        The food photos come from Wikimedia Commons and are used under the licences below. They are cropped and
        resized for Gym Pal. Each credit links to the original photo.
      </p>
      <ul className="list credits">
        {list.map(({ photo, foods }) => {
          const lic = licenceUrl(photo.lic);
          return (
            <li key={photo.src} className="credit">
              <FoodThumb food={foods[0]} size={40} />
              <span className="grow">
                <span className="credit__foods">{foods.map((f) => f.name).join(' · ')}</span>
                <span className="credit__by">
                  <a href={photo.url} target="_blank" rel="noopener noreferrer">
                    {photo.by}<span className="sr-only"> (Wikimedia Commons, opens in a new tab)</span>
                  </a>
                  {', '}
                  {lic ? <a href={lic} target="_blank" rel="noopener noreferrer license">{photo.lic}</a> : photo.lic}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
