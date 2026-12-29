import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { copy } from '../lib/i18n';
import {
  PRODUCT_LIMITS,
  validateProductInput,
  type AffiliatePlatform,
  type CurrencyCode,
  type Language,
  type Product,
  type ProductFormInput,
} from '../lib/types';

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  lang: Language;
  saving: boolean;
  onClose: () => void;
  onSubmit: (input: ProductFormInput) => Promise<void>;
}

const DEFAULT_FORM: ProductFormInput = {
  title: '',
  platform: 'amazon',
  category: '',
  price: 0,
  originalPrice: null,
  currency: 'USD',
  affiliateUrl: 'https://',
  imageUrl: '',
  shortDescription: '',
  fullDescription: '',
  pros: [],
  cons: [],
  rating: 4.5,
  featured: false,
  active: true,
};

export function ProductFormModal({
  open,
  editingProduct,
  lang,
  saving,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const t = copy[lang];
  const [form, setForm] = useState<ProductFormInput>(DEFAULT_FORM);
  const [originalPriceText, setOriginalPriceText] = useState('');
  const [prosText, setProsText] = useState('');
  const [consText, setConsText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setForm({
        title: editingProduct.title,
        platform: editingProduct.platform,
        category: editingProduct.category,
        price: editingProduct.price,
        originalPrice: editingProduct.originalPrice ?? null,
        currency: editingProduct.currency,
        affiliateUrl: editingProduct.affiliateUrl,
        imageUrl: editingProduct.imageUrl ?? '',
        shortDescription: editingProduct.shortDescription,
        fullDescription: editingProduct.fullDescription ?? '',
        pros: editingProduct.pros ?? [],
        cons: editingProduct.cons ?? [],
        rating: editingProduct.rating,
        featured: editingProduct.featured,
        active: editingProduct.active,
      });
      setOriginalPriceText(
        typeof editingProduct.originalPrice === 'number'
          ? String(editingProduct.originalPrice)
          : '',
      );
      setProsText((editingProduct.pros ?? []).join('\n'));
      setConsText((editingProduct.cons ?? []).join('\n'));
    } else {
      setForm(DEFAULT_FORM);
      setOriginalPriceText('');
      setProsText('');
      setConsText('');
    }
    setError(null);
  }, [open, editingProduct]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedOriginal = originalPriceText.trim() === '' ? null : Number(originalPriceText);
    const payload: ProductFormInput = {
      ...form,
      originalPrice: parsedOriginal,
      pros: prosText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, PRODUCT_LIMITS.prosMax),
      cons: consText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, PRODUCT_LIMITS.consMax),
    };

    const validationError = validateProductInput(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingProduct ? t.adminEditProduct : t.adminAddProduct}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.adminCancel}
            className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'প্রোডাক্টের নাম *' : 'Product Title *'}
            </label>
            <input
              type="text"
              required
              maxLength={PRODUCT_LIMITS.titleMax}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Sony WH-1000XM5 Wireless Headphones"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'এফিলিয়েট প্ল্যাটফর্ম *' : 'Affiliate Platform *'}
              </label>
              <select
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value as AffiliatePlatform })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              >
                <option value="amazon">Amazon</option>
                <option value="jvzoo">JVZoo</option>
                <option value="warriorplus">WarriorPlus</option>
                <option value="other">Other Partner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'ক্যাটাগরি *' : 'Category *'}
              </label>
              <input
                type="text"
                required
                maxLength={PRODUCT_LIMITS.categoryMax}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Audio Gear / Video Software"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'অফার দাম *' : 'Offer Price *'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'আগের দাম' : 'List Price'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={originalPriceText}
                onChange={(e) => setOriginalPriceText(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'কারেন্সি' : 'Currency'}
              </label>
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm({ ...form, currency: e.target.value as CurrencyCode })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              >
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'রেটিং (0–5)' : 'Rating (0–5)'}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'এফিলিয়েট লিংক (https://...) *' : 'Affiliate Link (https://...) *'}
            </label>
            <input
              type="url"
              required
              maxLength={PRODUCT_LIMITS.urlMax}
              value={form.affiliateUrl}
              onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })}
              placeholder="https://www.amazon.com/dp/...?tag=yourtag-20"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'ইমেজ URL (ঐচ্ছিক, https://...)' : 'Image URL (optional, https://...)'}
            </label>
            <input
              type="text"
              maxLength={PRODUCT_LIMITS.urlMax}
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://... (leave blank for clean typographic card)"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'সংক্ষিপ্ত বিবরণ *' : 'Short Summary *'}
            </label>
            <textarea
              required
              rows={2}
              maxLength={PRODUCT_LIMITS.shortDescMax}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {lang === 'bn' ? 'বিস্তারিত রিভিউ নোট (ঐচ্ছিক)' : 'Full Review Notes (optional)'}
            </label>
            <textarea
              rows={3}
              maxLength={PRODUCT_LIMITS.fullDescMax}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'প্রধান সুবিধা (প্রতি লাইনে ১টি)' : 'Pros (one per line)'}
              </label>
              <textarea
                rows={3}
                value={prosText}
                onChange={(e) => setProsText(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {lang === 'bn' ? 'সীমাবদ্ধতা (প্রতি লাইনে ১টি)' : 'Cons (one per line)'}
              </label>
              <textarea
                rows={3}
                value={consText}
                onChange={(e) => setConsText(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
              />
              <span>{lang === 'bn' ? 'স্টোরফ্রন্টে প্রকাশ করুন (Active)' : 'Visible on storefront'}</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
              />
              <span>{lang === 'bn' ? 'নির্বাচিত হিসেবে হাইলাইট' : 'Mark as featured'}</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {t.adminCancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {saving ? (lang === 'bn' ? 'সেভ হচ্ছে…' : 'Saving…') : t.adminSave}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
