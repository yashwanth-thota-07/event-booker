import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";
import { clearSession, getCurrentSeller } from "@/lib/auth";

interface SellerShellProps {
  children?: ReactNode;
}

const NAV_LINKS = [
  { to: "/seller/dashboard", label: "Dashboard" },
  { to: "/seller/create-event", label: "Create Event" },
  { to: "/seller/my-events", label: "My Events" },
];

export function SellerShell({ children }: SellerShellProps) {
  const navigate = useNavigate();
  const seller = getCurrentSeller();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleLogout = () => {
    clearSession();
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <div className="relative flex min-h-svh w-full flex-col bg-[#121212]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-48 w-full max-w-6xl -translate-x-1/2 bg-[radial-gradient(35%_128px_at_50%_0%,rgba(255,255,255,0.08),transparent)]" />
        <div className="absolute left-1/2 top-0 h-px w-1/3 -translate-x-1/2 rounded-full bg-white/20 blur" />
      </div>

      <nav className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#121212]/80 backdrop-blur">
        <div className="relative flex w-full items-center justify-between gap-4 px-6 py-3 lg:px-12">
          <div className="flex items-center gap-6 lg:gap-8">
            <Link to="/seller/dashboard" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/10">
                <img src="/logo.png" alt="EventHub" className="h-full w-full object-contain" />
              </div>
              <span className="text-lg font-semibold text-white">EventHub</span>
            </Link>
          </div>

          <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-30">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-5 py-2.5 text-base font-medium transition ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-xs font-semibold text-white">
                {seller ? seller.companyName.charAt(0).toUpperCase() : "?"}
              </div>
              <span className="hidden sm:inline">
                {seller ? seller.companyName : "Account"}
              </span>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1a] shadow-2xl">
                <div className="border-b border-white/10 px-4 py-3">
                  <div className="text-sm font-semibold text-white">{seller?.companyName}</div>
                  <div className="mt-0.5 truncate text-xs text-gray-400">{seller?.emailID}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-400 transition hover:bg-white/5"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="relative z-10 flex w-full flex-1 flex-col px-6 py-8 lg:px-12 lg:py-12">
        {children}
      </main>
    </div>
  );
}