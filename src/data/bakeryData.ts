import { BrandConfig, CategoryInfo, Product } from '../types/bakery';

/**
 * =========================================================================
 * UNUSUAL — Unusual Desserts | Central Configuration & Content File
 * =========================================================================
 * 
 * You can customize ALL text, phone numbers, products, categories,
 * images, and links right here in this single file!
 * 
 * - To change the WhatsApp phone number: edit `whatsappNumber` & `displayPhone`
 * - To change photos: update the `image` URLs
 * - To add/edit products: update the `products` array
 * - To toggle custom celebration cakes: toggle `features.customCakesEnabled`
 */

export const brandConfig: BrandConfig = {
  name: 'UNUSUAL',
  descriptor: 'Unusual Desserts',
  headline: 'A Little Something Unusual.',
  tagline: "Thoughtfully made desserts for life's sweetest moments.",
  locationCity: 'Chennai',
  locationState: 'Tamil Nadu',
  locationCountry: 'India',
  locationPickupNote: 'Customer pickup only in Chennai. Delivery and courier services are not available. The exact pickup location will be shared privately through WhatsApp after your order is confirmed and pickup arrangements are made.',
  
  // WhatsApp phone number in international format without the "+" sign
  // EDIT HERE: Replace with your actual WhatsApp business number
  whatsappNumber: '919363198323',
  displayPhone: '+91 93631 98323',
  
  instagramHandle: '@unusual_deserts',
  instagramUrl: 'https://www.instagram.com/unusual_deserts/',
  emailPlaceholder: 'hello@unusualdesserts.com', // Optional contact note

  defaultWhatsappMessage: "Hi UNUSUAL! I'd like to enquire about your desserts. Could you please share the available menu and pickup dates?",
  customCakeWhatsappMessage: "Hi UNUSUAL! I'd like to enquire about a custom celebration cake for an upcoming occasion. Could you please guide me with options and availability?",

  pickupOnlyNotice: 'Customer pickup only in Chennai. Orders are freshly prepared to order and require advance notice.',
  disclaimerNotice: 'Artisanal concept styling shown. All our bakes are handcrafted fresh to order in our home bakery in Chennai.',

  features: {
    customCakesEnabled: true, // Set to false if you want to temporarily hide custom cakes
    announcementBannerEnabled: true,
  }
};

export const categoriesData: CategoryInfo[] = [
  {
    id: 'cakes',
    name: 'Cakes',
    tagline: 'Artisanal Celebration & Tea Cakes',
    description: 'Subtle layers, balanced sweetness, and delicate floral or chocolate finishes crafted to order.',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Handcrafted layered chocolate cake with delicate artisan finish',
    itemCountHint: 'Layer Cakes & Tea Cakes'
  },
  {
    id: 'cookies',
    name: 'Cookies',
    tagline: 'Chunky, Chewy & Crisp-Edged',
    description: 'Browned butter richness, pools of molten chocolate, and sea salt flakes baked to golden perfection.',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Freshly baked chocolate chunk cookies with sea salt flakes',
    itemCountHint: 'Small-Batch Bakes'
  },
  {
    id: 'brownies',
    name: 'Brownies',
    tagline: 'Dense, Fudgy & Ultra-Rich',
    description: 'Deep cocoa intensity with paper-thin crinkly tops, decadent fudge centers, and gourmet swirls.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Stack of dense fudgy chocolate brownies with crinkly top',
    itemCountHint: 'Fudge Slabs'
  },
  {
    id: 'cupcakes',
    name: 'Cupcakes',
    tagline: 'Pillowy Sponges & Velvety Tops',
    description: 'Tender crumb paired with silken whipped buttercreams, botanical hints, and handcrafted details.',
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Delicate gourmet cupcakes topped with whipped swirls',
    itemCountHint: 'Assorted Boxes'
  },
  {
    id: 'breads',
    name: 'Breads',
    tagline: 'Rustic, Fragrant & Oven-Warm',
    description: 'Slow-proved artisanal brioches, herb-infused focaccia, and tender morning loaves baked fresh.',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Artisanal golden loaf of freshly baked crusty bread',
    itemCountHint: 'Handmade Loaves'
  }
];

export const productsData: Product[] = [
  // Cakes
  {
    id: 'valrhona-espresso-layer-cake',
    name: 'Dark Cocoa & Espresso Velvet Cake',
    category: 'cakes',
    categoryLabel: 'Cake',
    shortDescription: 'Deep dark cocoa layers paired with a silky espresso-infused ganache and delicate chocolate curls.',
    detailedDescription: 'A sophisticated showstopper featuring tender cocoa sponge brushed with espresso liqueur essence, stacked with whipped dark chocolate ganache, and crowned with rustic chocolate shards. Handcrafted for intimate milestones and celebrations.',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Dark cocoa cake decorated with rich chocolate curls',
    isFeatured: true,
    leadTimeHours: 48,
    badge: 'Signature Bake',
    tags: ['Celebration', 'Rich Cocoa', 'Espresso']
  },
  {
    id: 'burnt-vanilla-berry-gateau',
    name: 'Burnt Vanilla & Summer Berry Gateau',
    category: 'cakes',
    categoryLabel: 'Cake',
    shortDescription: 'Airy vanilla bean sponge filled with house-made berry compote and whipped mascarpone cream.',
    detailedDescription: 'Subtle and floral, this naked-style gateau highlights real Madagascar vanilla bean seeds, slow-simmered berry reduction, and a cloud-like whipped cream finish topped with seasonal fruits and herbs.',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Elegant layer cake garnished with fresh berries and cream',
    isFeatured: true,
    leadTimeHours: 48,
    badge: 'Customer Favorite',
    tags: ['Light & Floral', 'Vanilla Bean', 'Fresh Berries']
  },
  {
    id: 'caramelized-honey-loaf',
    name: 'Spiced Honey & Orange Blossom Tea Cake',
    category: 'cakes',
    categoryLabel: 'Cake',
    shortDescription: 'Moist golden tea cake infused with wild honey, citrus zest, and a subtle cardamom-ginger glaze.',
    detailedDescription: 'The perfect companion for Chennai evening coffee or high tea. Baked in small individual loaves with a delicate crumb that deepens in flavor over 24 hours.',
    image: 'https://images.unsplash.com/photo-1519869325930-281384150729?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Golden glazed honey citrus tea cake sliced on marble',
    isFeatured: false,
    leadTimeHours: 24,
    tags: ['Tea Cake', 'Citrus', 'Afternoon Coffee']
  },

  // Cookies
  {
    id: 'brown-butter-sea-salt-cookies',
    name: 'Brown Butter & Fleur de Sel Choc Chunk',
    category: 'cookies',
    categoryLabel: 'Cookies',
    shortDescription: 'Nutty browned butter dough packed with 70% dark chocolate chunks and finished with crunchy sea salt.',
    detailedDescription: 'Aged for 36 hours for maximum caramelization and depth. Crispy golden caramelized edges with a soft, chewy, chocolate-rippled center.',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Golden brown butter chocolate chip cookies with sea salt',
    isFeatured: true,
    leadTimeHours: 24,
    badge: 'Bestseller',
    tags: ['Brown Butter', 'Dark Chocolate', 'Sea Salt']
  },
  {
    id: 'pistachio-matcha-sables',
    name: 'Roasted Pistachio & Cardamom Sablés',
    category: 'cookies',
    categoryLabel: 'Cookies',
    shortDescription: 'Melt-in-your-mouth French shortbread biscuits laced with freshly crushed green cardamom and roasted pistachios.',
    detailedDescription: 'Tender French butter cookies rolled in golden raw cane sugar for a gentle crunch. Fragrant, delicate, and beautifully paired with afternoon chai or filter coffee.',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Artisan shortbread cookies stacked on a linen napkin',
    isFeatured: false,
    leadTimeHours: 24,
    tags: ['Shortbread', 'Pistachio', 'Cardamom']
  },

  // Brownies
  {
    id: 'espresso-sea-salt-fudge-brownie',
    name: 'Espresso-Fudge Brownie Slabs',
    category: 'brownies',
    categoryLabel: 'Brownies',
    shortDescription: 'Decadently dense with a paper-thin crackly top, rich cocoa core, and a whisper of South Indian filter coffee.',
    detailedDescription: 'Crafted without leaveners to maintain an ultra-dense, melt-on-the-tongue truffle consistency. Cut into generous sharing slabs and individually wrapped for freshness.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Thick stack of fudgy cocoa brownies with crinkly top',
    isFeatured: true,
    leadTimeHours: 24,
    badge: 'Decadent',
    tags: ['Ultra Fudgy', 'Coffee Infused', 'Intense Cocoa']
  },
  {
    id: 'salted-caramel-pecan-brownie',
    name: 'Salted Butter Caramel Swirl Brownie',
    category: 'brownies',
    categoryLabel: 'Brownies',
    shortDescription: 'Velvety dark chocolate batter swirled with amber salted caramel and toasted walnut pieces.',
    detailedDescription: 'Slow-simmered caramel ribbons woven throughout deep chocolate batter. The sweet-salty harmony balances the dark cocoa richness effortlessly.',
    image: 'https://images.unsplash.com/photo-1515037893149-de7f840978e2?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Brownie squares with golden caramel ribbons and nut topping',
    isFeatured: false,
    leadTimeHours: 24,
    tags: ['Salted Caramel', 'Walnut', 'Gourmet Swirl']
  },

  // Cupcakes
  {
    id: 'toasted-hazelnut-praline-cupcakes',
    name: 'Toasted Hazelnut & Praline Cupcakes',
    category: 'cupcakes',
    categoryLabel: 'Cupcakes',
    shortDescription: 'Fluffy browned hazelnut sponge with a molten praline center and silky Swiss meringue frosting.',
    detailedDescription: 'Box of 6 or 12 artisan cupcakes. Each cupcake holds a surprise handmade nutty praline core, topped with a cloud of light buttercream and caramelized nut crunch.',
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Artisanal cupcakes with piped buttercream and nut sprinkles',
    isFeatured: true,
    leadTimeHours: 24,
    tags: ['Box of 6', 'Hazelnut', 'Swiss Buttercream']
  },
  {
    id: 'earl-grey-lavender-cupcakes',
    name: 'Earl Grey & Honey Blossom Cupcakes',
    category: 'cupcakes',
    categoryLabel: 'Cupcakes',
    shortDescription: 'Infused bergamot tea cake crowned with wildflower honey buttercream and dried culinary petals.',
    detailedDescription: 'An elegant, subtle botanical pairing. The distinct citrus perfume of Earl Grey tea steeped into warm milk gives the sponge an unforgettable aroma.',
    image: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Delicate pastel frosted cupcakes on a ceramic plate',
    isFeatured: false,
    leadTimeHours: 24,
    tags: ['Botanical', 'Earl Grey', 'Floral']
  },

  // Breads
  {
    id: 'rosemary-sea-salt-focaccia',
    name: 'Garden Rosemary & Olive Oil Focaccia',
    category: 'breads',
    categoryLabel: 'Breads',
    shortDescription: 'Dimpled slow-fermented Italian focaccia drenched in extra virgin olive oil, fresh rosemary, and flaky salt.',
    detailedDescription: 'Crisp, golden exterior with an airy, pillowy crumb. Prepared through a 24-hour slow cold fermentation for superior flavor and effortless digestibility.',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Golden olive oil focaccia bread studded with herbs',
    isFeatured: true,
    leadTimeHours: 36,
    badge: 'Artisan Loaf',
    tags: ['Slow Proved', 'Extra Virgin Olive Oil', 'Herb Crust']
  },
  {
    id: 'golden-brioche-pull-apart',
    name: 'Golden Honey Butter Brioche Loaf',
    category: 'breads',
    categoryLabel: 'Breads',
    shortDescription: 'Enriched buttery brioche with an ethereal, shreddable golden crumb and glossy egg-washed crust.',
    detailedDescription: 'Generously laminated with cold farm butter. Perfect for slicing, french toast, or enjoying warm with salted butter and preserves.',
    image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?q=80&w=900&auto=format&fit=crop',
    imageAlt: 'Golden braided brioche loaf fresh out of the oven',
    isFeatured: false,
    leadTimeHours: 24,
    tags: ['Enriched Dough', 'Brioche', 'Breakfast Loaf']
  }
];

export const storyContent = {
  eyebrow: 'Our Artisan Philosophy',
  title: 'Crafted with Patience, Intention & Warmth',
  intro: 'UNUSUAL was born out of a quiet passion for desserts that step outside the ordinary — where classic European techniques meet warm, thoughtful flavors.',
  paragraphs: [
    'Operating as an independent boutique home studio in Chennai, every cake, cookie, and loaf of bread is baked in deliberate, intimate batches. We do not mass-produce, freeze bases in advance, or rush through the alchemy of baking.',
    'When you place an order with UNUSUAL, your bake is scheduled, measured, and put into the oven specifically for your celebration or quiet evening treat. From the crack of browned butter to the slow simmer of berry compote, every step is personal.',
    'We believe the most memorable desserts are not just sweet — they possess depth, texture, visual poetry, and the unmistakable warmth of genuine handcrafting.'
  ],
  quote: '"Baking is our quiet art of turning simple honest ingredients into life\'s sweetest memories."',
  authorTitle: 'Home Baker & Founder',
  authorPlaceholderNote: '[Founder Name & Personal Note — Easily customizable in bakeryData.ts]',
  image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=900&auto=format&fit=crop',
  imageAlt: 'Artisanal kitchen scene with flour, rolling pin, and warm bakery ambiance'
};

export const orderingSteps = [
  {
    step: '01',
    title: 'Explore & Choose',
    description: 'Browse our signature cakes, chunky cookies, fudgy brownies, cupcakes, or artisanal breads.'
  },
  {
    step: '02',
    title: 'Enquire on WhatsApp',
    description: 'Click any order button or message us directly with your dessert choices, preferred date, and celebration notes.'
  },
  {
    step: '03',
    title: 'Confirm & Pickup',
    description: 'We review our baking schedule, confirm your slot, and prepare your fresh bake for pickup from our Chennai studio.'
  }
];

export const whyChooseValues = [
  {
    title: 'Strictly Made to Order',
    description: 'Nothing sits on display shelves. Your bakes enter the oven only after your order is confirmed, ensuring ultimate freshness on your pickup day.'
  },
  {
    title: 'Small-Batch Handcrafting',
    description: 'By baking in limited quantities from a dedicated home kitchen, each dessert receives unhurried attention to flavor balance and textural precision.'
  },
  {
    title: 'Thoughtful Presentation',
    description: 'Elegantly packaged in warm, minimal boxes with natural ribbons and botanical touches — ready to gift or enjoy straight away.'
  },
  {
    title: 'Direct Personal Care',
    description: 'You speak directly with the baker who crafts your dessert. We take the time to understand your taste and celebration timing.'
  }
];

export const faqs = [
  {
    question: 'How do I place an order?',
    answer: 'Simply tap any of the "Order on WhatsApp" or "Enquire" buttons on the website. A pre-filled WhatsApp message will open so you can connect directly with us to check availability and arrange your order.'
  },
  {
    question: 'Do you accept custom cake orders?',
    answer: 'Custom celebration cake enquiries are welcome when the custom cakes offering is open. You can use the Custom Celebration Cakes enquiry form on the website to share your occasion, estimated servings, preferred pickup date, and ideas via WhatsApp.'
  },
  {
    question: 'How many days in advance should I order a custom cake?',
    answer: 'Custom cake orders require at least 4 calendar days\' advance notice. All requested dates are subject to bakery confirmation.'
  },
  {
    question: 'Is delivery available?',
    answer: 'No. UNUSUAL is strictly customer pickup only in Chennai. Delivery, courier, and shipping services are not available.'
  },
  {
    question: 'Where can I collect my order?',
    answer: 'All orders are collected in Chennai. For privacy, the exact pickup location is shared privately through WhatsApp after your order is confirmed and pickup arrangements are made.'
  },
  {
    question: 'How can I check today\'s available desserts?',
    answer: 'You can check the Today\'s Daily Menu section on the website or message us directly on WhatsApp to confirm what is currently available.'
  },
  {
    question: 'Can I request a specific cake design?',
    answer: 'You can share your design ideas, flavour preferences, and notes in the Custom Celebration Cakes enquiry form or directly on WhatsApp. Design feasibility and final details are confirmed directly with the baker.'
  },
  {
    question: 'When is my order confirmed?',
    answer: 'Sending a WhatsApp enquiry does not automatically confirm an order. All orders are subject to bakery confirmation, and your order is confirmed only after we review availability and confirm it with you directly on WhatsApp.'
  }
];
