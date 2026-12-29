import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { copy } from '../lib/i18n';
import {
  createProduct,
  deleteProduct,
  fetchAllProductsAdmin,
  fetchRecentClickLogs,
  seedStarterProducts,
  toggleProductActive,
  updateProduct,
} from '../lib/productsApi';
import {
  formatPrice,
  PLATFORM_LABELS,
  type AffiliatePlatform,
  type ClickLogEntry,
  type Language,
  type Product,
  type ProductFormInput,
} from '../lib/types';
import { AdminSetupGuide } from './AdminSetupGuide';
import { ProductFormModal } from './ProductFormModal';

interface AdminConsoleProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  lang: Language;
  onBack: () => void;
  onCatalogChanged: () => void;
}

type AdminTab = 'products' | 'analytics' | 'setup';

export function AdminConsole({
  user,
  authReady,
  isAdmin,
  lang,
  onBack,
  onCatalogChanged,
}: AdminConsoleProps) {
  const t = copy[lang];
  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [clickLogs, setClickLogs] = useState<ClickLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'all' | AffiliatePlatform>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoading(true);
    setDataError(null);
    try {
      const [items, logs] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchRecentClickLogs().catch(() => [] as ClickLogEntry[]),
      ]);
      setProducts(items);
      setClickLogs(logs);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : 'Could not read Firestore. Make sure firestore.rules are published.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authReady) return;
    if (isAdmin) {
      setAccessDenied(false);
      loadAdminData();
    } else if (user) {
      // Immediately sign out any unauthorized Google account.
      setAccessDenied(true);
      setProducts([]);
      setClickLogs([]);
      signOut(auth).catch(() => {});
    }
  }, [authReady, isAdmin, user]);

  const handleSignIn = async () => {
    setAuthError(null);
    setAccessDenied(false);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProducts([]);
    setClickLogs([]);
  };

  const handleSaveProduct = async (input: ProductFormInput) => {
    if (!user) return;
    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, input, editing.clickCount);
      } else {
        await createProduct(input, user.uid);
      }
      setFormOpen(false);
      setEditing(null);
      await loadAdminData();
      onCatalogChanged();
      setStatusMessage(
        lang === 'bn' ? 'প্রোডাক্ট সফলভাবে সেভ হয়েছে।' : 'Product saved successfully.',
      );
      setTimeout(() => setStatusMessage(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      await toggleProductActive(product.id, !product.active);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, active: !p.active } : p)),
      );
      onCatalogChanged();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update product visibility.');
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(t.adminDeleteConfirm)) return;
    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      onCatalogChanged();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    setDataError(null);
    try {
      await seedStarterProducts(user.uid);
      await loadAdminData();
      onCatalogChanged();
      setStatusMessage(t.adminSeedDone);
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to import starter products.');
    } finally {
      setSeeding(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (platformFilter !== 'all' && p.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        PLATFORM_LABELS[p.platform].toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, platformFilter]);

  const clicksByProductId = useMemo(() => {
    const map = new Map<string, number>();
    clickLogs.forEach((log) => {
      map.set(log.productId, (map.get(log.productId) || 0) + 1);
    });
    return map;
  }, [clickLogs]);

  const productTitleById = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => map.set(p.id, p.title));
    return map;
  }, [products]);

  const activeCount = products.filter((p) => p.active).length;

  // Strictly hide the entire admin interface (tabs, metrics, rules, setup guide, email)
  // unless the verified owner Google account is signed in.
  if (!authReady) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          {t.loadingCatalog}
        </div>
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.adminBack}</span>
          </button>

          <h1 className="text-xl font-semibold text-slate-900">{t.adminSignInTitle}</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">{t.adminSignInBody}</p>

          {accessDenied && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
              {t.adminNotAuthorized}
            </div>
          )}

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 break-words">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="mt-6 w-full px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            {t.adminSignInBtn}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.adminBack}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.adminTitle}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-600 hidden sm:inline truncate max-w-[240px]">
            {user.email}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.adminSignOut}</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation (visible strictly to verified owner) */}
      <div className="mt-6 flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg w-fit">
        {(
          [
            { id: 'products', label: t.adminTabProducts },
            { id: 'analytics', label: t.adminTabAnalytics },
            { id: 'setup', label: t.adminTabSetup },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'setup' ? (
          <AdminSetupGuide lang={lang} />
        ) : tab === 'analytics' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">{t.adminTotalProducts}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {products.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">{t.adminActiveProducts}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {activeCount}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">{t.adminTotalClicks}</p>
                <p className="mt-2 text-2xl font-semibold text-[#1D4ED8] font-mono tabular-nums">
                  {clickLogs.length}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900">{t.adminRecentClicks}</h2>
              </div>
              {clickLogs.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">{t.adminNoClicks}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-6 py-3">{t.adminColProduct}</th>
                        <th className="px-6 py-3">{t.adminColPlatform}</th>
                        <th className="px-6 py-3">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clickLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3 text-slate-900 font-medium">
                            {productTitleById.get(log.productId) || log.productId}
                          </td>
                          <td className="px-6 py-3 text-slate-600">
                            {PLATFORM_LABELS[log.platform]}
                          </td>
                          <td className="px-6 py-3 text-slate-500 font-mono text-xs tabular-nums">
                            {log.createdAt ? log.createdAt.toLocaleString() : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Compact KPI row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">{t.adminTotalProducts}</p>
                <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {products.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">{t.adminActiveProducts}</p>
                <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {activeCount}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">{t.adminTotalClicks}</p>
                <p className="mt-1.5 text-2xl font-semibold text-[#1D4ED8] font-mono tabular-nums">
                  {clickLogs.length}
                </p>
              </div>
            </div>

            {statusMessage && (
              <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-sm text-[#1E3A8A]">
                {statusMessage}
              </div>
            )}

            {dataError && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 space-y-1">
                <p className="font-semibold">Firestore Error</p>
                <p className="text-xs break-words">{dataError}</p>
                <button
                  type="button"
                  onClick={() => setTab('setup')}
                  className="text-xs font-semibold underline cursor-pointer mt-1"
                >
                  {lang === 'bn'
                    ? 'Firebase Rules সেটআপ গাইড দেখুন →'
                    : 'Open Firebase Rules Setup Guide →'}
                </button>
              </div>
            )}

            {/* Admin Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
                  />
                </div>
                <select
                  value={platformFilter}
                  onChange={(e) =>
                    setPlatformFilter(e.target.value as 'all' | AffiliatePlatform)
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                >
                  <option value="all">{t.filterAll}</option>
                  <option value="amazon">Amazon</option>
                  <option value="jvzoo">JVZoo</option>
                  <option value="warriorplus">WarriorPlus</option>
                  <option value="other">Partner</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {products.length === 0 && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    <Download className="w-4 h-4 text-[#1D4ED8]" />
                    <span>{seeding ? t.adminSeeding : t.adminSeedBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.adminAddProduct}</span>
                </button>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">{t.loadingCatalog}</div>
              ) : filteredProducts.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm font-medium text-slate-900">{t.emptyTitle}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {lang === 'bn'
                      ? 'উপরের বাটন থেকে নতুন প্রোডাক্ট যোগ করুন অথবা ৬টি স্টার্টার প্রোডাক্ট ইমপোর্ট করুন।'
                      : 'Add your first product or import the 6 starter items above.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-6 py-3">{t.adminColProduct}</th>
                        <th className="px-4 py-3">{t.adminColPlatform}</th>
                        <th className="px-4 py-3">{t.adminColPrice}</th>
                        <th className="px-4 py-3">{t.adminColStatus}</th>
                        <th className="px-4 py-3">{t.adminColClicks}</th>
                        <th className="px-6 py-3 text-right">{t.adminColActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5 max-w-xs">
                            <p className="font-medium text-slate-900 truncate">{product.title}</p>
                            <p className="text-xs text-slate-500 truncate">{product.category}</p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                            {PLATFORM_LABELS[product.platform]}
                          </td>
                          <td className="px-4 py-3.5 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                            {formatPrice(product.price, product.currency)}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`text-xs font-medium ${
                                product.active ? 'text-[#1D4ED8]' : 'text-slate-400'
                              }`}
                            >
                              {product.active ? t.adminActive : t.adminHidden}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {clicksByProductId.get(product.id) ?? product.clickCount}
                          </td>
                          <td className="px-6 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(product)}
                                title={product.active ? t.adminHidden : t.adminActive}
                                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                              >
                                {product.active ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(product);
                                  setFormOpen(true);
                                }}
                                title={t.adminEditProduct}
                                className="p-2 text-slate-500 hover:text-[#1D4ED8] hover:bg-blue-50 rounded-lg cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(product)}
                                title="Delete"
                                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ProductFormModal
        open={formOpen}
        editingProduct={editing}
        lang={lang}
        saving={saving}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSaveProduct}
      />
    </main>
  );
}
