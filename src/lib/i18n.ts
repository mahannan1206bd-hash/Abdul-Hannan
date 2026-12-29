import type { Language } from './types';

export const copy: Record<Language, {
  brand: string;
  navCatalog: string;
  navAmazon: string;
  navSoftware: string;
  navTrust: string;
  navAdmin: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroDisclosureLink: string;
  searchPlaceholder: string;
  filterAll: string;
  filterAmazon: string;
  filterJvzoo: string;
  filterWarriorplus: string;
  filterOther: string;
  categoryAll: string;
  sortNewest: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortRating: string;
  sampleNotice: string;
  viewDeal: string;
  buyOn: string;
  emptyTitle: string;
  emptySubtitle: string;
  resetFilters: string;
  loadingCatalog: string;
  featuredLabel: string;
  productCountLabel: (n: number) => string;
  detailPros: string;
  detailCons: string;
  detailDisclosure: string;
  detailClose: string;
  detailCopyLink: string;
  detailCopied: string;
  trustTitle: string;
  trustSubtitle: string;
  trustPoints: Array<{ title: string; body: string }>;
  footerDisclosure: string;
  footerRights: string;
  adminTitle: string;
  adminBack: string;
  adminTabProducts: string;
  adminTabAnalytics: string;
  adminTabSetup: string;
  adminSignInTitle: string;
  adminSignInBody: string;
  adminSignInBtn: string;
  adminSignOut: string;
  adminNotAuthorized: string;
  adminAddProduct: string;
  adminEditProduct: string;
  adminSeedBtn: string;
  adminSeeding: string;
  adminSeedDone: string;
  adminTotalProducts: string;
  adminActiveProducts: string;
  adminTotalClicks: string;
  adminRecentClicks: string;
  adminNoClicks: string;
  adminColProduct: string;
  adminColPlatform: string;
  adminColPrice: string;
  adminColStatus: string;
  adminColClicks: string;
  adminColActions: string;
  adminActive: string;
  adminHidden: string;
  adminSave: string;
  adminCancel: string;
  adminDeleteConfirm: string;
  adminCopiedRules: string;
  adminCopyRules: string;
}> = {
  bn: {
    brand: 'PickNest',
    navCatalog: 'ক্যাটালগ',
    navAmazon: 'Amazon',
    navSoftware: 'সফটওয়্যার',
    navTrust: 'নীতিমালা',
    navAdmin: 'অ্যাডমিন',
    heroEyebrow: 'বাছাইকৃত এফিলিয়েট স্টোরফ্রন্ট',
    heroTitle: 'সেরা Amazon গিয়ার ও ডিজিটাল মার্কেটিং টুলস এক জায়গায়।',
    heroSubtitle: 'Amazon, JVZoo এবং WarriorPlus থেকে যাচাইকৃত প্রোডাক্ট, পরিষ্কার রিভিউ ও সরাসরি অফিশিয়াল অফার লিংক।',
    heroCta: 'ডিলগুলো দেখুন',
    heroDisclosureLink: 'এফিলিয়েট ডিসক্লোজার',
    searchPlaceholder: 'প্রোডাক্ট, ক্যাটাগরি বা প্ল্যাটফর্ম খুঁজুন…',
    filterAll: 'সবগুলো',
    filterAmazon: 'Amazon',
    filterJvzoo: 'JVZoo',
    filterWarriorplus: 'WarriorPlus',
    filterOther: 'অন্যান্য',
    categoryAll: 'সব ক্যাটাগরি',
    sortNewest: 'নতুন আগে',
    sortPriceAsc: 'দাম: কম থেকে বেশি',
    sortPriceDesc: 'দাম: বেশি থেকে কম',
    sortRating: 'সেরা রেটিং',
    sampleNotice: 'এখন নমুনা তালিকা দেখানো হচ্ছে। আপনার নিজের প্রোডাক্টগুলো Firestore-এ যুক্ত হলে সেগুলো এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।',
    viewDeal: 'বিস্তারিত দেখুন',
    buyOn: 'অফার দেখুন',
    emptyTitle: 'কোনো প্রোডাক্ট পাওয়া যায়নি',
    emptySubtitle: 'আপনার সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।',
    resetFilters: 'ফিল্টার রিসেট করুন',
    loadingCatalog: 'প্রোডাক্ট লোড হচ্ছে…',
    featuredLabel: 'নির্বাচিত',
    productCountLabel: (n) => `${n}টি প্রোডাক্ট`,
    detailPros: 'প্রধান সুবিধা',
    detailCons: 'যা জানা জরুরি',
    detailDisclosure: 'এই লিংকের মাধ্যমে কিনলে আমাদের কোনো অতিরিক্ত খরচ ছাড়াই সামান্য এফিলিয়েট কমিশন হতে পারে।',
    detailClose: 'বন্ধ করুন',
    detailCopyLink: 'লিংক কপি করুন',
    detailCopied: 'কপি হয়েছে',
    trustTitle: 'কেন PickNest থেকে প্রোডাক্ট দেখবেন',
    trustSubtitle: 'অযথা পপ-আপ বা ভুয়া ডিসকাউন্ট নয়—কেবল দরকারি গিয়ার ও যাচাইকৃত সফটওয়্যার।',
    trustPoints: [
      {
        title: '০১. সরাসরি অফিশিয়াল লিংক',
        body: 'প্রতিটি বাটন আপনাকে সরাসরি Amazon, JVZoo বা WarriorPlus-এর অফিশিয়াল অফার পেজে নিয়ে যাবে।',
      },
      {
        title: '০২. সৎ সুবিধা ও সীমাবদ্ধতা',
        body: 'প্রতিটি প্রোডাক্ট পেজে ব্যবহারিক সুবিধা এবং যে বিষয়গুলো কেনার আগে খেয়াল করা উচিত তা স্পষ্টভাবে দেওয়া আছে।',
      },
      {
        title: '০৩. রিয়েল-টাইম Firebase ক্যাটালগ',
        body: 'অ্যাডমিন প্যানেল থেকে নতুন ডিল যোগ বা দাম আপডেট করলেই সাথে সাথে স্টোরফ্রন্টে হালনাগাদ হয়।',
      },
    ],
    footerDisclosure: 'PickNest একটি এফিলিয়েট মার্কেটিং স্টোরফ্রন্ট। Amazon, JVZoo এবং WarriorPlus লিংক থেকে কেনাকাটায় আমরা কমিশন পেতে পারি।',
    footerRights: 'সর্বস্বত্ব সংরক্ষিত।',
    adminTitle: 'অ্যাডমিন কনসোল',
    adminBack: 'স্টোরফ্রন্টে ফিরুন',
    adminTabProducts: 'প্রোডাক্ট ম্যানেজমেন্ট',
    adminTabAnalytics: 'ক্লিক রিপোর্ট',
    adminTabSetup: 'Firebase ও Vercel গাইড',
    adminSignInTitle: 'মালিকানা যাচাই',
    adminSignInBody: 'এই সেকশনটি শুধুমাত্র সাইটের অনুমোদিত মালিকের জন্য সংরক্ষিত। চালিয়ে যেতে আপনার Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।',
    adminSignInBtn: 'Google দিয়ে সাইন ইন',
    adminSignOut: 'সাইন আউট',
    adminNotAuthorized: 'এই Google অ্যাকাউন্ট দিয়ে প্রবেশের অনুমতি নেই। আপনাকে নিরাপদে সাইন আউট করা হয়েছে।',
    adminAddProduct: 'নতুন প্রোডাক্ট যোগ করুন',
    adminEditProduct: 'প্রোডাক্ট এডিট করুন',
    adminSeedBtn: '৬টি স্টার্টার প্রোডাক্ট ইমপোর্ট',
    adminSeeding: 'ইমপোর্ট হচ্ছে…',
    adminSeedDone: 'স্টার্টার প্রোডাক্ট Firestore-এ যোগ করা হয়েছে।',
    adminTotalProducts: 'মোট প্রোডাক্ট',
    adminActiveProducts: 'প্রকাশিত',
    adminTotalClicks: 'মোট ক্লিক',
    adminRecentClicks: 'সাম্প্রতিক আউটবাউন্ড ক্লিক',
    adminNoClicks: 'এখনো কোনো ক্লিক লগ নেই।',
    adminColProduct: 'প্রোডাক্ট',
    adminColPlatform: 'প্ল্যাটফর্ম',
    adminColPrice: 'দাম',
    adminColStatus: 'স্ট্যাটাস',
    adminColClicks: 'ক্লিক',
    adminColActions: 'অ্যাকশন',
    adminActive: 'সক্রিয়',
    adminHidden: 'লুকানো',
    adminSave: 'সেভ করুন',
    adminCancel: 'বাতিল',
    adminDeleteConfirm: 'আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি ডিলিট করতে চান?',
    adminCopiedRules: 'firestore.rules কপি হয়েছে!',
    adminCopyRules: 'রোলস কপি করুন',
  },
  en: {
    brand: 'PickNest',
    navCatalog: 'Catalog',
    navAmazon: 'Amazon',
    navSoftware: 'Software',
    navTrust: 'Standards',
    navAdmin: 'Admin',
    heroEyebrow: 'Curated Affiliate Storefront',
    heroTitle: 'Handpicked Amazon gear and creator software in one place.',
    heroSubtitle: 'Vetted recommendations from Amazon, JVZoo, and WarriorPlus with transparent notes and direct official links.',
    heroCta: 'Browse Catalog',
    heroDisclosureLink: 'Affiliate Disclosure',
    searchPlaceholder: 'Search products, categories, or platforms…',
    filterAll: 'All',
    filterAmazon: 'Amazon',
    filterJvzoo: 'JVZoo',
    filterWarriorplus: 'WarriorPlus',
    filterOther: 'Partner',
    categoryAll: 'All Categories',
    sortNewest: 'Newest',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortRating: 'Top Rated',
    sampleNotice: 'Showing starter preview items. Live listings published to Firestore will appear here automatically.',
    viewDeal: 'View Details',
    buyOn: 'Get Deal on',
    emptyTitle: 'No matching products',
    emptySubtitle: 'Try clearing a filter or searching with another keyword.',
    resetFilters: 'Reset Filters',
    loadingCatalog: 'Loading catalog…',
    featuredLabel: 'Featured',
    productCountLabel: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
    detailPros: 'Key Strengths',
    detailCons: 'Worth Considering',
    detailDisclosure: 'Purchases made through this link may earn an affiliate commission at no extra cost to you.',
    detailClose: 'Close',
    detailCopyLink: 'Copy Link',
    detailCopied: 'Copied',
    trustTitle: 'Why shoppers browse PickNest',
    trustSubtitle: 'Zero countdown spam or clutter—just practical hardware picks and reviewed digital tools.',
    trustPoints: [
      {
        title: '01. Direct Official Links',
        body: 'Every outbound link routes straight to the official Amazon, JVZoo, or WarriorPlus product page.',
      },
      {
        title: '02. Balanced Notes',
        body: 'Each listing highlights concrete strengths alongside practical caveats so you know what to expect.',
      },
      {
        title: '03. Live Firebase Inventory',
        body: 'Products, pricing, and availability update immediately when managed from the protected Admin console.',
      },
    ],
    footerDisclosure: 'PickNest is an affiliate marketing storefront. Qualifying purchases via Amazon, JVZoo, and WarriorPlus links may generate a commission.',
    footerRights: 'All rights reserved.',
    adminTitle: 'Admin Console',
    adminBack: 'Back to Store',
    adminTabProducts: 'Products',
    adminTabAnalytics: 'Click Activity',
    adminTabSetup: 'Firebase & Vercel Guide',
    adminSignInTitle: 'Owner Verification',
    adminSignInBody: 'This area is restricted exclusively to the store owner. Sign in with your authorized Google account to continue.',
    adminSignInBtn: 'Sign in with Google',
    adminSignOut: 'Sign Out',
    adminNotAuthorized: 'This Google account is not authorized to access this area. You have been signed out.',
    adminAddProduct: 'Add Product',
    adminEditProduct: 'Edit Product',
    adminSeedBtn: 'Import 6 Starter Products',
    adminSeeding: 'Importing…',
    adminSeedDone: 'Starter products were added to Firestore.',
    adminTotalProducts: 'Total Listings',
    adminActiveProducts: 'Published',
    adminTotalClicks: 'Tracked Clicks',
    adminRecentClicks: 'Recent Outbound Clicks',
    adminNoClicks: 'No outbound clicks logged yet.',
    adminColProduct: 'Product',
    adminColPlatform: 'Platform',
    adminColPrice: 'Price',
    adminColStatus: 'Status',
    adminColClicks: 'Clicks',
    adminColActions: 'Actions',
    adminActive: 'Active',
    adminHidden: 'Hidden',
    adminSave: 'Save Product',
    adminCancel: 'Cancel',
    adminDeleteConfirm: 'Are you sure you want to delete this product?',
    adminCopiedRules: 'firestore.rules copied!',
    adminCopyRules: 'Copy Rules',
  },
};
