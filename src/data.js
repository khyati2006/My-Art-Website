// All site content lives here. Replace the sample entries with the artist's own work.
// Images: public/art/<img>.webp (large) and <img>-s.webp (small). Placeholder images are
// public-domain (CC0) works from the Art Institute of Chicago, credited on every artwork page.

export const ARTIST = {
  brand: 'K',
  tagline: 'Drawings and paintings',
  city: 'Mysuru, India',
  instagram: 'https://www.instagram.com/k.drawings/',
  instagramHandle: '@k.drawings',
  email: 'studio@k-drawings.in',
  whatsapp: '919845000000',
  whatsappShow: '+91 98450 00000',
}

export const MEDIA = {
  pencil: { name: 'Pencil', long: 'Pencil sketches', ramp: ['#e9e8e4', '#d3d2ce', '#bcbbb7', '#a2a19d', '#878682', '#6c6b68', '#53524f', '#3c3b39', '#2a2928'], rampLabel: ['4H', '2H', 'HB', 'B', '2B', '4B', '6B', '8B', '9B'], line: 'Graphite from 4H to 9B, built up in light layers until the paper glows through the shadows.' },
  charcoal: { name: 'Charcoal', long: 'Charcoal art', ramp: ['#dcd9d2', '#b4b0a8', '#8a867f', '#5f5c56', '#383633', '#171615'], rampLabel: ['Lifted', 'Willow', 'Blended', 'Vine', 'Compressed', 'Black'], line: 'Willow and compressed charcoal, smudged, lifted and fixed: the medium for smoke, weather and age.' },
  acrylic: { name: 'Acrylic', long: 'Acrylic paintings', ramp: ['#f4efe2', '#e7b93a', '#d06a2a', '#b4321f', '#6e2c3a', '#2f4ea0', '#1f5d58', '#2b2622'], rampLabel: ['White', 'Yellow', 'Orange', 'Red', 'Violet', 'Ultramarine', 'Phthalo', 'Umber'], line: 'Heavy-body acrylic on cotton canvas, glazed thin and finished thick with visible strokes.' },
}

const C = (title, artist, year, id) => ({ title, artist, year, url: `https://www.artic.edu/artworks/${id}` })

export const ART = [
  { slug: 'magnolias-on-blue-velvet', img: 'magnolias', t: 'Magnolias on Blue Velvet', m: 'acrylic', w: 76, h: 47, y: 2026, added: '2026-11-24', st: 'Available', p: 38000, month: true,
    d: 'Three magnolia blooms laid on a fold of blue velvet, lit from the left.',
    story: 'A neighbour cut these from the tree by her gate and left them on my step. Magnolias bruise within a day, so I painted the flowers first, in one long sitting, and the velvet over the following week. The blue is ultramarine knocked back with burnt umber so the white petals carry all the light.',
    mat: 'Heavy-body acrylic on stretched cotton canvas, satin varnish', started: 'Oct 2026', finished: 'Nov 2026',
    credit: C('Magnolias on Light Blue Velvet Cloth', 'Martin Johnson Heade', '1885–95', 100829) },
  { slug: 'two-heads', img: 'heads', t: 'Two Heads', m: 'charcoal', w: 32, h: 41, y: 2026, added: '2026-11-08', st: 'Available', p: 12500,
    d: 'A face drawn twice, frontal and in profile, on one sheet.',
    story: 'I wanted one sitting to hold two moments: the face that looks at you and the one that turns away. The second head is barely there, wiped back with a rag to leave a ghost.',
    mat: 'Charcoal and wetted charcoal with stumping on cream wove paper, fixed', started: 'Oct 2026', finished: 'Nov 2026',
    credit: C('Heads of Tahitian Women, Frontal and Profile Views', 'Paul Gauguin', '1891/93', 4939) },
  { slug: 'field-road-after-rain', img: 'river', t: 'Field Road after Rain', m: 'acrylic', w: 61, h: 49, y: 2026, added: '2026-10-19', st: 'Available', p: 24000,
    d: 'A wet farm road under a heavy grey sky, the fields still green after the monsoon.',
    story: 'Painted from sketches made on the road out of town during the last rains. The sky took eleven layers of grey; the road, one quick pass of a palette knife.',
    mat: 'Acrylic on cotton canvas, matte varnish', started: 'Aug 2026', finished: 'Oct 2026',
    credit: C('Landscape', 'Jean Charles Cazin', 'c. 1895', 874) },
  { slug: 'crossing-in-the-rain', img: 'street', t: 'Crossing in the Rain, Study', m: 'pencil', w: 46, h: 30, y: 2026, added: '2026-09-30', st: 'Available', p: 7200,
    d: 'A perspective study of a city junction, lamp post at the centre.',
    story: 'Before any painting of a street I draw its bones: vanishing points, the lamp post, the lean of the buildings. This study is the scaffolding, and I like it more than many finished pieces.',
    mat: 'Graphite with touches of erasing on laid paper', started: 'Sep 2026', finished: 'Sep 2026',
    credit: C('Study for Paris Street; Rainy Day', 'Gustave Caillebotte', '1877', 210484) },
  { slug: 'old-woman-in-profile', img: 'profile', t: 'Old Woman in Profile', m: 'charcoal', w: 56, h: 40, y: 2026, added: '2026-08-21', st: 'Available', p: 14000,
    d: 'A seated woman in profile, half her face in deep shadow.',
    story: 'She sat by the window for an hour without speaking. Charcoal let me push the background almost to black so the light on her cheek and hand could do the talking.',
    mat: 'Willow and compressed charcoal on cream wove paper, fixed', started: 'Jul 2026', finished: 'Aug 2026',
    credit: C('Woman in Profile, Turned Right', 'Paula Modersohn-Becker', '1898/99', 94578) },
  { slug: 'rider-standing', img: 'jockey', t: 'Rider, Standing', m: 'pencil', w: 22, h: 30, y: 2026, added: '2026-07-12', st: 'Available', p: 4800,
    d: 'A quick standing figure in riding clothes, drawn in under twenty minutes.',
    story: 'A gesture drawing from a morning at the racecourse. The face is left almost empty on purpose; the weight in the hips tells the story.',
    mat: 'Graphite with stumping on tan wove paper', started: 'Jul 2026', finished: 'Jul 2026',
    credit: C('Jockey', 'Hilaire Germain Edgar Degas', '1866–68', 7157) },
  { slug: 'lamps-and-bottles', img: 'lights', t: 'Lamps and Bottles', m: 'acrylic', w: 61, h: 41, y: 2025, added: '2025-12-14', st: 'Available', p: 21000,
    d: 'Old oil lamps, bottles and a candle on a dark shelf.',
    story: 'Everything on this shelf came from my grandfather’s storeroom. I painted it dark on purpose, the way the room felt when the power went out.',
    mat: 'Acrylic on canvas board, gloss varnish', started: 'Nov 2025', finished: 'Dec 2025',
    credit: C('Lights of Other Days', 'John Frederick Peto', '1906', 2156) },
  { slug: 'washerwoman', img: 'laundress', t: 'Washerwoman', m: 'charcoal', w: 33, h: 45, y: 2025, added: '2025-11-02', st: 'Available', p: 9800,
    d: 'A woman bending under a basket of washing, drawn in long loose lines.',
    story: 'Drawn at the ghat on a washing morning. I kept redrawing the back until the line carried the weight of the basket.',
    mat: 'Charcoal on cream wove paper', started: 'Oct 2025', finished: 'Nov 2025',
    credit: C('Laundress', 'Théophile-Alexandre Steinlen', 'n.d.', 9584) },
  { slug: 'evening-grove', img: 'heron', t: 'Evening Grove', m: 'acrylic', w: 76, h: 50, y: 2025, added: '2025-09-18', st: 'Sold', p: 32000,
    d: 'A line of trees dissolving into an amber evening haze.',
    story: 'The light lasts about twelve minutes. I painted the whole canvas in burnt sienna first and let the trees emerge out of it.',
    mat: 'Acrylic glazes on stretched canvas', started: 'Jul 2025', finished: 'Sep 2025', soldTo: 'A private collection, Bengaluru',
    credit: C('The Home of the Heron', 'George Inness', '1893', 64724) },
  { slug: 'edge-of-the-wood', img: 'pond', t: 'Edge of the Wood', m: 'charcoal', w: 48, h: 30, y: 2025, added: '2025-06-10', st: 'Sold', p: 11500,
    d: 'Trees around a still pond, the far bank glowing.',
    story: 'Charcoal on brown paper: the paper itself gives the middle tone, so I only had to find the darks and lift the lights.',
    mat: 'Charcoal on brown paper', started: 'May 2025', finished: 'Jun 2025', soldTo: 'A private collection, Mysuru',
    credit: C('Pond at the Edge of the Wood', 'Adolphe Appian', '1862', 69714) },
  { slug: 'self-portrait-in-a-hat', img: 'hat', t: 'Self-Portrait in a Hat', m: 'pencil', w: 28, h: 43, y: 2025, added: '2025-04-03', st: 'Not for sale', p: 0,
    d: 'A self-portrait from the mirror, the hat doing most of the work.',
    story: 'I draw myself every New Year’s Day. This one stays in the studio.',
    mat: 'Graphite on off-white wove paper', started: 'Jan 2025', finished: 'Jan 2025',
    credit: C('Self-Portrait with a Hat', 'Gustave Caillebotte', 'c. 1879', 140080) },
  { slug: 'the-engineer', img: 'mallet', t: 'The Engineer', m: 'pencil', w: 30, h: 38, y: 2025, added: '2025-02-22', st: 'Available', p: 6500,
    d: 'A full-length portrait in a fine, precise line.',
    story: 'A study I kept from a portrait made to order: the sitter wanted to look like the bridges he built, so the line had to be exact and unfussy.',
    mat: 'Graphite on cream wove paper', started: 'Feb 2025', finished: 'Feb 2025',
    credit: C('Charles François Mallet, Civil Engineer', 'Jean Auguste Dominique Ingres', '1809', 27147) },
  { slug: 'haystacks-at-low-tide', img: 'marsh', t: 'Haystacks at Low Tide', m: 'charcoal', w: 56, h: 30, y: 2024, added: '2024-12-01', st: 'Sold', p: 8500,
    d: 'Haystacks and a sail on a flat marsh under a vast sky.',
    story: 'Almost all sky. The black chalk sits only along the horizon, and the rest is the paper breathing.',
    mat: 'Black chalk on wove paper', started: 'Nov 2024', finished: 'Dec 2024', soldTo: 'A private collection, Chennai',
    credit: C('Sailboat and Haystacks on Newbury Marsh', 'Martin Johnson Heade', 'n.d.', 240488) },
  { slug: 'rooftops-at-first-light', img: 'peters', t: 'Rooftops at First Light', m: 'pencil', w: 42, h: 29, y: 2024, added: '2024-10-15', st: 'Sold', p: 6000,
    d: 'A view across rooftops to a distant dome, drawn from a terrace.',
    story: 'Four mornings on a friend’s terrace before the heat came up. The dome is drawn with the hardest pencil I own.',
    mat: 'Graphite on buff wove paper', started: 'Oct 2024', finished: 'Oct 2024', soldTo: 'A private collection, Pune',
    credit: C("View of Saint Peter's in Rome", 'Jean Auguste Dominique Ingres', 'n.d.', 12865) },
  { slug: 'boy-with-a-hat', img: 'boy', t: 'Boy with a Hat', m: 'acrylic', w: 41, h: 51, y: 2024, added: '2024-08-09', st: 'Not for sale', p: 0,
    d: 'A boy in a red waistcoat holding his hat against a dark ground.',
    story: 'My nephew, who agreed to sit still for exactly one hour in exchange for ice cream. It hangs in my mother’s house.',
    mat: 'Acrylic on canvas', started: 'Jul 2024', finished: 'Aug 2024',
    credit: C('The Beggar Boy (The Young Pilgrim)', 'Giovanni Battista Piazzetta', '1738–39', 6009) },
]

export const EXTRA_CREDITS = [
  ['Process: anatomy study', C('Sketches of Legs and Feet', 'John Singer Sargent', '1917/21', 7231)],
  ['Process: the workspace', C('An Artist at His Easel', 'John Singer Sargent', '1914', 15728)],
  ['About: the artist', C('The Artist in His Studio', 'James McNeill Whistler', '1865–66', 65709)],
]

export const REVIEWS = [
  { slug: 'the-engineer', name: 'Priya S.', place: 'Bengaluru', kind: 'Pencil portrait, A3', text: 'The portrait of my father was ready two days early. He stood in front of it for a long time without saying anything, which from him is the highest praise.' },
  { slug: 'old-woman-in-profile', name: 'Arjun K.', place: 'Mysuru', kind: 'Charcoal portrait, A2', text: 'Seeing the outline first and approving it made me trust the process. The finished charcoal has a softness I did not expect from a photograph.' },
  { slug: 'magnolias-on-blue-velvet', name: 'Meera and Rohan', place: 'Chennai', kind: 'Acrylic painting, 24 × 30 in', text: 'We asked for the flowers from our wedding. It arrived crated and perfectly packed, and it is the first thing guests ask about.' },
]

export const POSTS = [
  { slug: 'painting-white', date: '18 November 2026', art: 'magnolias-on-blue-velvet', t: 'Painting white without using white', x: 'A magnolia petal is almost never white. It is cream, grey-violet, green at the base, and only white in one small place.',
    body: ['When I started the magnolias I put titanium white on the palette and then barely used it. The petals are built from pale yellow ochre, a violet grey made from ultramarine and burnt sienna, and a cool green near the stem.', 'Pure white went on last, in four or five strokes, where the light hits hardest. Save the brightest note for the end and it sings; spread it everywhere and the painting goes flat.'] },
  { slug: 'why-charcoal', date: '2 August 2026', art: 'old-woman-in-profile', t: 'Why I keep returning to charcoal', x: 'Pencil lets me be careful. Charcoal makes me brave.',
    body: ['One wrong mark in charcoal can be lifted, smudged or turned into shadow, but only if I keep moving. It rewards decisions, not hesitation.', 'For portraits of older faces nothing else comes close. The medium itself has a texture like skin that has seen weather.'] },
  { slug: 'drawing-scaffolding', date: '28 September 2026', art: 'crossing-in-the-rain', t: 'The drawing under the drawing', x: 'Every finished piece has a plain study underneath it. Here is why I keep them.',
    body: ['Perspective lines, a grid, notes in the margin: the study is where the real thinking happens. By the time I start the final work most of the hard decisions are already made.', 'I now sell some of these studies, because collectors kept asking for them. They show the mind of the picture.'] },
]

export const FAQ = [
  ['How long does a custom piece take?', 'Pencil portraits take 7–10 days, charcoal 10–14 days and acrylic paintings 3–4 weeks from the day you approve the outline. Festival seasons can add a week, and I will tell you the date before you pay anything.'],
  ['What kind of photograph should I send?', 'A sharp, well-lit photo in daylight where the face fills a good part of the frame. Several photos help, and so does one that shows the person’s usual expression.'],
  ['How do payments work?', 'A 50% advance by UPI or bank transfer confirms your slot. The balance is due after you approve a photograph of the finished artwork, before it ships.'],
  ['Do you deliver outside Mysuru?', 'Yes, across India by tracked courier: works on paper ship flat between boards, canvases in a wooden crate. International shipping is quoted separately.'],
  ['Can I ask for changes?', 'You approve the outline before any shading or painting starts. Changes at that stage are free; small adjustments after that are possible for drawings.'],
  ['Are artworks framed?', 'Original works ship unframed unless the listing says otherwise. Framing in plain oak with museum glass can be added: ₹1,800 up to A3, ₹3,500 up to A2.'],
  ['Can I buy a sold artwork?', 'Sold originals are gone, but a similar piece can be made for you, and some studies are available as signed giclée prints on request.'],
]
