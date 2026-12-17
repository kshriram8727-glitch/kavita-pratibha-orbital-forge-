export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050814]/95 py-12 px-6 pb-28">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-base font-bold text-slate-100">Orbital Forge</p>
          <p className="text-xs text-slate-400 mt-1">
            3D Space Exploration &amp; Web Design Studio · Packages from ₹14,999
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a href="#cosmos" className="hover:text-amber-400 transition-colors">
            Cosmos
          </a>
          <a href="#capabilities" className="hover:text-amber-400 transition-colors">
            Capabilities
          </a>
          <a href="#work" className="hover:text-amber-400 transition-colors">
            Work
          </a>
          <a href="#packages" className="hover:text-amber-400 transition-colors">
            Packages
          </a>
          <a href="#enquire" className="hover:text-amber-400 transition-colors">
            Enquire
          </a>
        </nav>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Orbital Forge Web Studio
        </p>
      </div>
    </footer>
  );
}
