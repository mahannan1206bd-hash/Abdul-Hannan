import type { Product } from '../lib/types';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_workspace_curation_1798531986894.jpg';

export const STARTER_PRODUCTS: Omit<Product, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Sony WH-1000XM5 Wireless Noise-Canceling Headphones',
    platform: 'amazon',
    category: 'Audio Gear',
    price: 328.0,
    originalPrice: 399.99,
    currency: 'USD',
    affiliateUrl: 'https://www.amazon.com/dp/B09XS7JWHH',
    imageUrl: '/src/assets/images/product_audio_headphones_1798531986948.jpg',
    shortDescription:
      'Flagship adaptive noise cancellation, 30-hour battery life, and crisp multipoint Bluetooth audio for deep focus work.',
    fullDescription:
      'Built for creators, remote engineers, and frequent travelers who need dependable silence. Eight microphones isolate ambient chatter while lightweight synthetic leather earpads stay comfortable through full workdays.',
    pros: [
      'Industry-leading adaptive noise cancellation',
      '30-hour battery with quick 3-minute charge',
      'Clear voice pickup for client calls',
    ],
    cons: [
      'Earcups fold flat rather than fully collapsing',
      'Carrying case has a slightly wider footprint',
    ],
    rating: 4.8,
    featured: true,
    active: true,
    clickCount: 0,
  },
  {
    title: 'Studio USB Condenser Podcast Microphone Kit',
    platform: 'amazon',
    category: 'Creator Setup',
    price: 89.5,
    originalPrice: 129.0,
    currency: 'USD',
    affiliateUrl: 'https://www.amazon.com/s?k=usb+condenser+podcast+microphone+shock+mount',
    imageUrl: '/src/assets/images/product_creator_mic_1798531987388.jpg',
    shortDescription:
      'Plug-and-play cardioid USB microphone with shock mount, hardware gain dial, and zero-latency headphone monitoring.',
    fullDescription:
      'Designed for YouTube tutorials, affiliate review videos, and podcasting without investing in a bulky audio interface. Cardioid polar pattern minimizes room echo while solid metal construction cuts desk vibrations.',
    pros: [
      'No external audio interface required',
      'Dedicated tap-to-mute and gain controls',
      'Warm vocal presence straight out of the box',
    ],
    cons: [
      'Best results within 6–8 inches of the capsule',
    ],
    rating: 4.6,
    featured: true,
    active: true,
    clickCount: 0,
  },
  {
    title: 'Compact 75% Wireless Mechanical Keyboard',
    platform: 'amazon',
    category: 'Workspace',
    price: 119.0,
    originalPrice: 149.0,
    currency: 'USD',
    affiliateUrl: 'https://www.amazon.com/s?k=wireless+mechanical+keyboard+75+percent',
    imageUrl: '/src/assets/images/product_smart_keyboard_1798531987748.jpg',
    shortDescription:
      'Hot-swappable gasket-mounted mechanical keyboard with PBT keycaps and tri-mode wireless pairing across three devices.',
    fullDescription:
      'A compact desk centerpiece that balances tactile typing feedback with quiet acoustic dampening. Switch seamlessly between laptop, tablet, and desktop via Bluetooth 5.1, 2.4GHz receiver, or coiled USB-C cable.',
    pros: [
      'Thick PBT keycaps resist shine over time',
      'Mac and Windows hardware toggle switch',
      'Smooth hot-swappable switch sockets',
    ],
    cons: [
      'No dedicated numeric keypad',
    ],
    rating: 4.7,
    featured: false,
    active: true,
    clickCount: 0,
  },
  {
    title: 'VidFlow Studio — AI Video Editor & Repurposing Suite',
    platform: 'jvzoo',
    category: 'Video Software',
    price: 47.0,
    originalPrice: 97.0,
    currency: 'USD',
    affiliateUrl: 'https://www.jvzoo.com/',
    imageUrl: '/src/assets/images/product_software_suite_1798531986816.jpg',
    shortDescription:
      'Browser-based timeline editor built for marketers to turn long demos into captioned short-form clips in minutes.',
    fullDescription:
      'Streamlines video production for affiliate review channels and client agencies. Includes commercial license options, automatic caption styling, aspect-ratio presets for Reels/Shorts, and direct cloud rendering.',
    pros: [
      'One-time launch pricing vs recurring subscriptions',
      'Fast browser timeline with auto-caption templates',
      'Includes presets for vertical and square exports',
    ],
    cons: [
      'Optional agency upsells offered after checkout',
      'Requires stable internet for cloud export',
    ],
    rating: 4.5,
    featured: true,
    active: true,
    clickCount: 0,
  },
  {
    title: 'FunnelPulse — Affiliate Tracking & Conversion Dashboard',
    platform: 'warriorplus',
    category: 'Marketing Tools',
    price: 29.0,
    originalPrice: 67.0,
    currency: 'USD',
    affiliateUrl: 'https://warriorplus.com/',
    imageUrl: '/src/assets/images/product_analytics_tablet_1798531988795.jpg',
    shortDescription:
      'Lightweight campaign tracker that organizes affiliate links, split-tests bonus pages, and monitors EPC trends.',
    fullDescription:
      'Built for solo affiliate marketers running traffic across WarriorPlus, JVZoo, and organic SEO blogs. Replace messy spreadsheets with organized link groups, UTM tagging, and clear conversion breakdowns.',
    pros: [
      'Fast setup with zero coding required',
      'Clean comparison charts for top-converting offers',
      'Affordable entry price for new marketers',
    ],
    cons: [
      'Email autoresponder integrations require Pro tier',
    ],
    rating: 4.4,
    featured: false,
    active: true,
    clickCount: 0,
  },
  {
    title: 'SEO Blueprint & Content Cluster Toolkit',
    platform: 'other',
    category: 'Digital Guides',
    price: 37.0,
    originalPrice: 79.0,
    currency: 'USD',
    affiliateUrl: 'https://example.com/seo-blueprint-affiliate-kit',
    imageUrl: '',
    shortDescription:
      'Ready-to-use keyword mapping spreadsheets, review article frameworks, and affiliate comparison templates for niche sites.',
    fullDescription:
      'A practical operating system for publishers building evergreen affiliate review websites. Covers buyer-intent topic research, internal linking checklists, and high-converting comparison table layouts.',
    pros: [
      'Includes editable Google Sheets & Notion checklists',
      'Focused on buyer-intent review keywords',
      'Lifetime updates for templates',
    ],
    cons: [
      'Digital templates only; no live coaching included',
    ],
    rating: 4.6,
    featured: false,
    active: true,
    clickCount: 0,
  },
];

export const PREVIEW_PRODUCTS: Product[] = STARTER_PRODUCTS.map((item, idx) => ({
  ...item,
  id: `preview-${idx + 1}`,
  ownerId: 'preview',
  createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
  updatedAt: new Date(Date.now() - idx * 86400000).toISOString(),
  isDemo: true,
}));
