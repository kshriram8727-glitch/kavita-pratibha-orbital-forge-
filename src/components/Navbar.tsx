export function Navbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-[#050814]/92 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#cosmos"
          className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
        >
          Orbital Forge
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <a
            href="#cosmos"
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Cosmos
          </a>
          <a
            href="#capabilities"
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Capabilities
          </a>
          <a
            href="#work"
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Work
          </a>
          <a
            href="#packages"
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Packages
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#enquire"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Enquire Now
          </a>
        </div>
      </div>
    </header>
  );
}
