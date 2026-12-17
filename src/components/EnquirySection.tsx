import { Check, Copy, MessageCircle } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  formatInr,
  PACKAGE_ADDONS,
  PRICING_PACKAGES,
  STUDIO_WHATSAPP_NUMBER,
} from '../data/studioData';

interface EnquirySectionProps {
  selectedPackageId: string;
  selectedAddonIds: string[];
  onChangePackageId: (id: string) => void;
}

interface SavedEnquiry {
  id: string;
  name: string;
  business: string;
  packageName: string;
  totalInr: number;
  createdAt: string;
}

const STORAGE_KEY = 'orbital_forge_recent_enquiries';

export function EnquirySection({
  selectedPackageId,
  selectedAddonIds,
  onChangePackageId,
}: EnquirySectionProps) {
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [contact, setContact] = useState('');
  const [brief, setBrief] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedBriefText, setSubmittedBriefText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [recentEnquiries, setRecentEnquiries] = useState<SavedEnquiry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedEnquiry[];
        if (Array.isArray(parsed)) setRecentEnquiries(parsed);
      }
    } catch {
      // Ignore invalid localStorage
    }
  }, []);

  const activePackage =
    PRICING_PACKAGES.find((p) => p.id === selectedPackageId) || PRICING_PACKAGES[1];
  const activeAddons = PACKAGE_ADDONS.filter((a) => selectedAddonIds.includes(a.id));
  const totalInr =
    activePackage.priceInr + activeAddons.reduce((sum, a) => sum + a.priceInr, 0);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (business.trim().length < 2) next.business = 'Please enter your company or project name.';
    const trimmedContact = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const isPhone = /^[+]?[\d\s()-]{8,18}$/.test(trimmedContact);
    if (!isEmail && !isPhone) {
      next.contact = 'Enter a valid WhatsApp phone number or email address.';
    }
    if (brief.trim().length < 10) {
      next.brief = 'Share a short 1–2 sentence overview of what you want to launch.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildWhatsappSummary = () => {
    const addonLine =
      activeAddons.length > 0
        ? activeAddons.map((a) => `${a.label} (+${formatInr(a.priceInr)})`).join(', ')
        : 'None';

    return [
      `Hello Orbital Forge, I would like to enquire about a website build.`,
      `Name: ${name.trim()}`,
      `Business: ${business.trim()}`,
      `Contact: ${contact.trim()}`,
      `Package: ${activePackage.name} (${formatInr(activePackage.priceInr)})`,
      `Add-ons: ${addonLine}`,
      `Estimated Total: ${formatInr(totalInr)}`,
      `Project Brief: ${brief.trim()}`,
    ].join('\n');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const summary = buildWhatsappSummary();
    setSubmittedBriefText(summary);
    setCopied(false);

    const record: SavedEnquiry = {
      id: `${Date.now()}`,
      name: name.trim(),
      business: business.trim(),
      packageName: activePackage.name,
      totalInr,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    const updated = [record, ...recentEnquiries].slice(0, 3);
    setRecentEnquiries(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleCopyBrief = async () => {
    if (!submittedBriefText) return;
    try {
      await navigator.clipboard.writeText(submittedBriefText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = submittedBriefText
    ? `https://wa.me/${STUDIO_WHATSAPP_NUMBER}?text=${encodeURIComponent(submittedBriefText)}`
    : `https://wa.me/${STUDIO_WHATSAPP_NUMBER}`;

  return (
    <section id="enquire" className="relative z-10 py-24 px-6 border-t border-white/10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-amber-400 mb-3">Direct WhatsApp Enquiry</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 mb-4"
            style={{ textWrap: 'balance' }}
          >
            Start your launch brief in under two minutes.
          </h2>
          <p className="text-base text-slate-300 leading-relaxed mb-8">
            Complete the project brief to generate a pre-filled WhatsApp summary with your selected
            INR scope, or copy it directly for your team.
          </p>

          <div className="bg-[#0B1022]/88 border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs text-slate-400">Selected Scope</span>
              <span className="text-xs font-mono text-amber-400">{activePackage.deliveryDays}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-display text-lg font-semibold text-slate-100">
                {activePackage.name}
              </span>
              <span className="font-mono text-xl font-bold text-slate-100 tabular-nums">
                {formatInr(totalInr)}
              </span>
            </div>
            {activeAddons.length > 0 && (
              <p className="text-xs text-slate-400 pt-2 border-t border-white/10">
                Includes: {activeAddons.map((a) => a.label).join(' · ')}
              </p>
            )}
          </div>

          {recentEnquiries.length > 0 && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-xs font-medium text-slate-400 mb-3">Recent Saved Enquiries</p>
              <ul className="space-y-2">
                {recentEnquiries.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between text-xs text-slate-300 bg-[#0B1022]/65 border border-white/10 rounded-lg px-3.5 py-2.5"
                  >
                    <span className="truncate pr-3">
                      {item.business} · {item.packageName}
                    </span>
                    <span className="font-mono text-amber-400 tabular-nums shrink-0">
                      {formatInr(item.totalInr)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-[#0B1022]/92 border border-white/10 rounded-xl p-7 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="enquiry-name" className="block text-xs font-medium text-slate-300 mb-2">
                  Your Name
                </label>
                <input
                  id="enquiry-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-100 bg-[#050814] border border-white/15 focus:border-amber-500 rounded-lg focus:outline-none"
                />
                {errors.name && <p className="text-xs text-rose-400 mt-1.5">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="enquiry-business" className="block text-xs font-medium text-slate-300 mb-2">
                  Business or Brand Name
                </label>
                <input
                  id="enquiry-business"
                  type="text"
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  placeholder="Helios Precision Pvt Ltd"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-100 bg-[#050814] border border-white/15 focus:border-amber-500 rounded-lg focus:outline-none"
                />
                {errors.business && (
                  <p className="text-xs text-rose-400 mt-1.5">{errors.business}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="enquiry-contact" className="block text-xs font-medium text-slate-300 mb-2">
                  WhatsApp Number or Email
                </label>
                <input
                  id="enquiry-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-100 bg-[#050814] border border-white/15 focus:border-amber-500 rounded-lg focus:outline-none"
                />
                {errors.contact && (
                  <p className="text-xs text-rose-400 mt-1.5">{errors.contact}</p>
                )}
              </div>

              <div>
                <label htmlFor="enquiry-package" className="block text-xs font-medium text-slate-300 mb-2">
                  Website Package
                </label>
                <select
                  id="enquiry-package"
                  value={selectedPackageId}
                  onChange={(e) => onChangePackageId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-slate-100 bg-[#050814] border border-white/15 focus:border-amber-500 rounded-lg focus:outline-none"
                >
                  {PRICING_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} ({formatInr(pkg.priceInr)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="enquiry-brief" className="block text-xs font-medium text-slate-300 mb-2">
                Project Goals &amp; Timeline
              </label>
              <textarea
                id="enquiry-brief"
                rows={4}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Tell us about your products, target audience, and any 3D features or launch dates."
                className="w-full px-3.5 py-2.5 text-sm text-slate-100 bg-[#050814] border border-white/15 focus:border-amber-500 rounded-lg focus:outline-none"
              />
              {errors.brief && <p className="text-xs text-rose-400 mt-1.5">{errors.brief}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 text-sm font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors cursor-pointer"
            >
              Prepare WhatsApp Enquiry
            </button>
          </form>

          {submittedBriefText && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Enquiry brief ready</span>
                </p>
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-amber-300 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy Brief'}</span>
                </button>
              </div>

              <pre className="text-xs font-mono text-slate-300 bg-[#050814] border border-white/10 rounded-lg p-4 whitespace-pre-wrap mb-4">
                {submittedBriefText}
              </pre>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
