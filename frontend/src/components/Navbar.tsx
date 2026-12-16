import Link from "next/link";
import { TrendingUp } from "lucide-react";

interface NavbarProps {
  badgeText?: string;
}

export function Navbar({
  badgeText = "Compound Return Calculator",
}: NavbarProps) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 hover:opacity-90 transition-opacity"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200/70">
              <TrendingUp className="w-4 h-4" />
            </span>
            <span className="font-bold text-lg tracking-tight truncate">
              DCA Planner &amp; Saver
            </span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
            {badgeText}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-500 whitespace-nowrap">
          No Login Required • Local Saved Plans
        </p>
      </div>
    </header>
  );
}
