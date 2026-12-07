// All site content lives here.
// Images: public/art/<img>.webp (large) and <img>-s.webp (small), made from the photos in
// ../originals by the list in scripts/images.txt. The first entry in `views` is the main photo;
// add more views (another angle, framed, a detail) and they appear as thumbnails on the artwork page.
//
// Dates come from the signature on each work (month/year), or from dated progress photos. Works without a readable date have
// `date: ''` and sort after the dated ones. Sizes (w, h in cm) and prices are not known yet:
// leave them null and the site shows "Size to be added" / "Price on request".

export const ARTIST = {
  brand: 'K',
  name: 'Khyati',
  tagline: 'Drawings and paintings',
  city: 'Mysuru, India',
  instagram: 'https://www.instagram.com/k.drawings/',
  instagramHandle: '@k.drawings',
  email: 'studio@k-drawings.in',
  whatsapp: '919845000000',
  whatsappShow: '+91 98450 00000',
  // Visitor counts: the code from goatcounter.com (for k-drawings.goatcounter.com write 'k-drawings').
  // Leave empty to turn counting off.
  goatcounter: '',
}

export const MEDIA = {
  pencil: { name: 'Pencil', long: 'Pencil sketches', support: 'paper', ramp: ['#ecebe6', '#d3d2ce', '#bcbbb7', '#a2a19d', '#878682', '#6c6b68', '#53524f', '#3c3b39', '#2a2928'], rampLabel: ['4H', '2H', 'HB', 'B', '2B', '4B', '6B', '8B', '9B'], line: 'Graphite built up in fine layers: jewellery, curls and folds of cloth drawn almost stroke by stroke.' },
  charcoal: { name: 'Charcoal', long: 'Charcoal art', support: 'paper', ramp: ['#f1efe9', '#b4b0a8', '#8a867f', '#5f5c56', '#383633', '#100f0e'], rampLabel: ['White', 'Lifted', 'Blended', 'Vine', 'Compressed', 'Black'], line: 'Deep blacks and lifted whites. Temples, deities and saints carved out of shadow, often on black paper.' },
  acrylic: { name: 'Acrylic', long: 'Acrylic paintings', support: 'canvas', ramp: ['#f4efe2', '#f0c419', '#e8742a', '#d2213d', '#c2307a', '#3a3fb8', '#1d8fbf', '#2f9e4f'], rampLabel: ['White', 'Yellow', 'Orange', 'Red', 'Magenta', 'Ultramarine', 'Cerulean', 'Leaf'], line: 'Saturated colour on canvas: forests, rivers, flowers and animals with every whisker and petal painted in.' },
  ink: { name: 'Ink', long: 'Mandala and ink', support: 'paper', ramp: ['#f5f3ee', '#f4c20d', '#ef7d1a', '#e0245e', '#a12a9e', '#2d55c8', '#18a0c9', '#1f9a4c'], rampLabel: ['Paper', 'Yellow', 'Orange', 'Rose', 'Violet', 'Blue', 'Sky', 'Green'], line: 'Fine-liner patterns, ring inside ring, then filled with colour one cell at a time.' },
}

const v = (img, label) => ({ img, label })

// Sections inside acrylic paintings. Each acrylic work has `cat` set to one of these keys.
export const ACRYLIC_CATS = {
  animals: 'Animals',
  scenery: 'Scenery',
  'still-life': 'Still life and flowers',
  people: 'People',
}

// Framing. `framed: true` on an artwork means it is already framed and ships ready to hang.
// For unframed works, buyers can ask for a frame before shipping. Set `price` to a number
// (rupees, added to the artwork price) or leave it null to quote it with each order.
export const FRAMING = {
  price: null,
  colours: ['Black', 'White', 'Natural wood', 'Walnut brown', 'Gold'],
}

// `k` holds extra search words for each artwork (what people might type: god, animal, flowers…).
export const ART = [
  /* ---- charcoal ---- */
  { slug: 'shiva-in-stillness', t: 'Shiva in Stillness', m: 'charcoal', date: '2026-02', st: 'Available', month: true, k: 'god deity hindu mahadev shiv trishul temple black spiritual',
    views: [v('shiva', 'The artwork'), v('shiva-2', 'Another angle')],
    d: 'Shiva with eyes lowered, trident at his side, crescent moon in his hair and carved temple figures rising out of the dark around him.',
    mat: 'Charcoal and white highlights on paper' },
  { slug: 'shirdi-sai-baba', t: 'Shirdi Sai Baba', m: 'charcoal', date: '2024-08', st: 'Available', k: 'saint guru sai portrait spiritual',
    views: [v('sai-baba', 'The artwork')],
    d: 'Sai Baba seated on a rock, one knee raised, the stone around him smudged into soft, moving shadow.',
    mat: 'Charcoal on paper' },
  { slug: 'varaha-and-bhudevi', t: 'Varaha and Bhudevi', m: 'charcoal', date: '2024-08', st: 'Available', framed: true, k: 'god deity vishnu avatar temple goddess framed spiritual',
    views: [v('narasimha', 'Framed')],
    d: 'Varaha raising Bhudevi inside a carved stone arch, devotees at his feet, garlands falling to the floor and lamps burning at the threshold.',
    mat: 'Charcoal and white highlights on paper, framed' },
  { slug: 'gopuram-and-birds', t: 'Gopuram and Birds', m: 'charcoal', date: '2024-07', st: 'Available', framed: true, k: 'temple tower gopura architecture birds south indian',
    views: [v('gopuram', 'The artwork'), v('gopuram-2', 'Framed, behind glass')],
    d: 'A temple tower drawn tier by tier, hundreds of tiny figures on its face, with a flock of birds wheeling across a rubbed-grey sky.',
    mat: 'Charcoal on paper' },
  { slug: 'ram-lalla', t: 'Ram Lalla', m: 'charcoal', date: '2025-10', st: 'Available', k: 'god deity rama ram ayodhya idol temple spiritual',
    views: [v('ram-lalla', 'The artwork'), v('ram-lalla-2', 'Another angle')],
    d: 'The standing child Rama in black stone, bow and arrow in hand, inside an arch of carved avatars.',
    mat: 'Charcoal on grid-ruled paper' },
  { slug: 'buddha-in-bloom', t: 'Buddha in Bloom', m: 'charcoal', date: '', st: 'Available', k: 'buddha meditation peace flowers spiritual black',
    views: [v('buddha', 'The artwork')],
    d: 'The Buddha’s face with eyes closed, surrounded by flowers and curling leaves drawn in white on black.',
    mat: 'White charcoal on black paper' },
  { slug: 'the-poet-and-the-little-krishnas', t: 'The Poet and the Little Krishnas', m: 'charcoal', date: '2025-02', st: 'Available', k: 'krishna god deity poet children guruvayur spiritual black',
    views: [v('poet-and-krishnas', 'The artwork')],
    d: 'An old poet writing by lamplight while child Krishnas play all around him: on a swing, with a flute, peering over his shoulder.',
    mat: 'Charcoal and white on black paper' },
  /* ---- pencil ---- */
  { slug: 'sri-venkateswara', t: 'Sri Venkateswara with Lakshmi', m: 'pencil', date: '2022-05', st: 'Available', k: 'god deity balaji tirupati vishnu lakshmi goddess temple spiritual',
    views: [v('venkateswara', 'The artwork')],
    d: 'Venkateswara under a temple arch heavy with garlands, Lakshmi seated on a lotus below, brass lamps and a conch at the edges.',
    mat: 'Pencil on paper' },
  { slug: 'meher-baba', t: 'Meher Baba', m: 'pencil', date: '2022-05', st: 'Available', k: 'saint guru portrait man spiritual',
    views: [v('meher-baba', 'The artwork')],
    d: 'A seated portrait in an ornate chair, garland over the dark coat, every fold of the dhoti and crease of the sandals drawn in.',
    mat: 'Graphite and charcoal pencil on paper' },
  { slug: 'vishwaroopa', t: 'Vishwaroopa', m: 'pencil', date: '2021-10', st: 'Available', k: 'god deity goddess cosmic form durga devi many arms spiritual',
    views: [v('vishwaroopa', 'The artwork')],
    d: 'The cosmic form: crowned heads in a row, many arms holding weapons and offerings, a small devotee at her feet among drifting planets.',
    mat: 'Graphite on paper' },
  { slug: 'bal-krishna', t: 'Bal Krishna and the Butter Pot', m: 'pencil', date: '', st: 'Available', k: 'krishna god deity baby child butter flute cute spiritual',
    views: [v('bal-krishna', 'The artwork')],
    d: 'Baby Krishna hugging a pot of butter, flute in hand, peacock feather in his curls and a cheeky grin.',
    mat: 'Graphite on paper' },
  { slug: 'ganesha-in-a-turban', t: 'Ganesha in a Turban', m: 'pencil', date: '', st: 'Available', k: 'ganesha ganpati ganapati god deity elephant spiritual',
    views: [v('ganesha', 'The artwork')],
    d: 'Ganesha in a pleated festival turban, Om and tilak on his forehead, set against a solid black ground.',
    mat: 'Graphite on paper' },
  /* ---- acrylic ---- */
  { slug: 'grey-wolf', t: 'Grey Wolf', m: 'acrylic', date: '2024-08', st: 'Available', cat: 'animals', k: 'animal wildlife dog portrait',
    views: [v('wolf', 'The artwork'), v('wolf-2', 'Another angle')],
    d: 'A wolf looking straight out with amber eyes, fur painted hair by hair against a teal fog.',
    mat: 'Acrylic on canvas sheet' },
  { slug: 'guinea-pig', t: 'Guinea Pig in the Garden', m: 'acrylic', date: '2023-02', st: 'Available', cat: 'animals', k: 'animal pet garden cute',
    views: [v('guinea-pig', 'The artwork'), v('guinea-pig-2', 'Another angle')],
    d: 'A ginger-and-white guinea pig trundling down a garden path between glossy leaves.',
    mat: 'Acrylic on canvas sheet' },
  { slug: 'rooster-and-hen', t: 'Rooster and Hen by the Old Wall', m: 'acrylic', date: '', st: 'Available', cat: 'animals', k: 'animal birds chicken hen cock farm',
    views: [v('rooster-and-hen', 'The artwork'), v('rooster-and-hen-2', 'Another angle')],
    d: 'A rooster and a hen pecking in a patch of sun beside a crumbling stone wall, weeds pushing up through violet shadow.',
    mat: 'Acrylic on canvas sheet' },
  { slug: 'rabbit', t: 'Rabbit at Dusk', m: 'acrylic', date: '', st: 'Available', cat: 'animals', k: 'animal pet bunny cute',
    views: [v('rabbit', 'The artwork'), v('rabbit-2', 'Close-up')],
    d: 'A round, fluffy rabbit with glowing orange ears, sitting in the last light against a lime-green sky.',
    mat: 'Acrylic on canvas' },
  { slug: 'panda', t: 'Panda with Bamboo', m: 'acrylic', date: '', st: 'Available', cat: 'animals', k: 'animal wildlife bear bamboo cute',
    views: [v('panda', 'The artwork')],
    d: 'A panda chewing bamboo leaves, its fur flicked in with a dry brush over a red-and-green ground.',
    mat: 'Acrylic on canvas' },
  { slug: 'elephant-at-the-river', t: 'Elephant at the River', m: 'acrylic', date: '', st: 'Available', cat: 'animals', k: 'animal wildlife jungle forest water',
    views: [v('elephant', 'The artwork')],
    d: 'A tusker wading through a forest river, palms and banana leaves crowding the bank.',
    mat: 'Acrylic on canvas' },
  { slug: 'white-horse', t: 'White Horse on the Forest Path', m: 'acrylic', date: '', st: 'Available', cat: 'animals', k: 'animal forest path',
    views: [v('white-horse', 'The artwork')],
    d: 'A white horse cantering down a red-earth path, a puddle catching the trees in sunlit green and gold.',
    mat: 'Acrylic on canvas' },
  { slug: 'reef-and-turtle', t: 'Reef and Turtle', m: 'acrylic', date: '', st: 'Available', cat: 'animals', k: 'animal sea ocean underwater fish coral water',
    views: [v('reef', 'The artwork')],
    d: 'A sea turtle gliding over a coral mound full of small bright fish, bubbles rising through blue water.',
    mat: 'Acrylic on canvas' },
  { slug: 'hibiscus-and-monarch', t: 'Hibiscus and Monarch', m: 'acrylic', date: '', st: 'Available', cat: 'still-life', k: 'flower flowers butterfly nature',
    views: [v('hibiscus', 'The artwork')],
    d: 'A pink hibiscus in full bloom with a monarch butterfly resting on its petal, a soft green forest behind.',
    mat: 'Acrylic on canvas sheet' },
  { slug: 'pink-gerbera', t: 'Pink Gerbera', m: 'acrylic', date: '', st: 'Available', cat: 'still-life', k: 'flower flowers daisy',
    views: [v('gerbera', 'The artwork')],
    d: 'One pink gerbera glowing against deep indigo, its centre dotted with yellow pollen.',
    mat: 'Acrylic on canvas' },
  { slug: 'daisies-in-a-blue-jar', t: 'Daisies in a Blue Jar', m: 'acrylic', date: '', st: 'Available', cat: 'still-life', k: 'flower flowers vase still life',
    views: [v('daisies', 'The artwork')],
    d: 'White daisies and buds in a cobalt glass jar, stems crossing under the water, on a pale cloth.',
    mat: 'Acrylic on canvas' },
  { slug: 'bouquet-in-a-glass', t: 'Bouquet in a Glass', m: 'acrylic', date: '', st: 'Available', cat: 'still-life', k: 'flower flowers vase still life',
    views: [v('bouquet', 'On the work table')],
    d: 'Red, yellow and white daisies bursting out of a glass, laid in with thick, quick strokes on a blue-and-gold ground.',
    mat: 'Acrylic on canvas' },
  { slug: 'teapot-with-a-lotus', t: 'Teapot with a Lotus', m: 'acrylic', date: '', st: 'Available', cat: 'still-life', k: 'tea pot kettle cup still life',
    views: [v('teapot', 'The artwork')],
    d: 'A clay teapot carved with a lotus and a small cup, caught in one beam of warm light on a dark table.',
    mat: 'Acrylic on canvas' },
  { slug: 'old-car', t: 'The Old Car', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'car vintage vehicle garden nature',
    views: [v('old-car', 'The artwork')],
    d: 'A rusting blue car slowly turning into a garden, moss on the bonnet and creepers in the windows. The number plate reads KHYATI.',
    mat: 'Acrylic on canvas' },
  { slug: 'hill-train', t: 'Hill Train', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'train railway hills mountains landscape',
    views: [v('hill-train', 'The artwork')],
    d: 'A steam train curving out of the forest along a hillside, smoke drifting into a violet and gold sky.',
    mat: 'Acrylic on canvas' },
  { slug: 'stilt-houses-at-dusk', t: 'Stilt Houses at Dusk', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'houses sea water sunset landscape',
    views: [v('stilt-houses', 'The artwork')],
    d: 'Wooden houses on stilts above a shallow sea, washing on the line, purple clouds and a peach horizon.',
    mat: 'Acrylic on canvas' },
  { slug: 'sunflower-field', t: 'Sunflower Field', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'flower flowers field tree landscape nature',
    views: [v('sunflowers', 'The artwork')],
    d: 'A path running between sunflowers towards a lone tree and blue hills under rolling clouds.',
    mat: 'Acrylic on canvas' },
  { slug: 'mountain-stream', t: 'Mountain Stream', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'river water mountains landscape nature',
    views: [v('mountain-stream', 'The artwork')],
    d: 'A clear stream tumbling over mossy boulders towards a blue peak, a bent tree leaning over the bank.',
    mat: 'Acrylic on canvas' },
  { slug: 'lakeside-terrace', t: 'Lakeside Terrace', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'lake houses flowers landscape',
    views: [v('lakeside-terrace', 'The artwork')],
    d: 'A curved balustrade over a blue lake, steps leading up through banks of flowers to red-roofed houses.',
    mat: 'Acrylic on canvas' },
  { slug: 'wildflower-walk', t: 'Wildflower Walk', m: 'acrylic', date: '', st: 'Available', cat: 'scenery', k: 'woman girl lady flowers lake mountains landscape sunset',
    views: [v('wildflower-walk', 'The artwork')],
    d: 'A woman in a blue dress and straw hat gathering flowers by a mountain lake at sunset.',
    mat: 'Acrylic on canvas' },
  { slug: 'harvest-smile', t: 'Harvest Smile', m: 'acrylic', date: '', st: 'Available', cat: 'people', k: 'girl woman child farm field portrait people',
    views: [v('harvest-girl', 'The artwork')],
    d: 'A girl in a blue headscarf laughing as she carries an armful of cut grass across a field.',
    mat: 'Acrylic on canvas' },
  { slug: 'boy-in-a-pink-shirt', t: 'Boy in a Pink Shirt', m: 'acrylic', date: '', st: 'Available', cat: 'people', k: 'boy child portrait people',
    views: [v('boy-in-pink', 'The artwork')],
    d: 'A boy glancing back over his shoulder with a half smile, painted loosely against green and blue.',
    mat: 'Acrylic on canvas' },
  /* ---- ink ---- */
  { slug: 'world-in-mandalas', t: 'World in Mandalas', m: 'ink', date: '', st: 'Available', k: 'mandala map world pattern zentangle colourful',
    views: [v('mandala-world', 'Finished'), v('mandala-world-2', 'Halfway: colour going in')],
    d: 'A white world map cut out of dozens of overlapping mandalas, every ring filled with pattern and colour.',
    mat: 'Fine-liner and colour markers on paper' },
]

// Reviews and testimonials. `sample: true` marks placeholders (shown only on the Reviews page,
// labelled). For a real one: remove `sample`, write the buyer's words, and optionally add
// `photo: 'name'` for a picture of the buyer with the artwork, saved as public/reviews/name.webp.
// `slug` links the review to an artwork in the collection (optional).
// kind: 'Commissioned portrait', 'Commissioned piece' or 'Bought from the collection'.
export const REVIEWS = [
  { sample: true, name: 'Buyer’s name', place: 'City', kind: 'Commissioned portrait', slug: 'meher-baba', text: 'Placeholder. A short, specific sentence from someone who commissioned a portrait: how it felt to see it, what they noticed first.' },
  { sample: true, name: 'Buyer’s name', place: 'City', kind: 'Bought from the collection', slug: 'grey-wolf', text: 'Placeholder. A message from someone who bought a piece from the collection. WhatsApp or Instagram messages can be typed in here, with permission.' },
  { sample: true, name: 'Buyer’s name', place: 'City', kind: 'Commissioned piece', slug: 'bal-krishna', text: 'Placeholder. Add a photo of the buyer with their artwork and it will show beside the review.' },
]

export const POSTS = [
  { slug: 'drawing-light-on-black', date: 'Draft', art: 'buddha-in-bloom', t: 'Drawing light on black paper', x: 'On black paper you do not draw the shadows. You draw the light, and leave the dark alone.',
    body: ['With white charcoal on black, every mark is a highlight: the ridge of a nose, the edge of a petal, the curve of a closed eyelid. The paper does the rest.', 'It turns the usual habit upside down, and it is why the Buddha, the Varaha and the poet with the little Krishnas glow the way they do.'] },
  { slug: 'halfway', date: 'Draft', art: 'world-in-mandalas', t: 'Halfway through the mandala map', x: 'Every ring is drawn in black first. Colour only goes in once the whole sheet is patterned.',
    body: ['The photo of this map halfway through shows the method: the left side coloured, the right still in fine black line.', 'Filling the cells is slow, but the black line drawing underneath decides everything. The colour just makes it sing.'] },
  { slug: 'fur', date: 'Draft', art: 'grey-wolf', t: 'Painting fur one hair at a time', x: 'The wolf, the rabbit, the guinea pig and the panda all start as flat shapes.',
    body: ['First a dark base for the shadow side and a mid tone for the rest. Then the hairs go on with a fine brush, dark to light, following the way the fur grows.', 'The brightest hairs come last, only where the light hits: the rim of an ear, the whiskers, the ruff under the chin.'] },
]

export const FAQ = [
  ['Can I buy one of these artworks?', 'Yes. Open the artwork and tap “Enquire to buy”. I will reply with the size, price and delivery cost for your city.'],
  ['Do you make artwork to order?', 'Yes: portraits in pencil or charcoal, deity drawings, pet portraits and acrylic paintings of places that matter to you. Use the Personalisations page and attach a reference photo.'],
  ['How long does a custom piece take?', 'Usually one to four weeks depending on size and detail. I will confirm the date before you pay anything.'],
  ['What kind of photograph should I send?', 'A sharp, well-lit photo in daylight. Several photos help, and so does one that shows the person’s or pet’s usual expression.'],
  ['How do payments work?', 'An advance by UPI or bank transfer confirms your slot. The balance is due after you approve a photo of the finished artwork, before it ships.'],
  ['Do you deliver outside Mysuru?', 'Yes, across India by tracked courier. Works on paper ship flat between boards; canvases are packed rigid.'],
  ['Are artworks framed?', 'Works marked “Framed” ship ready to hang. Any other piece can be framed before it ships, in the frame colour you choose, for an extra charge.'],
]
