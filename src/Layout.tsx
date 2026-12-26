import React, { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLogout } from "./useAuth";
import { Toaster } from "sonner";

interface LayoutProps {
  children: ReactNode;
}

const Sidebar: React.FC<{ open: boolean; onNavigate: () => void }> = ({
  open,
  onNavigate,
}) => {
  return (
    <aside
      id="main-navigation"
      className={`${open ? "block" : "hidden"} fixed top-16 bottom-0 left-0 z-40 w-64 max-w-[85vw] md:block bg-slate-900 text-slate-300 overflow-y-auto border-r border-slate-800`}
    >
      <div className="p-4 space-y-6">
        {/* Main Navigation */}
        <div className="space-y-2">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Navigation
          </p>
          <nav className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={onNavigate}
              className="flex min-h-11 items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-800 hover:text-white transition"
            >
              Dashboard
            </Link>
            <Link
              to="/tenants"
              onClick={onNavigate}
              className="flex min-h-11 items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-800 hover:text-white transition"
            >
              Tenants
            </Link>
            <Link
              to="/invoices"
              onClick={onNavigate}
              className="flex min-h-11 items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-800 hover:text-white transition"
            >
              Invoices
            </Link>
            <Link
              to="/settings"
              onClick={onNavigate}
              className="flex min-h-11 items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-800 hover:text-white transition"
            >
              Settings
            </Link>
          </nav>
        </div>

        {/* Admin Section */}
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Admin
          </p>
          <nav className="flex flex-col gap-1">
            <Link
              to="/apartments"
              onClick={onNavigate}
              className="flex min-h-11 items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-800 hover:text-white transition"
            >
              Apartments
            </Link>
            <Link
              to="/users"
              onClick={onNavigate}
              className="flex min-h-11 items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-800 hover:text-white transition"
            >
              Users
            </Link>
          </nav>
        </div>
      </div>
    </aside>
  );
};

const Header: React.FC<{
  menuOpen: boolean;
  onToggleMenu: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
}> = ({ menuOpen, onToggleMenu, menuButtonRef }) => {
  const logout = useLogout();

  return (
    <header className="bg-white border-b border-slate-200 h-16 fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleMenu}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 md:hidden"
        >
          <span aria-hidden="true" className="text-2xl leading-none">
            {menuOpen ? "×" : "☰"}
          </span>
        </button>
        <div className="h-8 w-8 shrink-0 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
          A
        </div>
        <span className="truncate font-bold text-lg text-slate-900">
          APT Billing App
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        {logout.isError && (
          <span
            role="alert"
            className="absolute right-4 top-full rounded bg-white p-2 text-sm text-red-600 shadow-md"
          >
            Unable to log out. Please try again.
          </span>
        )}
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="min-h-11 cursor-pointer text-sm font-medium text-slate-600 hover:text-indigo-600 disabled:opacity-50"
        >
          {logout.isPending ? "Logging out..." : "Logout"}
        </button>
      </div>
    </header>
  );
};

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500">
      <p>&copy; {new Date().getFullYear()} AppShell. All rights reserved.</p>
    </footer>
  );
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      <Header
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        menuButtonRef={menuButtonRef}
      />

      <div className="flex flex-col md:flex-row flex-grow pt-16">
        {menuOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 top-16 z-30 bg-black/50 md:hidden"
          />
        )}
        <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />

        <div className="flex min-w-0 flex-col flex-grow md:pl-64">
          <Toaster position="top-right" richColors />
          <main className="flex-grow p-4 md:p-6 w-full mx-auto">
            {children}
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default Layout;
