import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Search, Star } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, testConnection } from './lib/firebase';
import { copy } from './lib/i18n';
import { checkIsAdmin, fetchPublicProducts, logAffiliateClick } from './lib/productsApi';
import {
  formatPrice,
  PLATFORM_LABELS,
  type AffiliatePlatform,
  type Language,
  type Product,
} from './lib/types';
import { HERO_IMAGE_PATH, PREVIEW_PRODUCTS } from './data/starterProducts';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProductMedia } from './components/ProductMedia';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AdminConsole } from './components/AdminConsole';

type PlatformFilter = 'all' | AffiliatePlatform;
type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'rating';

function isAdminRoute(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#admin';
}

function Storefront() {
  const [lang, setLang] = useState<Language>('bn');
  const [view, setView] = useState<'store' | 'admin'>(() =>
    isAdminRoute() ? 'admin' : 'store',
  );

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingPreview, setUsingPreview] = useState(false);

  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const t = copy[lang];

  // Sync HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Startup connectivity probe and auth listener
  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      const adminStatus = await checkIsAdmin(nextUser);
      setIsAdmin(adminStatus);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Private owner route listener (/admin or /#admin)
  useEffect(() => {
    const syncRoute = () => {
      setView(isAdminRoute() ? 'admin' : 'store');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const loadStoreProducts = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchPublicProducts();
      if (result.products.length > 0) {
        setProducts(result.products);
        setUsingPreview(false);
      } else {
        setProducts(PREVIEW_PRODUCTS);
        setUsingPreview(true);
      }
    } catch {
      setProducts(PREVIEW_PRODUCTS);
      setUsingPreview(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoreProducts();
  }, [loadStoreProducts]);

  const navigateToAdmin = () => {
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStore = (presetPlatform?: PlatformFilter) => {
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.pushState({}, '', '/');
    }
    setView('store');
    if (presetPlatform) {
      setPlatformFilter(presetPlatform);
      setCategoryFilter('all');
      setTimeout(() => {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (platformFilter === 'all' || p.platform === platformFilter) {
        set.add(p.category);
      }
    });
    return Array.from(set).sort();
  }, [products, platformFilter]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (platformFilter !== 'all' && p.platform !== platformFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        PLATFORM_LABELS[p.platform].toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
        const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
        return bTime - aTime;
      });
    }
    return sorted;
  }, [products, platformFilter, categoryFilter, searchQuery, sortBy]);

  const handleOutboundClick = (product: Product) => {
    logAffiliateClick(product);
  };

  const resetFilters = () => {
    setPlatformFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
    setSortBy('newest');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111827]">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              navigateToStore('all');
            }}
            className="text-xl font-bold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#catalog"
              onClick={(e) => {
                e.preventDefault();
                navigateToStore('all');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCatalog}
            </a>
            <a
              href="#amazon"
              onClick={(e) => {
                e.preventDefault();
                navigateToStore('amazon');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAmazon}
            </a>
            <a
              href="#software"
              onClick={(e) => {
                e.preventDefault();
                navigateToStore('jvzoo');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navSoftware}
            </a>
            <a
              href="#standards"
              onClick={(e) => {
                e.preventDefault();
                if (window.location.pathname !== '/' || window.location.hash) {
                  window.history.pushState({}, '', '/');
                }
                setView('store');
                setTimeout(() => {
                  document.getElementById('standards')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navTrust}
            </a>
          </nav>

          <button
            type="button"
            onClick={() => {
              if (view === 'admin') {
                navigateToStore();
              } else if (isAdmin) {
                navigateToAdmin();
              } else {
                navigateToStore('all');
              }
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {view === 'admin' ? t.adminBack : isAdmin ? t.navAdmin : t.heroCta}
          </button>
        </div>
      </header>

      {view === 'admin' ? (
        <div className="flex-1">
          <AdminConsole
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            lang={lang}
            onBack={() => navigateToStore()}
            onCatalogChanged={loadStoreProducts}
          />
        </div>
      ) : (
        <main className="flex-1">
          {/* 1. Split-Screen Editorial Hero */}
          <section className="bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-xs font-medium text-[#1D4ED8] tracking-wide">
                    {t.heroEyebrow}
                  </p>
                  <h1 className="mt-3 text-[clamp(2.1rem,3.6vw,3.25rem)] font-bold font-display leading-[1.15] tracking-tight text-slate-900 [text-wrap:balance]">
                    {t.heroTitle}
                  </h1>
                  <p className="mt-5 text-base leading-relaxed text-slate-600 max-w-xl">
                    {t.heroSubtitle}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <a
                      href="#catalog"
                      className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
                    >
                      {t.heroCta}
                    </a>
                    <a
                      href="#standards"
                      className="text-sm font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap"
                    >
                      {t.heroDisclosureLink}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="aspect-[4/3] lg:h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Curated workspace gear and software setup"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Catalog Toolbar & 3-Column Product Grid */}
          <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            {usingPreview && (
              <div className="mb-8 px-4 py-3 rounded-lg bg-slate-100 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
                <span>{t.sampleNotice}</span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={navigateToAdmin}
                    className="font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {t.navAdmin} →
                  </button>
                )}
              </div>
            )}

            {/* Workspace Toolbar (platform filters, search, sort, BN/EN toggle) */}
            <div className="flex flex-col gap-4 pb-8 border-b border-slate-200">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
                  {(
                    [
                      { id: 'all', label: t.filterAll },
                      { id: 'amazon', label: t.filterAmazon },
                      { id: 'jvzoo', label: t.filterJvzoo },
                      { id: 'warriorplus', label: t.filterWarriorplus },
                      { id: 'other', label: t.filterOther },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPlatformFilter(item.id);
                        setCategoryFilter('all');
                      }}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        platformFilter === item.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {t.productCountLabel(filteredProducts.length)}
                  </span>
                  <div className="flex items-center p-0.5 bg-slate-200/70 rounded-md">
                    <button
                      type="button"
                      onClick={() => setLang('bn')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                        lang === 'bn' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      বাংলা
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                        lang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Category filter"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                  >
                    <option value="all">{t.categoryAll}</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort products"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                  >
                    <option value="newest">{t.sortNewest}</option>
                    <option value="price-asc">{t.sortPriceAsc}</option>
                    <option value="price-desc">{t.sortPriceDesc}</option>
                    <option value="rating">{t.sortRating}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">{t.loadingCatalog}</div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-20 text-center bg-white border border-slate-200 rounded-xl mt-8">
                <h2 className="text-base font-semibold text-slate-900">{t.emptyTitle}</h2>
                <p className="mt-1.5 text-sm text-slate-500">{t.emptySubtitle}</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredProducts.map((product) => {
                  const hasDiscount =
                    typeof product.originalPrice === 'number' &&
                    product.originalPrice > product.price;
                  return (
                    <article
                      key={product.id}
                      className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="block w-full aspect-[4/3] bg-slate-100 overflow-hidden text-left cursor-pointer"
                      >
                        <ProductMedia
                          src={product.imageUrl}
                          alt={product.title}
                          platform={product.platform}
                          category={product.category}
                          className="transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </button>

                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">
                            {PLATFORM_LABELS[product.platform]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{product.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-slate-700 shrink-0">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {product.rating.toFixed(1)}
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-base font-semibold text-slate-900 leading-snug line-clamp-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="text-left hover:text-[#1D4ED8] transition-colors cursor-pointer"
                          >
                            {product.title}
                          </button>
                        </h3>

                        <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {product.shortDescription}
                        </p>

                        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-slate-100">
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span className="text-[15px] font-semibold font-mono text-slate-900">
                              {formatPrice(product.price, product.currency)}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs font-mono text-slate-400 line-through">
                                {formatPrice(product.originalPrice!, product.currency)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {t.viewDeal}
                            </button>
                            <a
                              href={product.affiliateUrl}
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              onClick={() => handleOutboundClick(product)}
                              aria-label={`${t.buyOn} ${PLATFORM_LABELS[product.platform]}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors shrink-0"
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. Trust / Standards Section */}
          <section id="standards" className="bg-white border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
              <div className="max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-slate-900">
                  {t.trustTitle}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {t.trustSubtitle}
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200">
                {t.trustPoints.map((point) => (
                  <div key={point.title}>
                    <h3 className="text-base font-semibold text-slate-900">{point.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{point.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* 4. Quiet Footer */}
      <footer className="bg-[#F8F9FA] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-sm font-bold font-display text-slate-900">{t.brand}</p>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{t.footerDisclosure}</p>
            <p className="mt-2 text-xs text-slate-400">
              © {new Date().getFullYear()} {t.brand}. {t.footerRights}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigateToStore('amazon')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Amazon
            </button>
            <button
              type="button"
              onClick={() => navigateToStore('jvzoo')}
              className="hover:text-slate-900 cursor-pointer"
            >
              JVZoo
            </button>
            <button
              type="button"
              onClick={() => navigateToStore('warriorplus')}
              className="hover:text-slate-900 cursor-pointer"
            >
              WarriorPlus
            </button>
            <button
              type="button"
              onClick={() => navigateToStore('all')}
              className="hover:text-slate-900 cursor-pointer"
            >
              {t.navCatalog}
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        lang={lang}
        onClose={() => setSelectedProduct(null)}
        onOutboundClick={handleOutboundClick}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}
