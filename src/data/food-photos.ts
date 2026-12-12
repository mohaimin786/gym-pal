/*
  Food photos from Wikimedia Commons, cropped to a square and resized to 240 px. Made by
  foodimg/process.py in the build scratchpad: do not edit by hand, re-run the script instead.
  Foods that share a photo point to the same file. Foods missing here show an icon tile.
*/
export interface FoodPhoto {
  /** the 240 px WebP in public/img/food */
  src: string;
  /** the photographer, kept short */
  by: string;
  /** licence short name, such as CC BY-SA 4.0 */
  lic: string;
  /** the file page on Wikimedia Commons */
  url: string;
}

const photo = (key: string, by: string, lic: string, url: string): FoodPhoto => ({ src: `/img/food/${key}.webp`, by, lic, url });

const P: Record<string, FoodPhoto> = {
  'baked-salmon-fillet': photo('baked-salmon-fillet', 'HaJunkiyada', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Oven-baked_teriyaki_salmon_with_vegetables.jpg'),
  'baked-cod-fillet': photo('baked-cod-fillet', 'Tiia Monto', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Baked_cod_fillet.jpg'),
  'black-beans': photo('black-beans', 'Sanjay Acharya', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Black_Turtle_Bean.jpg'),
  'baked-beans': photo('baked-beans', 'JIP', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Baked_beans_on_a_plate.jpg'),
  'beef-stew': photo('beef-stew', '3steph14', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Beef_stew_2.jpg'),
  'butter': photo('butter', 'Julikalucky', 'CC0', 'https://commons.wikimedia.org/wiki/File:Butter_and_Knive.jpg'),
  'brown-rice-cooked': photo('brown-rice-cooked', 'jules / stonesoup', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Par_cooked_brown_rice_-_stonesoup_cropped.jpg'),
  'boiled-potatoes': photo('boiled-potatoes', 'benjgibbs', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Boiled,_floury_potatoes_(5299865427).jpg'),
  'baked-sweet-potato': photo('baked-sweet-potato', 'O\'Dea', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Baked_potato,_baked_sweet_potato,_and_steamed_kale.jpg'),
  'all-purpose-flour': photo('all-purpose-flour', 'Veganbaking.net', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:All-Purpose_Flour_(4107895947).jpg'),
  'aloo-paratha': photo('aloo-paratha', 'Gannu03', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Aloo_Paratha_(96238).jpg'),
  'banana': photo('banana', 'Wilfredo Rodríguez (Wilfredor)', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Cavendish_banana_from_Maracaibo.jpg'),
  'blueberries': photo('blueberries', 'Petar Milošević', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Dish_of_blueberries.jpg'),
  'avocado': photo('avocado', 'Ivar Leidus', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Avocado_Hass_-_single_and_halved.jpg'),
  'apricots': photo('apricots', 'Fir0002', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Apricots.jpg'),
  'broccoli': photo('broccoli', 'পাপৰি বৰা', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Broccoli_3.jpg'),
  'canned-chopped-tomatoes': photo('canned-chopped-tomatoes', 'Softeis', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Tomato_je.jpg'),
  'button-mushrooms': photo('button-mushrooms', 'Peachyeung316', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Button_mushroom_in_Yuen_Long.jpg'),
  'asparagus': photo('asparagus', 'Evan-Amos', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Asparagus-Bundle.jpg'),
  'bottle-gourd': photo('bottle-gourd', 'MohitSinghRazput', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Fresh_Bottle_Gourd_(Lauki)_from_Home_Garden.jpg'),
  'bitter-gourd': photo('bitter-gourd', 'Salil Kumar Mukherjee', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Bitter_gourd_(Momordica_charantia).jpg'),
  'almonds': photo('almonds', 'Ivar Leidus', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Almonds_-_in_shell,_shell_cracked_open,_shelled,_blanched.jpg'),
  'aloo-gosht': photo('aloo-gosht', 'Miansari66', 'CC0', 'https://commons.wikimedia.org/wiki/File:Aaloo_Gosht.JPG'),
  'aloo-sabzi': photo('aloo-sabzi', 'Ravi Dwivedi', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Aloo_sabzi_at_Mughalsarai_Junction.jpg'),
  'bhindi-masala': photo('bhindi-masala', 'Monali.mishra', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Bhindi_Masala.jpg'),
  'baingan-bharta': photo('baingan-bharta', 'Zeel Patel', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Baingan_Ka_Bharta.JPG'),
  'butter-chicken': photo('butter-chicken', 'stu_spivack', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Chicken_makhani.jpg'),
  'baba-ghanoush': photo('baba-ghanoush', 'Ji-Elle', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Baba_ganoush-Jordanie.jpg'),
  'california-roll': photo('california-roll', 'Ser Amantio di Nicolao', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:California_roll_from_Sarku_Japan_with_wasabi_and_ginger.jpg'),
  'bibimbap': photo('bibimbap', 'Sous Chef', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Dolsot-bibimbap.jpg'),
  'burrito': photo('burrito', 'Bernard DUPONT', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Burrito_al_pastor_-_Bacalar_QR.jpg'),
  'aloo-tikki': photo('aloo-tikki', 'Gitika Gayan', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Aloo_Tikki_-_Homemade_-_Assam_-_DSC_002.jpg'),
  'bun-kebab': photo('bun-kebab', 'LunaticFringe97', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Bun_Kabab.JPG'),
  'bombay-mix': photo('bombay-mix', 'J.P.Lon', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Bombaymix.jpg'),
  'broasted-chicken': photo('broasted-chicken', 'The Bangsawan', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Broasted_Chicken_Sugar_Bun.jpg'),
  'barfi': photo('barfi', 'Miansari66', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Barfi.JPG'),
  'baklava': photo('baklava', 'Kultigin', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Baklava_-_Turkish_special,_80-ply.JPEG'),
  'black-coffee-cup': photo('black-coffee-cup', 'Jon-Isac Lindberg', 'CC0', 'https://commons.wikimedia.org/wiki/File:White_cup_of_black_coffee.jpg'),
  'caffe-latte': photo('caffe-latte', 'Maksym Kozlenko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Caffe_Latte_cup.jpg'),
  'banana-milkshake': photo('banana-milkshake', 'MyLifeStory', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Banana_Milkshake_with_hundreds_and_thousands.jpg'),
  'badam-milk': photo('badam-milk', 'Soniya k77', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Badam_Milk_served_in_a_glass.jpg'),
  'apple-juice': photo('apple-juice', 'Flunse (Patrick Geltinger)', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Apple_juice_with_3apples.jpg'),
  'achar-pickle': photo('achar-pickle', 'Miansari66', 'CC0', 'https://commons.wikimedia.org/wiki/File:Mango_Pickle_Home_Made_Style.JPG'),
};

/** food id -> photo */
export const FOOD_PHOTOS: Record<string, FoodPhoto> = {
  'salmon-cooked': P['baked-salmon-fillet'],
  'cod-cooked': P['baked-cod-fillet'],
  'black-beans-cooked': P['black-beans'],
  'baked-beans': P['baked-beans'],
  'beef-cooked': P['beef-stew'],
  'butter': P['butter'],
  'rice-brown-cooked': P['brown-rice-cooked'],
  'potato-boiled': P['boiled-potatoes'],
  'sweet-potato-baked': P['baked-sweet-potato'],
  'maida': P['all-purpose-flour'],
  'aloo-paratha': P['aloo-paratha'],
  'banana': P['banana'],
  'blueberries': P['blueberries'],
  'avocado': P['avocado'],
  'apricot': P['apricots'],
  'broccoli': P['broccoli'],
  'tomatoes-canned': P['canned-chopped-tomatoes'],
  'mushrooms': P['button-mushrooms'],
  'asparagus': P['asparagus'],
  'bottle-gourd': P['bottle-gourd'],
  'bitter-gourd': P['bitter-gourd'],
  'almonds': P['almonds'],
  'aloo-gosht': P['aloo-gosht'],
  'aloo-sabzi': P['aloo-sabzi'],
  'bhindi-masala': P['bhindi-masala'],
  'baingan-bharta': P['baingan-bharta'],
  'butter-chicken': P['butter-chicken'],
  'baba-ganoush': P['baba-ghanoush'],
  'sushi-roll': P['california-roll'],
  'bibimbap': P['bibimbap'],
  'chicken-burrito': P['burrito'],
  'aloo-tikki': P['aloo-tikki'],
  'bun-kebab': P['bun-kebab'],
  'nimko': P['bombay-mix'],
  'broast': P['broasted-chicken'],
  'barfi': P['barfi'],
  'baklava': P['baklava'],
  'black-coffee': P['black-coffee-cup'],
  'latte': P['caffe-latte'],
  'banana-shake': P['banana-milkshake'],
  'badam-milk': P['badam-milk'],
  'apple-juice': P['apple-juice'],
  'achar': P['achar-pickle'],
};
