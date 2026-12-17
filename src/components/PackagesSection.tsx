import { Check } from 'lucide-react';
import {
  formatInr,
  PACKAGE_ADDONS,
  PRICING_PACKAGES,
  PricingPackage,
} from '../data/studioData';

interface PackagesSectionProps {
  selectedPackageId: string;
  selectedAddonIds: string[];
  onSelectPackage: (pkg: PricingPackage) => void;
  onToggleAddon: (addonId: string) => void;
  onTriggerPulse: () => void;
}

export function PackagesSection({
  selectedPackageId,
  selectedAddonIds,
  onSelectPackage,
  onToggleAddon,
  onTriggerPulse,
}: PackagesSectionProps) {
  const activePackage =
    PRICING_PACKAGES.find((p) => p.id === selectedPackageId) || PRICING_PACKAGES[1];
  const addonsTotal = PACKAGE_ADDONS.filter((a) => selectedAddonIds.includes(a.id)).reduce(
    (sum, a) => sum + a.priceInr,
    0,
  );
  const estimatedTotal = activePackage.priceInr + addonsTotal;

  const handleChoosePackage = (pkg: PricingPackage) => {
    onTriggerPulse();
    onSelectPackage(pkg);
    const el = document.getElementById('enquire');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="packages" className="relative z-10 py-24 px-6 border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium text-amber-400 mb-3">Transparent INR Pricing</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 mb-4"
            style={{ textWrap: 'balance' }}
          >
            Business and 3D website packages with zero hidden retainers.
          </h2>
          <p className="text-base text-slate-300 leading-relaxed">
            Every tier includes responsive design, clean source code handover, and WhatsApp lead
            integration. Select a package and optional add-ons to calculate your estimate.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {PRICING_PACKAGES.map((pkg) => {
            const isSelected = pkg.id === selectedPackageId;
            return (
              <article
                key={pkg.id}
                onMouseEnter={onTriggerPulse}
                className={`rounded-xl p-7 flex flex-col justify-between transition-colors border ${
                  pkg.recommended || isSelected
                    ? 'bg-[#0E152E]/95 border-amber-500/50'
                    : 'bg-[#0B1022]/88 border-white/10 hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-medium text-amber-400">{pkg.tierLabel}</span>
                    <span className="text-xs font-mono text-slate-400">{pkg.deliveryDays}</span>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-slate-50 mb-2">
                    {pkg.name}
                  </h3>

                  <div className="mb-4 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-bold text-slate-50 tabular-nums">
                      {formatInr(pkg.priceInr)}
                    </span>
                    <span className="text-xs text-slate-400">one-time build</span>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed mb-6">{pkg.description}</p>

                  <ul className="space-y-3 mb-8">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleChoosePackage(pkg)}
                  className={`w-full py-3 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                    isSelected || pkg.recommended
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-100 border border-white/10'
                  }`}
                >
                  {isSelected ? 'Selected — Enquire Below' : `Select ${pkg.name}`}
                </button>
              </article>
            );
          })}
        </div>

        {/* Interactive INR Scope Add-On Estimator */}
        <div className="bg-[#0B1022]/92 border border-white/10 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <h3 className="font-display text-lg font-semibold text-slate-100 mb-1">
                Optional Enhancements
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Customize {activePackage.name} with modular additions before sending your WhatsApp
                enquiry.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PACKAGE_ADDONS.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => {
                        onTriggerPulse();
                        onToggleAddon(addon.id);
                      }}
                      aria-pressed={checked}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        checked
                          ? 'bg-amber-500/12 border-amber-500/50 text-slate-100'
                          : 'bg-white/[0.02] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold">{addon.label}</span>
                        <span className="font-mono text-xs text-amber-400 tabular-nums shrink-0">
                          +{formatInr(addon.priceInr)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{addon.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:w-64 lg:border-l lg:border-white/10 lg:pl-7 flex flex-col justify-between shrink-0">
              <div>
                <p className="text-xs text-slate-400 mb-1">Estimated Build Total</p>
                <p className="font-mono text-3xl font-bold text-amber-400 tabular-nums">
                  {formatInr(estimatedTotal)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {activePackage.name} · {activePackage.deliveryDays}
                </p>
              </div>
              <a
                href="#enquire"
                className="mt-4 inline-flex items-center justify-center py-2.5 px-4 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap"
              >
                Continue to WhatsApp Brief
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
