#!/usr/bin/env python3
"""
Build Gym Pal's restaurant food list (src/data/restaurants.ts) from the research in this folder.

    python3 scripts/menus/build.py      (from the project folder)

Sources (see notes.md):
  - Domino's Pakistan: its own published nutrition table (dominos.tsv, from the API behind dominos.com.pk/nutritionalinfo)
  - McDonald's Pakistan: its published nutrition guide (mcdonalds.com.pk/nutritional-guide)
  - KFC UK: its published nutrition PDF; Crumbl: calories on its own site
  - KFC Pakistan, Cheezious, Pizza Hut Pakistan, Broadway, Hardee's Pakistan, Johnny & Jugnu, OPTP, Savour Foods:
    menus from their own sites or listings, no published nutrition, so every number is our estimate, built from
    the published values named in each item's note.
"""
import csv, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'src', 'data', 'restaurants.ts')

BRANDS = [
    # id, name, short label, Pakistani, src, url (the menu or nutrition page used), how the numbers were made
    ('kfc-pk', 'KFC Pakistan', 'KFC', True, 'est', 'https://www.kfcpakistan.com/',
     "Built from KFC's published values for the same items in the UK and Malaysia."),
    ('dominos-pk', "Domino's Pakistan", "Domino's", True, 'pub', 'https://www.dominos.com.pk/nutritionalinfo',
     "From Domino's Pakistan's own nutrition table, which covers every pizza in every size and crust."),
    ('mcd-pk', "McDonald's Pakistan", "McDonald's", True, 'pub', 'https://www.mcdonalds.com.pk/nutritional-guide/',
     "From McDonald's Pakistan's published nutrition guide."),
    ('cheezious', 'Cheezious', 'Cheezious', True, 'est', 'https://cheezious.com/',
     "Scaled from Domino's Pakistan's published values for similar pizzas and sizes."),
    ('pizzahut-pk', 'Pizza Hut Pakistan', 'Pizza Hut', True, 'est', 'https://www.pizzahutpakistan.com/',
     "Scaled from Domino's Pakistan's published values for similar pan pizzas."),
    ('broadway', 'Broadway Pizza', 'Broadway', True, 'est', 'https://v3.broadwaypizza.com.pk/',
     "Scaled from Domino's Pakistan's published values for similar pizzas."),
    ('hardees-pk', "Hardee's Pakistan", "Hardee's", True, 'est', 'https://www.hardees.com/',
     "From Hardee's USA's published values for the same items."),
    ('jj', 'Johnny & Jugnu', 'Johnny & Jugnu', True, 'est', '', "Worked out from what goes into each item."),
    ('optp', 'OPTP', 'OPTP', True, 'est', '', "Worked out from what goes into each item."),
    ('savour', 'Savour Foods', 'Savour', True, 'est', '', "Worked out from what goes into each plate."),
    ('crumbl', 'Crumbl', 'Crumbl', False, 'kcal', 'https://crumblcookies.com/',
     "Calories are Crumbl's own, for a whole cookie. Protein, carbs and fat are our estimate."),
    ('kfc-uk', 'KFC UK', 'KFC UK', False, 'pub', 'https://brand-uk.assets.kfc.co.uk/nutrition-allergens.pdf',
     "From KFC UK's published nutrition guide."),
]
BRAND = {b[0]: b for b in BRANDS}
# the app icon on each chain's tile (no logos: they are trademarks)
BRAND_ICON = {'kfc-pk': 'drumstick', 'dominos-pk': 'pizza', 'mcd-pk': 'hamburger', 'cheezious': 'pizza', 'pizzahut-pk': 'pizza',
              'broadway': 'pizza', 'hardees-pk': 'hamburger', 'jj': 'sandwich', 'optp': 'hamburger', 'savour': 'cooking-pot',
              'crumbl': 'cake-slice', 'kfc-uk': 'drumstick'}
# extra spellings people type for each chain
BRAND_AKA = {
    'kfc-pk': 'kfc, kentucky', 'dominos-pk': 'dominos, domino, dominoes', 'mcd-pk': 'mcdonalds, macdonalds, mcd, mcdonald',
    'cheezious': 'cheezious, cheezius, cheezous, cheesious', 'pizzahut-pk': 'pizza hut, pizzahut', 'broadway': 'broadway pizza',
    'hardees-pk': 'hardees, hardee', 'jj': 'johnny jugnu, johnny and jugnu, j&j, jnj', 'optp': 'optp, one potato two potato',
    'savour': 'savour foods, savor, savour', 'crumbl': 'crumbl, crumble, crumbl cookies', 'kfc-uk': 'kfc uk, kfc',
}

LOOK = [  # (pattern on the item's name, generic food whose icon it borrows; '' for none), first match wins
    (r'cinna|pop dot|apple pie|coleslaw', ''), (r'lava|choco', 'chocolate-cake'), (r'cookie', 'cookie'),
    (r'sundae|mcflurry', 'ice-cream'), (r'shake', 'milkshake'),
    (r'pepperoni', 'pizza-pepperoni'), (r'(cheese lover|all cheese|super cheese|veg)\w* pizza', 'pizza-cheese'),
    (r'pizza|calzone|20-inch', 'pizza-chicken-tikka'), (r'loaded|bomber', 'loaded-fries'),
    (r'fries|wedges|curl', 'fries'), (r'wing', 'hot-wings'), (r'nugget|hot shot|popcorn|mega bites', 'nuggets'),
    (r'strip|tender|kicker', 'chicken-strips'), (r'fried chicken|original recipe|hot & crispy|chicken & chips', 'broast'),
    (r'pulao', 'chicken-pulao'), (r'rice', 'egg-fried-rice'), (r'sandwich', 'sub-sandwich'),
    (r'wrap|twister|zingeratha|mcarabia|bazooka', 'chicken-wrap'),
    (r'filet-o-fish', 'fish-burger'), (r'big mac|super star|smash|007|mushroom', 'large-burger'),
    (r'cheese ?burger|famous star', 'cheeseburger'), (r'beef burger', 'hamburger'),
    (r'zinger|krunch|kentucky|pickle burger|mcchicken|chicken mac|chicken burger|wehshi|fillet|bazinga|reggy', 'zinger-burger'),
    (r'alfredo pasta|creamy|fettuccine', 'pasta-alfredo'), (r'pasta', 'pasta-cooked'),
    (r'dinner roll', 'bread-white'), (r'garlic|bread|twists|dough balls|cheezy sticks|bites', 'garlic-bread'),
    (r'rolls?$', 'spring-roll'), (r'corn', 'corn-cob'), (r'dip|sauce', 'mayonnaise'),
]


def look_of(name):
    n = name.lower()
    for pat, gid in LOOK:
        if re.search(pat, n):
            return gid
    raise SystemExit(f'no look rule for {name}')


foods = []


def add(id, brand, name, servings, cat='fast', src=None, unit='', aka='', note=''):
    """servings: (label, grams, kcal, protein, carbs, fat[, pieces[, group]])"""
    assert not any(f['id'] == id for f in foods), id
    ss = []
    for s in servings:
        label, g, kcal, p, c, f = s[:6]
        pieces = s[6] if len(s) > 6 else None
        group = s[7] if len(s) > 7 else None
        ss.append([label, round(g), round(kcal, 1), round(p, 1), round(c, 1), round(f, 1), pieces, group])
    foods.append(dict(id=id, brand=brand, name=name, cat=cat, src=src or BRAND[brand][4], unit=unit, aka=aka, note=note, servings=ss,
                      look=look_of(name)))


def scaled(kcal, p, c, f, tol=0.12):
    """Macros that add up to kcal: published ones when they agree within tol, else scaled to fit."""
    m = p * 4 + c * 4 + f * 9
    if m <= 0 or abs(m - kcal) / kcal <= tol:
        return p, c, f, False
    k = kcal / m
    return p * k, c * k, f * k, True


# ---------------------------------------------------------------- Domino's Pakistan (published)
rows = list(csv.DictReader(open(os.path.join(HERE, 'dominos.tsv')), delimiter='\t'))
num = lambda x: float(x) if x not in ('', None) else None

PIZZA_NAME = {
    'Super Cheese': 'Super Cheese', 'Veggie Fiest': 'Veggie Fiesta', 'TEX-MEX': 'Tex-Mex', 'LEGEND RANCH': 'Legend Ranch',
    'LEDEND BBQ': 'Legend BBQ', 'SPICY LEGEND': 'Spicy Legend', 'PAKISTANI HOT SRIRACHA': 'Pakistani Hot Sriracha',
    'PAKISTANI HOT': 'Pakistani Hot', 'BBQ CHICKEN': 'BBQ Chicken', 'CRISPY CHICKEN BURGER': 'Crispy Chicken Burger',
    'PERI PERI CHICKEN': 'Peri Peri Chicken', 'CHICKEN TIKKA': 'Chicken Tikka', 'HAWAIN CHICKEN': 'Hawaiian Chicken',
    'TEN TOPPING': 'Ten Topping', 'CREAMY PERI': 'Creamy Peri', 'CREAMY MUGHLAI': 'Creamy Mughlai', 'CREAMY TIKKA': 'Creamy Tikka',
    'GARLIC MAYO': 'Garlic Mayo', 'CHICKEN SMOKED SAUSAGE': 'Chicken Smoked Sausage', 'HAWAIN BEEF': 'Hawaiian Beef',
    'Sauce Boss': 'Sauce Boss', 'ITALIANO': 'Italiano', 'PEPPERONI PASSION': 'Pepperoni Passion', 'PEPPERONI HOT': 'Pepperoni Hot',
    'EXTRAVAGANZA': 'Extravaganza', 'BEEF CHEESE BURGER': 'Beef Cheese Burger', 'PHILLY CHEESE STEAK': 'Philly Cheese Steak',
    'Alfredo Pizza': 'Alfredo',
}
# variation -> (order, group, size label)
VAR = {
    'Hand Tossed Small': (0, 'Hand tossed', 'Small'), 'Hand Tossed Small Plus': (1, 'Hand tossed', 'Small Plus'),
    'Hand Tossed Medium': (2, 'Hand tossed', 'Medium'), 'Hand Tossed Large': (3, 'Hand tossed', 'Large'),
    'Pan Small': (4, 'Pan', 'Small'), 'Pan Small Plus': (5, 'Pan', 'Small Plus'), 'Pan Medium': (6, 'Pan', 'Medium'),
    'Pan Large': (7, 'Pan', 'Large'), 'Italian Thin Medium': (8, 'Italian thin', 'Medium'), 'Italian Thin Large': (9, 'Italian thin', 'Large'),
    'Crunchy Thin Medium': (10, 'Crunchy thin', 'Medium'), 'Crunchy Thin Large': (11, 'Crunchy thin', 'Large'),
    'Double Melt Medium': (12, 'Double Melt', 'Medium'), 'Double Melt Large': (13, 'Double Melt', 'Large'),
    'Hand Tossed Large Stuffed Crust': (14, 'Stuffed crust', 'Large'), 'Cheese Burst': (15, 'Cheese Burst', 'Cheese Burst'),
    'New Yorker XL': (16, 'New Yorker', 'XL'),
}
DEFAULT_VAR = 'Hand Tossed Medium'
pizza_rows = {}
for r in rows:
    if r['group'] == 'Pizza':
        pizza_rows.setdefault(r['item'], []).append(r)

dom_fixed = []
for item, rs in pizza_rows.items():
    name = PIZZA_NAME[item]
    ss, adjusted = [], False
    for r in sorted(rs, key=lambda r: VAR[r['variation']][0]):
        per, tot = num(r['kcal_piece']), num(r['kcal_total'])
        pcs = int(re.sub(r'\D', '', r['pieces'] or '') or 0)
        if not pcs or not (per or tot) or num(r['fat']) is None:
            continue
        if not tot:
            tot = per * pcs
        elif per and abs(tot - per * pcs) > 0.15 * tot:
            # a typo in the table (Ten Topping, hand tossed medium, lists 12266 kcal for 8 slices of 153 kcal):
            # keep whichever total matches the pizza's protein, carbs and fat
            m = 4 * num(r['protein']) + 4 * num(r['carbs']) + 9 * num(r['fat'])
            tot = min((tot, per * pcs), key=lambda t: abs(t - m))
        p, c, f, adj = scaled(tot, num(r['protein']), num(r['carbs']), num(r['fat']))
        adjusted |= adj
        k = tot / pcs
        _, group, size = VAR[r['variation']]
        ss.append((r['variation'], (size, k / 2.6, k, p / pcs, c / pcs, f / pcs, pcs, group)))
    ss.sort(key=lambda x: (x[0] != DEFAULT_VAR, VAR[x[0]][0]))
    note = "Some sizes' protein, carbs and fat in Domino's table don't add up to its calories; we kept the calories and scaled the rest." if adjusted else ''
    if adjusted:
        dom_fixed.append(name)
    add('dom-' + re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-'), 'dominos-pk', f'{name} pizza', [s for _, s in ss],
        unit='slice', aka='pizza', note=note)

side = {(r['group'], r['variation']): r for r in rows if r['group'] != 'Pizza'}


def dom_row(key):
    r = next(v for (g, var), v in side.items() if var == key)
    return num(r['kcal_piece']), num(r['kcal_total']), num(r['protein']), num(r['carbs']), num(r['fat'])


def dom_pieces(id, name, key, n_total, picks, unit='piece', cat='fast', aka='', grams_each=None):
    per, tot, p, c, f = dom_row(key)
    tot = tot or per * n_total
    p, c, f, adj = scaled(tot, p, c, f)
    k = tot / n_total
    g1 = grams_each or k / 3
    word = unit + ('s' if unit[-1] != 's' else '')
    ss = [(f'1 {unit}' if n == 1 else f'{n} {word}', g1 * n, k * n, p / n_total * n, c / n_total * n, f / n_total * n) for n in picks]
    note = "Domino's protein, carbs and fat for this item don't add up to its calories; we kept the calories and scaled the rest." if adj else ''
    add(id, 'dominos-pk', name, ss, cat=cat, unit=unit, aka=aka, note=note)


dom_pieces('dom-wings', 'Chicken wings', 'Chicken Wings (Pcs)', 12, [1, 4, 8, 12], aka='wings', grams_each=30)
dom_pieces('dom-kickers', 'Chicken Kickers', 'Chicken Kickers (Pcs)', 8, [1, 4, 8, 12], aka='kickers, chicken pieces')
dom_pieces('dom-dynamite-kickers', 'Dynamite Kickers', 'Dynamite Kickers (Pcs)', 8, [1, 4, 8, 12], aka='kickers')
dom_pieces('dom-strips', 'Chicken strips', 'Chicken Strips (Pcs)', 4, [1, 4, 8], aka='tenders')
dom_pieces('dom-garlic-bread', 'Garlic bread', 'Garlic Bread (Pcs)', 8, [1, 8])
dom_pieces('dom-cheesy-garlic-bread', 'Cheesy garlic bread', 'Cheesy Garlic Bread (Pcs)', 8, [1, 8])
dom_pieces('dom-garlic-twists', 'Garlic bread twists', 'Garlic Bread Twists (Pc)', 1, [1], unit='portion')
dom_pieces('dom-cheesy-bread', 'Cheesy bread', 'Cheesy Bread (Pcs)', 8, [1, 8])
dom_pieces('dom-dough-balls', 'Twisted dough balls', 'Twisted Dough Balls (Pcs)', 8, [1, 8])
dom_pieces('dom-bread-sticks', 'Garlic bread sticks', 'Garlic Bread Sticks (Pcs)', 4, [1, 4])
dom_pieces('dom-parmesan-bites', 'Parmesan bread bites', 'Parmesan Bread Bites', 16, [1, 16], unit='bite')
dom_pieces('dom-wedges', 'Potato wedges', 'Potato Wedges (g)', 1, [1], unit='box', grams_each=200)
# fries: regular is consistent (167 kcal per 100 g); the large row's total (667) disagrees with its own per-portion and
# macro numbers, so the large is 2 x regular
_, fr, fp, fc, ff = dom_row('Oven Baked Fries (Regular) (g)')
add('dom-fries', 'dominos-pk', 'Oven baked fries', [('Regular (100 g)', 100, fr, fp, fc, ff), ('Large (200 g)', 200, fr * 2, fp * 2, fc * 2, ff * 2)],
    unit='portion', aka='fries, chips', note="The large uses twice the regular: Domino's figures for the large don't agree with each other.")
dips = []
for key, label in [('Marinara (g)', 'Marinara'), ('Ranch (g)', 'Ranch'), ('BBQ (g)', 'BBQ'), ('Hot (g)', 'Hot sauce'),
                   ('Peri Peri (g)', 'Peri Peri'), ('Garlic Mayo (g)', 'Garlic mayo')]:
    per, tot, p, c, f = dom_row(key)
    dips.append((label, 40, tot, p, c, f))
add('dom-dips', 'dominos-pk', 'Dips', dips, unit='dip', aka='sauce, dip, mayo')
# lava cake: the one-piece row lists 23 g protein; the two-piece row adds up, so one cake is half of it
_, lt, lp, lc, lf = dom_row('Lava Cake- Two Piece')
add('dom-lava-cake', 'dominos-pk', 'Lava cake', [('1 cake', 90, lt / 2, lp / 2, lc / 2, lf / 2), ('2 cakes', 180, lt, lp, lc, lf)],
    cat='sweet', unit='cake', aka='choco lava, dessert', note="From the two-piece row: the one-piece row's protein looks like a typo.")
dom_pieces('dom-cinna-stix', 'Cinna Stix', 'Cinna Stix (Pcs)', 8, [1, 8], cat='sweet', aka='cinnamon, dessert')
dom_pieces('dom-choco-bread', 'Choco bread', 'Choco Bread (Pcs)', 8, [1, 8], cat='sweet', aka='chocolate bread, dessert')
dom_pieces('dom-cinna-bites', 'Cinna Bites', 'Cinna Bites', 16, [1, 16], unit='bite', cat='sweet', aka='cinnamon, dessert')
dom_pieces('dom-pop-dot', 'Pop Dot', 'Pop Dot (Pcs)', 8, [1, 8], cat='sweet', aka='dessert')
dom_pieces('dom-choco-fold', 'Choco Crunchy Fold', 'Choco Crunchy Fold', 2, [1, 2], cat='sweet', aka='dessert')
for key in ['Chicken Tikka Pizza Roll', 'Peri Peri Pizza Roll', 'Sauces Boss Pizza Roll', 'Chicken Seekh kabab Pizza Roll',
            'Chicken Supreme Pizza Roll', 'Alfredo Pizza Roll']:
    nm = key.replace('Sauces Boss', 'Sauce Boss').replace('Seekh kabab', 'Seekh Kabab')
    dom_pieces('dom-' + re.sub(r'[^a-z0-9]+', '-', nm.lower()).strip('-'), nm, key, 1, [1], unit='roll', aka='pizza roll, loaded roll')
dom_pieces('dom-red-pasta', 'Signature Red Sauce Pasta', 'Signature Red Sauce Pasta', 1, [1], unit='box', aka='pasta')
dom_pieces('dom-alfredo-pasta', 'Creamy Alfredo Pasta', 'Creamy Alfredo Pasta', 1, [1], unit='box', aka='pasta, white sauce')

# ---------------------------------------------------------------- estimated pizzas (Cheezious, Pizza Hut, Broadway)
# macro split per flavour family from Domino's Hand Tossed Large; whole-pizza calories per size are for a plain chicken
# tikka, scaled by a family multiplier (also from Domino's: cheese +2%, creamy +24%, stuffed crust +24%, ...)
fam_src = {'tikka': 'CHICKEN TIKKA', 'cheese': 'Super Cheese', 'veg': 'Veggie Fiest', 'pepperoni': 'PEPPERONI PASSION',
           'supreme': 'EXTRAVAGANZA', 'creamy': 'CREAMY TIKKA', 'kabab': 'CHICKEN TIKKA'}
SPLIT = {}
for fam, item in fam_src.items():
    r = next(r for r in pizza_rows[item] if r['variation'] == 'Hand Tossed Large')
    p, c, f = num(r['protein']), num(r['carbs']), num(r['fat'])
    m = p * 4 + c * 4 + f * 9
    SPLIT[fam] = (p * 4 / m, c * 4 / m, f * 9 / m)
r = next(r for r in pizza_rows['CHICKEN TIKKA'] if r['variation'] == 'Hand Tossed Large Stuffed Crust')
p, c, f = num(r['protein']), num(r['carbs']), num(r['fat'])
m = p * 4 + c * 4 + f * 9
SPLIT['stuffed'] = (p * 4 / m, c * 4 / m, f * 9 / m)


def est_pizza(id, brand, name, fam, mult, sizes, note, aka='pizza'):
    sp = SPLIT[fam]
    ss = []
    for label, inch, slices, whole in sizes:
        k = whole * mult / slices
        ss.append((f'{label} ({inch}″)' if inch else label, k / 2.6, k, k * sp[0] / 4, k * sp[1] / 4, k * sp[2] / 9, slices))
    add(id, brand, name, ss, unit='slice', aka=aka, note=note)


CHZ = [('Small', 7, 4, 800), ('Regular', 10, 6, 1500), ('Large', 13, 8, 2350), ('Party', 16, 12, 3400)]
CHZ_RLP = CHZ[1:]
CHZ_RL = CHZ[1:3]
CHZ_THIN = [('Regular', 10, 6, 1050), ('Large', 13, 8, 1650)]
chz_note = "Sizes and slices from Cheezious; calories scaled from Domino's Pakistan's published pan and hand-tossed pizzas."
for id, name, fam, mult, sizes in [
    ('chicken-tikka', 'Chicken Tikka', 'tikka', 1.0, CHZ), ('chicken-fajita', 'Chicken Fajita', 'tikka', 1.0, CHZ),
    ('chicken-lover', 'Chicken Lover', 'tikka', 1.1, CHZ), ('chicken-tandoori', 'Chicken Tandoori', 'tikka', 1.0, CHZ),
    ('hot-n-spicy', 'Hot n Spicy', 'tikka', 1.0, CHZ), ('vegetable', 'Vegetable', 'veg', 0.96, CHZ),
    ('chicken-mushroom', 'Chicken Mushroom', 'tikka', 1.0, CHZ), ('cheese-lover', 'Cheese Lover', 'cheese', 1.02, CHZ),
    ('sausage', 'Sausage', 'pepperoni', 1.03, CHZ), ('black-pepper-tikka', 'Black Pepper Tikka', 'tikka', 1.0, CHZ),
    ('chicken-supreme', 'Chicken Supreme', 'supreme', 1.08, CHZ), ('euro', 'Euro', 'supreme', 1.06, CHZ),
    ('chicken-extreme', 'Chicken Extreme', 'supreme', 1.12, CHZ_RLP), ('behari-kabab', 'Behari Kabab', 'kabab', 1.12, CHZ_RLP),
    ('stuff-crust', 'Stuff Crust', 'stuffed', 1.28, CHZ_RLP), ('crown-crust', 'Crown Crust', 'stuffed', 1.3, CHZ_RLP),
    ('malai-tikka', 'Malai Tikka', 'creamy', 1.2, CHZ_RL), ('beef-pepperoni', 'Beef Pepperoni Pan Crust', 'pepperoni', 1.05, CHZ),
    ('thin-tikka', 'Thin Crust Tikka', 'tikka', 1.0, CHZ_THIN), ('thin-fajita', 'Thin Crust Fajita', 'tikka', 1.0, CHZ_THIN),
    ('thin-cheese-lover', 'Thin Crust Cheese Lover', 'cheese', 1.02, CHZ_THIN), ('thin-veggie-lover', 'Thin Crust Veggie Lover', 'veg', 0.96, CHZ_THIN),
    ('thin-beef-pepperoni', 'Thin Crust Beef Pepperoni', 'pepperoni', 1.03, CHZ_THIN),
]:
    est_pizza('chz-' + id, 'cheezious', f'{name} pizza', fam, mult, sizes, chz_note)

C = 'cheezious'
add('chz-strips', C, 'Chicken Strips', [('3 strips with sauce', 160, 475, 40, 20, 26)], unit='portion', aka='tenders')
add('chz-behari-rolls', C, 'Behari Rolls', [('4 rolls with sauce', 260, 700, 30, 70, 33)], unit='portion')
add('chz-arabic-rolls', C, 'Arabic Rolls', [('4 rolls with sauce', 260, 680, 30, 72, 30)], unit='portion')
add('chz-calzone-chunks', C, 'Calzone Chunks', [('4 pieces with fries', 330, 900, 36, 95, 42)], unit='portion')
add('chz-flaming-wings', C, 'Flaming Wings', [('6 wings', 210, 570, 36, 10, 43), ('12 wings', 420, 1140, 72, 20, 86)], unit='portion', aka='peri peri wings')
add('chz-oven-wings', C, 'Oven Baked Wings', [('6 wings', 200, 528, 36, 6, 40), ('12 wings', 400, 1056, 72, 12, 80)], unit='portion', aka='wings')
add('chz-cheezy-sticks', C, 'Cheezy Sticks', [('1 portion', 230, 645, 26, 70, 29)], unit='portion', aka='cheese sticks, garlic bread')
add('chz-euro-sandwich', C, 'Euro Sandwich', [('1 sandwich', 280, 700, 38, 62, 33)], unit='sandwich')
add('chz-mexican-sandwich', C, 'Mexican Sandwich', [('1 sandwich', 280, 716, 38, 60, 36)], unit='sandwich')
add('chz-pizza-stacker', C, 'Pizza Stacker', [('1 stacker', 290, 742, 34, 66, 38)], unit='stacker')
add('chz-crunchy-pasta', C, 'Crunchy Chicken Pasta', [('1 box', 380, 852, 34, 80, 44)], unit='box', aka='pasta')
add('chz-alfredo-pasta', C, 'Fettuccine Alfredo Pasta', [('1 box', 380, 818, 38, 72, 42)], unit='box', aka='pasta, white sauce')
add('chz-bazooka', C, 'Bazooka', [('1 wrap', 250, 613, 30, 58, 29)], unit='wrap', aka='wrap')
add('chz-bazinga', C, 'Bazinga Burger', [('1 burger', 230, 556, 28, 48, 28)], unit='burger')
add('chz-reggy', C, 'Reggy Burger', [('1 burger', 170, 429, 18, 42, 21)], unit='burger')
add('chz-fried-chicken', C, 'Fried Chicken', [('1 piece', 110, 290, 22, 12, 17), ('3 pieces', 330, 870, 66, 36, 51)], unit='piece', aka='broast')
add('chz-nuggets', C, 'Chicken Nuggets', [('5 nuggets', 95, 230, 16, 13, 13)], unit='portion')
add('chz-fries', C, 'Fries', [('1 portion', 115, 320, 4, 42, 15)], unit='portion', aka='chips')

PH = [('Small', 6, 4, 650), ('Medium', 9, 6, 1340), ('Large', 12, 8, 2150), ('Extra Large', 15, 12, 3180)]
ph_note = "Sizes from Pizza Hut Pakistan's menu (slices and inches are typical); calories scaled from Domino's Pakistan's published pan pizzas."
for id, name, fam, mult, sizes in [
    ('very-veggie', 'Very Veggie', 'veg', 0.96, PH), ('cheese-lovers', 'Cheese Lovers', 'cheese', 1.02, PH),
    ('chicken-fajita', 'Chicken Fajita', 'tikka', 1.0, PH), ('classic-pepperoni', 'Classic Pepperoni', 'pepperoni', 1.03, PH),
    ('classic-chicken-ranch', 'Classic Chicken Ranch', 'creamy', 1.15, PH), ('chicken-tikka', 'Chicken Tikka', 'tikka', 1.0, PH),
    ('hot-stuff', 'Hot Stuff', 'tikka', 1.05, PH), ('super-sicilian', 'Super Sicilian', 'supreme', 1.05, PH),
    ('chicken-supreme', 'Chicken Supreme', 'supreme', 1.08, PH), ('spicy-chicken-ranch', 'Spicy Chicken Ranch', 'creamy', 1.15, PH),
    ('peri-peri-chicken', 'Peri Peri Chicken', 'tikka', 1.03, PH), ('malai-boti', 'Malai Boti', 'creamy', 1.2, PH),
    ('super-supreme', 'Super Supreme', 'supreme', 1.12, PH), ('dynamite-chicken', 'Dynamite Chicken', 'creamy', 1.22, PH),
    ('jalapeno-pepperoni', 'Jalapeno Pepperoni', 'pepperoni', 1.03, PH[:3]), ('deluxe-pepperoni', 'Deluxe Pepperoni', 'pepperoni', 1.08, PH),
]:
    est_pizza('ph-' + id, 'pizzahut-pk', f'{name} pizza', fam, mult, sizes, ph_note)
P = 'pizzahut-pk'
add('ph-garlic-bread-supreme', P, 'Garlic Bread Supreme', [('2 pieces', 110, 298, 11, 32, 14), ('4 pieces', 220, 596, 22, 64, 28), ('6 pieces', 330, 894, 33, 96, 42)], unit='portion', aka='cheese garlic bread')
add('ph-garlic-bread', P, 'Garlic Bread', [('2 pieces', 90, 230, 6, 30, 9.5), ('4 pieces', 180, 460, 12, 60, 19), ('6 pieces', 270, 690, 18, 90, 28.5)], unit='portion')
add('ph-wings', P, 'Chicken Wings', [('4 wings', 130, 300, 24, 4, 21), ('8 wings', 260, 600, 48, 8, 42), ('12 wings', 390, 900, 72, 12, 63)], unit='portion', aka='wings')
add('ph-peri-wings', P, 'Peri Peri Wings', [('4 wings', 140, 330, 24, 6, 23.5), ('8 wings', 280, 660, 48, 12, 47), ('12 wings', 420, 990, 72, 18, 70.5)], unit='portion', aka='wings')
add('ph-dynamite-wings', P, 'Dynamite Wings', [('4 wings', 150, 380, 24, 8, 28), ('8 wings', 300, 760, 48, 16, 56), ('12 wings', 450, 1140, 72, 24, 84)], unit='portion', aka='wings')
add('ph-wedges', P, 'Potato Wedges', [('12 pieces', 160, 360, 5, 48, 16.5), ('24 pieces', 320, 720, 10, 96, 33)], unit='portion')
add('ph-mexican-sandwich', P, 'Mexican Sandwich', [('1 sandwich', 260, 648, 35, 55, 32)], unit='sandwich')
add('ph-mushroom-sandwich', P, 'Mushroom and Cheese Sandwich', [('1 sandwich', 260, 619, 33, 52, 31)], unit='sandwich')
add('ph-cookie', P, "Hershey's Cookie", [('1 slice', 55, 260, 3, 34, 12.5), ('Whole cookie (8 slices)', 440, 2080, 24, 272, 100)], cat='sweet', unit='portion', aka='cookie, dessert')
add('ph-lava-cake', P, 'Lava Cake', [('1 cake', 90, 331, 4, 36, 19), ('2 cakes', 180, 662, 8, 72, 38)], cat='sweet', unit='cake', aka='dessert')
add('ph-dips', P, 'Dips', [('Dynamite', 25, 140, 0.3, 2.5, 14.5), ('Peri Peri', 25, 100, 0.1, 2, 10), ('Ranch', 25, 120, 0.4, 1.5, 12.5)], unit='dip', aka='sauce')

BW = [('Small', 8, 4, 780), ('Medium', 11, 6, 1380), ('Large', 14, 8, 2080)]
bw_note = "Flavours from Broadway's menu; sizes are typical; calories scaled from Domino's Pakistan's published pizzas."
for id, name, fam, mult in [
    ('nawabi-chicken-tikka', 'Nawabi Chicken Tikka', 'tikka', 1.05), ('creamy-supreme', 'Creamy Supreme', 'creamy', 1.2),
    ('chicken-surprise', 'Chicken Surprise', 'supreme', 1.05), ('chicago-bold-fold', 'Chicago Bold Fold', 'stuffed', 1.25),
    ('phantom', 'Phantom', 'creamy', 1.15), ('dancing-fajita', 'Dancing Fajita', 'tikka', 1.0), ('tarzan-tikka', 'Tarzan Tikka', 'tikka', 1.03),
    ('mughlai-beast', 'Mughlai Beast', 'creamy', 1.18), ('all-cheese', 'All Cheese', 'cheese', 1.02), ('all-veggie', 'All Veggie', 'veg', 0.96),
    ('kabab-pro-max', 'Kabab Pro Max', 'kabab', 1.15), ('jamaican-bbq', 'Jamaican BBQ', 'tikka', 1.05), ('west-side-garlic', 'West Side Garlic', 'creamy', 1.18),
    ('mamamia-classic', 'Mamamia Classic', 'tikka', 1.0), ('godspell-beef-load', 'Godspell Beef Load', 'pepperoni', 1.12),
    ('gypsy-euro', 'Gypsy Euro', 'supreme', 1.08), ('wicked-blend', 'Wicked Blend', 'supreme', 1.1), ('arabic-ranch', 'Arabic Ranch', 'creamy', 1.18),
    ('habanero-kick', 'Habanero Kick', 'tikka', 1.03),
]:
    est_pizza('bw-' + id, 'broadway', f'{name} pizza', fam, mult, BW, bw_note)
B = 'broadway'
add('bw-20-inch-slice', B, '20-inch pizza slice', [('1 slice', 210, 552, 24, 60, 24)], unit='slice', aka='pizza, xxl slice')
add('bw-garlic-breads', B, 'Garlic Breads', [('6 pieces', 180, 478, 12, 66, 18.5)], unit='portion')
add('bw-saucy-garlic-bread', B, 'Saucy Garlic Bread', [('6 pieces', 200, 562, 14, 68, 26)], unit='portion')
add('bw-mozzarella-breads', B, 'Mozzarella Breads', [('6 pieces', 210, 621, 24, 66, 29)], unit='portion', aka='cheese bread')
add('bw-crinkle-fries', B, 'Crinkle Fries', [('1 box (200 g)', 200, 564, 6.5, 76, 26)], unit='box', aka='fries, chips')
add('bw-mega-bites', B, 'Chicken Mega Bites', [('6 pieces', 170, 518, 32, 30, 30)], unit='portion', aka='nuggets, popcorn chicken')
add('bw-wings', B, 'Chicken Wings', [('6 wings', 190, 478, 36, 8, 33.5)], unit='portion', aka='wings')
add('bw-pizza-roll', B, 'Pizza Roll', [('1 roll', 240, 652, 25, 66, 32)], unit='roll')
add('bw-creamy-pasta', B, 'Creamy Pasta', [('1 box', 360, 805, 34, 75, 41)], unit='box', aka='pasta, white sauce')
add('bw-value-pasta', B, 'Spicy Garlic Ranch Pasta (value)', [('1 box', 250, 551, 22, 55, 27)], unit='box', aka='pasta')
add('bw-sandwich', B, 'Oven Baked Sandwich', [('1 sandwich', 260, 647, 34, 58, 31)], unit='sandwich')
add('bw-calzone', B, 'Calzone', [('1 calzone', 330, 852, 38, 85, 40)], unit='calzone')
add('bw-chocolate-bread', B, 'Chocolate Bread', [('6 pieces', 200, 700, 12, 100, 28)], cat='sweet', unit='portion', aka='dessert')
add('bw-lava-cake', B, 'Chocolate Lava Cake', [('1 cake', 90, 331, 4, 36, 19)], cat='sweet', unit='cake', aka='dessert')

# ---------------------------------------------------------------- KFC Pakistan (estimated)
K = 'kfc-pk'
uk, my = "KFC UK's", "KFC Malaysia's"
add('kfc-zinger', K, 'Zinger Burger', [('1 burger', 197, 573, 24, 49, 31)], unit='burger', aka='zinger',
    note=f"From {my} published Zinger Burger (197 g, 573 kcal); KFC UK's is smaller, at 468 kcal.")
add('kfc-mighty-zinger', K, 'Mighty Zinger', [('1 burger', 340, 925, 54, 61, 51.5)], unit='burger', aka='zinger, double zinger',
    note="Two Zinger fillets, cheese and two mayos in a bigger bun, added up from KFC's published Zinger values.")
add('kfc-zinger-stacker', K, 'Zinger Stacker', [('1 burger', 280, 710, 37.5, 60, 35.5)], unit='burger', aka='zinger, stacker',
    note="Pakistan's Stacker has two Krunch fillets, cheese, jalapeños and two sauces. KFC UK's, with two Zinger fillets, is 813 kcal.")
add('kfc-krunch-burger', K, 'Krunch Burger', [('1 burger', 150, 425, 19, 40, 21)], unit='burger', aka='krunch',
    note="A smaller fillet, spicy mayo and lettuce in a sesame bun, built from KFC's published fillet and bun values.")
add('kfc-kentucky-burger', K, 'Kentucky Burger', [('1 burger', 250, 650, 35.5, 59, 30)], unit='burger',
    note="A Zinger fillet with beef pepperoni, fried onions, cheese and BBQ sauce, added up from KFC's published Zinger values.")
add('kfc-pickle-burger', K, 'Pickle Burger', [('1 burger', 230, 575, 28, 49, 29.5)], unit='burger',
    note="A Zinger fillet with pickle ranch sauce and crispy pickles, added up from KFC's published Zinger values.")
add('kfc-twister', K, 'Twister', [('1 wrap', 230, 520, 28.4, 46.1, 24)], unit='wrap', aka='wrap',
    note=f"Taken from {uk} published Kentucky Mayo Twister (520 kcal).")
add('kfc-zingeratha', K, 'Zingeratha', [('1 wrap', 230, 630, 31, 57, 30)], unit='wrap', aka='paratha roll, wrap',
    note=f"Two strips (from {uk} published Tender) with imli chutney and mint mayo in a paratha.")
add('kfc-rice-spice', K, 'Rice & Spice', [('1 box', 330, 630, 18, 96, 20)], unit='box', aka='rice box, hot shots rice',
    note="Buttery spiced rice with 6 Hot Shots and Vietnamese sauce. KFC UK's Zinger Ranch Rice Bowl is 543 kcal.")
add('kfc-hot-crispy', K, 'Hot & Crispy chicken', [('1 piece', 110, 290, 22, 12, 17), ('2 pieces', 220, 580, 44, 24, 34), ('3 pieces', 330, 870, 66, 36, 51)],
    unit='piece', aka='fried chicken, broast, bucket',
    note=f"{uk} published average piece of Original Recipe is 241 kcal; Hot & Crispy has a thicker coating, so we add about a fifth.")
add('kfc-chicken-chips', K, 'Chicken & Chips', [('1 box', 420, 1000, 50.6, 95, 45.8)], unit='box',
    note="Two Hot & Crispy pieces, fries, a dinner roll and Vietnamese sauce, added up from the items here.")
add('kfc-strips', K, 'Boneless Strips', [('3 strips', 135, 375, 39.3, 17.4, 16.2), ('1 strip', 45, 125, 13.1, 5.8, 5.4)], unit='portion', aka='tenders, strips',
    note=f"From {uk} published Tender (125 kcal a piece).")
add('kfc-pickle-strips', K, 'Pickle Strips', [('1 box', 400, 890, 55, 64, 46)], unit='box',
    note="Four strips, pickles, pickle ranch dip and fries, added up from the items here.")
add('kfc-hot-shots', K, 'Hot Shots', [('9 pieces', 135, 410, 28, 24, 22.5)], unit='portion', aka='popcorn chicken',
    note=f"From {my} published Popcorn Chicken, per gram.")
add('kfc-hot-shot-shakers', K, 'Hot Shot Shakers', [('1 box', 210, 650, 32, 30, 45)], unit='box', aka='popcorn chicken',
    note="Ten Hot Shots with chipotle sauce and ranch dip.")
add('kfc-nuggets', K, 'Plain Nuggets', [('6 nuggets', 108, 260, 20, 13, 14), ('9 nuggets', 162, 390, 30, 19.5, 21)], unit='portion', aka='nuggets',
    note=f"From {my} published Nuggets (108 g, 260 kcal).")
add('kfc-hot-wings', K, 'Hot Wings', [('1 wing', 30, 91, 4.9, 3.8, 6.2), ('10 wings (bucket)', 300, 910, 49, 38, 62)], unit='wing', aka='wings, hot wings bucket',
    note=f"From {uk} published Hot Wing (91 kcal each).")
add('kfc-buffalo-wings', K, 'Buffalo Wings', [('8 wings', 280, 790, 39, 32, 55.6)], unit='portion', aka='wings',
    note=f"Eight wings from {uk} published Hot Wing, plus the sauce.")
add('kfc-thai-wings', K, 'Thai Sweet Chilli Wings', [('8 wings', 290, 820, 39.5, 52, 50)], unit='portion', aka='wings',
    note=f"Eight wings from {uk} published Hot Wing, plus the sauce.")
add('kfc-masala-wings', K, 'Tangy Masala Wings', [('8 wings', 285, 805, 39, 45, 51.6)], unit='portion', aka='wings',
    note=f"Eight wings from {uk} published Hot Wing, plus the sauce.")
add('kfc-salsa-wings', K, 'Salsa Sprinkle Wings', [('8 wings', 245, 745, 39.5, 33, 50)], unit='portion', aka='wings',
    note=f"Eight wings from {uk} published Hot Wing, plus the seasoning.")
add('kfc-loaded-fries', K, 'Cheesy Chicken Loaded Fries', [('1 box', 330, 770, 25, 61, 46)], unit='box', aka='loaded fries',
    note="Fries with cheese sauce, spicy mayo, sriracha and Hot Shots, added up from the items here.")
add('kfc-fries', K, 'Fries', [('Regular', 105, 261, 3.1, 38, 9.8), ('Large', 150, 372, 4.4, 54, 14), ('Bucket', 195, 480, 5.7, 70, 18)], unit='portion', aka='chips',
    note=f"Regular and large from {uk} published fries; the bucket is a bit more than a large.")
add('kfc-masala-fries', K, 'Masala Fries', [('Regular', 108, 270, 3.2, 40, 9.8), ('Large', 155, 385, 4.6, 56.5, 14), ('Bucket', 200, 495, 6, 73, 18)], unit='portion', aka='chips',
    note=f"{uk} published fries plus the masala.")
add('kfc-coleslaw', K, 'Coleslaw', [('1 tub', 100, 150, 1.1, 6.1, 13)], unit='tub', note=f"From {uk} published Regular Coleslaw.")
add('kfc-corn', K, 'Corn On The Cob', [('1 cob', 160, 165, 4.5, 28, 6)], unit='cob', aka='corn, bhutta', note="A whole sweet corn cob with butter.")
add('kfc-dinner-roll', K, 'Dinner Roll', [('1 roll', 40, 115, 3.5, 21, 2)], unit='roll', aka='bun')
add('kfc-dips', K, 'Dips and sauces', [("Colonel's Secret Sauce", 30, 158, 0.7, 3.3, 15.6), ('Mayo Dip', 25, 170, 0.3, 0.5, 18.5),
    ('Garlic Mayo', 25, 165, 0.3, 1.5, 17.5), ('Black Pepper Mayo', 25, 165, 0.3, 1.5, 17.5), ('Spicy Mayo', 25, 155, 0.3, 2, 16),
    ('Creamy Ranch', 25, 120, 0.4, 1.5, 12.5), ('Chipotle Sauce', 25, 130, 0.3, 2, 13.5), ('BBQ Sauce', 25, 45, 0.2, 11, 0.1),
    ('Thai Sweet Chilli', 25, 55, 0.1, 13.5, 0.1), ('Buffalo Sauce', 25, 40, 0.2, 1, 4), ('Vietnamese Dip', 25, 50, 0.2, 12, 0.1)],
    unit='dip', aka='sauce, dip, mayo', note=f"Colonel's Secret Sauce from {uk} published Original Sauce; the rest from what goes into them.")

# ---------------------------------------------------------------- McDonald's Pakistan (published)
M = 'mcd-pk'
for id, name, serv, cat, unit in [
    ('mcd-beef-burger', 'Beef Burger', ('1 burger', 100, 270, 14, 31, 10), 'fast', 'burger'),
    ('mcd-cheeseburger', 'Cheeseburger', ('1 burger', 114, 326, 17, 32, 15), 'fast', 'burger'),
    ('mcd-big-mac', 'Big Mac', ('1 burger', 215, 527, 28, 41, 28), 'fast', 'burger'),
    ('mcd-mcchicken', 'McChicken', ('1 burger', 170, 530, 22, 49, 28), 'fast', 'burger'),
    ('mcd-chicken-mac', 'Chicken Mac', ('1 burger', 230, 604, 27, 57, 33), 'fast', 'burger'),
    ('mcd-mcarabia', 'McArabia', ('1 wrap', 220, 590, 26, 47, 33), 'fast', 'wrap'),
    ('mcd-filet-o-fish', 'Filet-O-Fish', ('1 burger', 142, 360, 15, 40, 16), 'fast', 'burger'),
    ('mcd-caramel-sundae', 'Caramel Sundae', ('1 sundae', 180, 378, 7, 67, 9), 'sweet', 'sundae'),
    ('mcd-hot-fudge-sundae', 'Hot Fudge Sundae', ('1 sundae', 175, 372, 7, 58, 12), 'sweet', 'sundae'),
    ('mcd-mcflurry-oreo', 'McFlurry Oreo', ('1 McFlurry', 210, 428, 8, 66, 15), 'sweet', 'McFlurry'),
    ('mcd-apple-pie', 'Apple Pie', ('1 pie', 80, 248, 2, 29, 14), 'sweet', 'pie'),
    ('mcd-vanilla-shake', 'Vanilla Milkshake', ('16 oz', 450, 570, 14, 89, 16), 'drink', 'shake'),
]:
    add(id, M, name, [serv], cat=cat, unit=unit, aka='mcdonalds, macdonalds, mcd')
add('mcd-mcnuggets', M, 'Chicken McNuggets', [('6 pieces', 96, 291, 17, 17, 17), ('9 pieces', 144, 436.5, 25.5, 25.5, 25.5), ('20 pieces', 320, 970, 56.7, 56.7, 56.7)],
    unit='portion', aka='mcdonalds, nuggets', note='Six pieces as published; 9 and 20 pieces scaled from it.')
add('mcd-fries', M, 'McFries', [('Regular', 135, 413, 5.8, 55, 18.8)], unit='portion', aka='mcdonalds, fries, chips',
    note='The guide lists one size, called regular.')

# ---------------------------------------------------------------- Hardee's Pakistan (estimated from Hardee's USA)
H = 'hardees-pk'
add('hd-famous-star', H, 'Famous Star with Cheese', [('1 burger', 280, 660, 32, 44, 45.5)], unit='burger', aka='hardees',
    note="Hardee's USA publishes 580 kcal without cheese and 660 with it.")
add('hd-super-star', H, 'Super Star with Cheese', [('1 burger', 360, 920, 53, 44, 65.5)], unit='burger', aka='hardees',
    note="Hardee's USA publishes 920 kcal with cheese.")
add('hd-mushroom-swiss', H, 'Mushroom & Swiss', [('Single', 250, 580, 31, 40, 38), ('Double', 303, 860, 52, 41, 60)], unit='burger', aka='hardees',
    note="From Hardee's USA's published Mushroom & Swiss, single and double.")
add('hd-tenders', H, 'Chicken Tenders', [('3 pieces', 110, 260, 22, 15, 12), ('5 pieces', 185, 440, 37, 25, 21)], unit='portion', aka='hardees, strips',
    note="Hardee's USA publishes 260 kcal for 3 pieces and 440 for 5.")
add('hd-curly-fries', H, 'Curly Fries', [('Small', 77, 240, 3, 30, 12), ('Medium', 109, 340, 4, 42, 17.5), ('Large', 131, 410, 5, 51, 21)], unit='portion',
    aka='hardees, crispy curls, fries', note="From Hardee's USA's published Crispy Curls.")

# ---------------------------------------------------------------- Johnny & Jugnu, OPTP, Savour (estimated)
J = 'jj'
add('jj-wehshi', J, 'Wehshi', [('1 burger', 260, 650, 32, 55, 33.5)], unit='burger', aka='johnny jugnu, crispy chicken burger')
add('jj-chicken-fillet', J, 'Chicken Fillet burger', [('1 burger', 230, 560, 30, 50, 26.5)], unit='burger', aka='johnny jugnu')
add('jj-tortilla-wrap', J, 'Tortilla Wrap', [('1 wrap', 300, 700, 38, 60, 34.5)], unit='wrap', aka='johnny jugnu, al mashhoor')
add('jj-smol-wrap', J, 'Smol Wrap', [('1 wrap', 180, 430, 22, 38, 21)], unit='wrap', aka='johnny jugnu, small wrap')
add('jj-nugg-wrap', J, 'Nugg Wrap', [('1 wrap', 190, 480, 20, 45, 24.5)], unit='wrap', aka='johnny jugnu, nugget wrap')
add('jj-crispy-wings', J, 'Crispy Wings', [('8 wings and a sauce', 280, 800, 42, 34, 55.5)], unit='portion', aka='johnny jugnu, wings')
add('jj-gochu-wings', J, 'Gochu Wings', [('8 wings', 300, 860, 42, 52, 53.5)], unit='portion', aka='johnny jugnu, wings, gochujang')
add('jj-fries', J, 'Crinkle Fries', [('1 portion', 110, 300, 3.5, 40, 14)], unit='portion', aka='johnny jugnu, fries, chips')
O = 'optp'
add('optp-masala-fries', O, 'Masala Fries', [('1 portion', 140, 380, 4.5, 48, 19)], unit='portion', aka='fries, chips, one potato two potato')
add('optp-plain-fries', O, 'Plain Fries', [('1 portion', 140, 372, 4.5, 47, 18.5)], unit='portion', aka='fries, chips, one potato two potato')
add('optp-loaded-fries', O, 'Loaded Bomber Fries', [('1 box', 380, 898, 28, 75, 54)], unit='box', aka='loaded fries, one potato two potato')
add('optp-crispy-chicken', O, 'Crispy Chicken Burger', [('1 burger', 190, 480, 22, 45, 23.5)], unit='burger', aka='one potato two potato')
add('optp-007', O, 'OPTP 007 burger', [('1 burger', 280, 745, 38, 48, 44.5)], unit='burger', aka='beef burger, one potato two potato')
add('optp-smash-double', O, 'Smash Beef Double', [('1 burger', 290, 820, 45, 42, 52.5)], unit='burger', aka='smash burger, one potato two potato')
add('optp-chicken-wrap', O, 'Chicken Wrap', [('1 wrap', 200, 448, 26, 42, 19.5)], unit='wrap', aka='one potato two potato')
S = 'savour'
add('sav-pulao-kabab', S, 'Pulao Kabab', [('Single', 470, 750, 39, 79, 31), ('Double', 620, 1000, 52, 101, 44)], unit='plate',
    aka='chicken pulao, pulao kebab, savour pulao',
    note="Chicken pulao with one shami kabab (two for double), raita and salad.")
add('sav-chicken-burger', S, 'Savour Chicken Burger', [('1 burger', 180, 448, 22, 44, 20.5)], unit='burger')
add('sav-cheese-burger', S, 'Savour Cheese Burger', [('1 burger', 200, 518, 26, 45, 26)], unit='burger')
add('sav-krispo-wings', S, 'Krispo Chicken Wings', [('6 wings', 200, 552, 33, 24, 36)], unit='portion', aka='wings')

# ---------------------------------------------------------------- Crumbl (calories published, macros estimated)
CR = 'crumbl'
add('crumbl-chocolate-chip', CR, 'Chocolate Chip Cookie', [('1 cookie', 130, 540, 7, 66, 27), ('Quarter cookie', 32, 135, 1.8, 16.5, 6.8)], cat='sweet', unit='cookie', aka='crumbl cookie')
add('crumbl-pink-sugar', CR, 'Classic Pink Sugar Cookie', [('1 cookie', 160, 700, 6, 95, 33), ('Quarter cookie', 40, 175, 1.5, 23.8, 8.3)], cat='sweet', unit='cookie', aka='crumbl cookie, sugar cookie')
add('crumbl-chocolate-chip-thin', CR, 'Chocolate Chip Cookie Thin', [('1 cookie', 35, 170, 2, 22, 8.5)], cat='sweet', unit='cookie', aka='crumbl cookie')

# ---------------------------------------------------------------- KFC UK (published)
U = 'kfc-uk'
add('kfcuk-zinger', U, 'Zinger Burger', [('1 burger', 170, 468, 23, 43, 22)], unit='burger', aka='zinger')
add('kfcuk-fillet', U, 'Fillet Burger', [('1 burger', 170, 463, 28.8, 43, 18.7)], unit='burger')
add('kfcuk-zinger-stacker', U, 'Zinger Stacker', [('1 burger', 300, 813, 45.1, 60.9, 42.3)], unit='burger', aka='zinger, stacker')
add('kfcuk-twister', U, 'Kentucky Mayo Twister', [('1 wrap', 220, 520, 28.4, 46.1, 24)], unit='wrap', aka='twister, wrap')
add('kfcuk-original', U, 'Original Recipe chicken', [('1 piece (average)', 100, 241, 22, 8.6, 13)], unit='piece', aka='fried chicken, bucket')
add('kfcuk-popcorn', U, 'Popcorn Chicken', [('Small', 50, 142, 8.3, 8.3, 8.3), ('Regular', 105, 307, 18, 18, 18), ('Large', 165, 478, 28, 28, 28)], unit='portion')
add('kfcuk-hot-wing', U, 'Hot Wing', [('1 wing', 30, 91, 4.9, 3.8, 6.2)], unit='wing', aka='wings')
add('kfcuk-tender', U, 'Tender', [('1 piece', 45, 125, 13.1, 5.8, 5.4)], unit='piece', aka='strips, mini fillet')
add('kfcuk-fries', U, 'Signature Fries', [('Regular', 105, 261, 3.1, 38, 9.8), ('Large', 150, 372, 4.4, 54, 14)], unit='portion', aka='fries, chips')
add('kfcuk-coleslaw', U, 'Coleslaw', [('Regular', 100, 150, 1.1, 6.1, 13), ('Large', 200, 299, 2.2, 12, 26)], unit='tub')
add('kfcuk-corn', U, 'Corn Cobette', [('1 cobette', 80, 57, 2.2, 8.1, 1.3)], unit='cobette', aka='corn')
add('kfcuk-rice-bowl', U, 'Zinger Ranch Rice Bowl', [('1 bowl', 330, 543, 23, 61.6, 21.3)], unit='bowl', aka='rice box')

# ---------------------------------------------------------------- write
def js(x):
    return json.dumps(x, ensure_ascii=False)


lines = [
    '/*',
    "  Restaurant menus. Generated by scripts/menus/build.py from each chain's own menu and, where the",
    "  chain publishes it, its own nutrition table: do not edit by hand. Values are for one serving as sold (a slice,",
    "  a burger, a box). Where a chain publishes nothing, the numbers are our estimate and the item says what they",
    '  are built from.',
    '*/',
    "import type { Food, FoodCat, Src } from './foods';",
    '',
    'export interface Brand { id: string; name: string; short: string; pk: boolean; src: Src; url: string; about: string; aka: string; icon: string }',
    '',
    'export const BRANDS: Brand[] = [',
]
for b in BRANDS:
    lines.append(f'  {{ id: {js(b[0])}, name: {js(b[1])}, short: {js(b[2])}, pk: {js(b[3])}, src: {js(b[4])}, url: {js(b[5])}, about: {js(b[6])}, aka: {js(BRAND_AKA[b[0]])}, icon: {js(BRAND_ICON[b[0]])} }},')
lines += [
    '];',
    'export const BRAND: Record<string, Brand> = Object.fromEntries(BRANDS.map((b) => [b.id, b]));',
    '',
    '/** [label, grams (approximate), kcal, protein, carbs, fat, pieces in the whole thing, group such as the crust] */',
    'type S = [string, number, number, number, number, number, (number | null)?, (string | null)?];',
    '/** [id, brand, name, group, src, unit, servings, other names, note, a plain food whose icon it borrows] */',
    'type R = [string, string, string, FoodCat, Src, string, S[], string, string, string];',
    '',
    'const R: R[] = [',
]
for f in foods:
    ss = [[*s[:6], *(s[6:] if (s[6] or s[7]) else [])] for s in f['servings']]
    ss = [s if not (len(s) == 8 and s[7] is None) else s[:7] for s in ss]
    lines.append(f"  [{js(f['id'])}, {js(f['brand'])}, {js(f['name'])}, {js(f['cat'])}, {js(f['src'])}, {js(f['unit'])}, {js(ss)}, {js(f['aka'])}, {js(f['note'])}, {js(f['look'])}],")
lines += [
    '];',
    '',
    'export const RESTAURANT_FOODS: Food[] = R.map(([id, brand, name, cat, src, unit, ss, aka, note, look]) => {',
    '  const b = BRAND[brand];',
    '  const servings = ss.map(([label, g, kcal, p, c, f, pieces, group]) => ({',
    '    label, g, m: { kcal, p, c, f }, pieces: pieces ?? undefined, group: group ?? undefined,',
    '  }));',
    '  const s0 = servings[0];',
    '  const k = 100 / s0.g;',
    '  return {',
    '    id, name, cat, servings, brand, src, unit, note: note || undefined, look: look || undefined, byPiece: true,',
    '    kcal: s0.m.kcal * k, p: s0.m.p * k, c: s0.m.c * k, f: s0.m.f * k,',
    "    aka: [b.name, b.aka, aka].filter(Boolean).join(', '),",
    '  };',
    '});',
    '',
]
open(OUT, 'w').write('\n'.join(lines))
by = {}
for f in foods:
    by[f['brand']] = by.get(f['brand'], 0) + 1
print('foods', len(foods), by)
print('servings', sum(len(f['servings']) for f in foods))
print("Domino's pizzas with scaled macros:", dom_fixed)
print('no look:', [f['name'] for f in foods if not f['look']])
import collections
gen_ids = set(re.findall(r"^  \['([a-z0-9-]+)'", open(os.path.join(ROOT, 'src', 'data', 'foods.ts')).read(), re.M))
bad = {f['look'] for f in foods if f['look'] and f['look'] not in gen_ids}
assert not bad, bad
assert not {f['id'] for f in foods} & gen_ids
print(collections.Counter(f['look'] for f in foods).most_common())
