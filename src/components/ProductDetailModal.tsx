import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Star, X } from 'lucide-react';
import { copy } from '../lib/i18n';
import { formatPrice, PLATFORM_LABELS, type Language, type Product } from '../lib/types';
import { ProductMedia } from './ProductMedia';

interface ProductDetailModalProps {
  product: Product | null;
  lang: Language;
  onClose: () => void;
  onOutboundClick: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  lang,
  onClose,
  onOutboundClick,
}: ProductDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const t = copy[lang];

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [product?.id]);

  if (!product) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(product.affiliateUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const hasDiscount =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.detailClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-lg bg-white/90 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-6 bg-slate-100 overflow-hidden md:rounded-l-xl">
            <div className="aspect-[4/3] md:h-full w-full">
              <ProductMedia
                src={product.imageUrl}
                alt={product.title}
                platform={product.platform}
                category={product.category}
              />
            </div>
          </div>

          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pr-10">
              <span className="font-medium text-slate-800">{PLATFORM_LABELS[product.platform]}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-slate-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
            </div>

            <h2
              id="pdp-title"
              className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 leading-snug"
            >
              {product.title}
            </h2>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-slate-900 font-mono">
                {formatPrice(product.price, product.currency)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-slate-400 line-through font-mono">
                  {formatPrice(product.originalPrice!, product.currency)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {product.fullDescription || product.shortDescription}
            </p>

            {product.pros && product.pros.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-900 mb-2">{t.detailPros}</h3>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {product.pros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#1D4ED8] font-semibold mt-0.5">+</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.cons && product.cons.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-900 mb-2">{t.detailCons}</h3>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {product.cons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-400 font-semibold mt-0.5">−</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={product.affiliateUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => onOutboundClick(product)}
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>
                    {lang === 'bn'
                      ? `${PLATFORM_LABELS[product.platform]}-এ ${t.buyOn}`
                      : `${t.buyOn} ${PLATFORM_LABELS[product.platform]}`}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#1D4ED8]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t.detailCopied : t.detailCopyLink}</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{t.detailDisclosure}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
