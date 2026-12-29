import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import rulesContent from '../../firestore.rules?raw';
import { copy } from '../lib/i18n';
import { firebaseConfig } from '../lib/firebase';
import type { Language } from '../lib/types';

export function AdminSetupGuide({ lang }: { lang: Language }) {
  const t = copy[lang];
  const [copied, setCopied] = useState(false);

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(rulesContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {lang === 'bn' ? '১. Firebase Console সেটআপ' : '1. Firebase Console Setup'}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {lang === 'bn' ? 'প্রজেক্ট আইডি:' : 'Project ID:'}{' '}
            <span className="font-mono text-slate-900">{firebaseConfig.projectId}</span>
          </p>
          <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
            <li>
              {lang === 'bn'
                ? 'Firebase Console-এ গিয়ে Authentication → Sign-in method থেকে Google চালু করুন।'
                : 'Enable Google Sign-In under Authentication → Sign-in method.'}
            </li>
            <li>
              {lang === 'bn'
                ? 'Authentication → Settings → Authorized domains-এ আপনার Vercel ও কাস্টম ডোমেইন যোগ করুন।'
                : 'Add your Vercel and custom domains under Authentication → Settings → Authorized domains.'}
            </li>
            <li>
              {lang === 'bn'
                ? 'Firestore Database তৈরি করুন (Production mode)।'
                : 'Create a Firestore Database in Production mode.'}
            </li>
            <li>
              {lang === 'bn'
                ? 'Firestore Database → Rules ট্যাবে নিচের firestore.rules পেস্ট করে Publish করুন।'
                : 'Paste the firestore.rules block below into Firestore → Rules and publish.'}
            </li>
          </ol>
          <a
            href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/rules`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#1D4ED8] hover:underline"
          >
            <span>{lang === 'bn' ? 'Firebase Rules পেজ খুলুন' : 'Open Firebase Rules Console'}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {lang === 'bn' ? '২. GitHub ও Vercel হোস্টিং' : '2. GitHub & Vercel Hosting'}
          </h3>
          <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
            <li>
              {lang === 'bn'
                ? 'পুরো প্রজেক্ট কোড আপনার GitHub রিপোজিটরিতে পুশ করুন।'
                : 'Push the project repository to your GitHub account.'}
            </li>
            <li>
              {lang === 'bn'
                ? 'Vercel-এ গিয়ে Import Project → Vite preset নির্বাচন করে Deploy করুন।'
                : 'Import the GitHub repo in Vercel with the Vite preset and deploy.'}
            </li>
            <li>
              {lang === 'bn'
                ? 'Vercel → Settings → Domains থেকে আপনার কাস্টম ডোমেইন সংযুক্ত করুন।'
                : 'Connect your custom domain under Vercel → Settings → Domains.'}
            </li>
            <li>
              {lang === 'bn'
                ? 'ঐচ্ছিকভাবে .env.example অনুযায়ী Vercel-এ VITE_FIREBASE_* ভ্যারিয়েবল সেট করতে পারেন।'
                : 'Optionally set VITE_FIREBASE_* variables in Vercel matching .env.example.'}
            </li>
          </ol>
          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 overflow-x-auto">
            git init &amp;&amp; git add . &amp;&amp; git commit -m &quot;Initial PickNest&quot;
          </div>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">firestore.rules</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'bn'
                ? 'প্রকাশের আগে রোলগুলো Firebase Rules Playground-এ যাচাই করে নিন।'
                : 'Review and test these rules in Firebase Rules Playground before production launch.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyRules}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? t.adminCopiedRules : t.adminCopyRules}</span>
          </button>
        </div>
        <pre className="p-6 text-xs leading-relaxed font-mono text-slate-800 bg-slate-50/40 overflow-x-auto max-h-[420px]">
          {rulesContent}
        </pre>
      </section>
    </div>
  );
}
