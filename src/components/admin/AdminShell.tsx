"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ExternalLink, FileText, Home, LogOut, Mail, Menu, Package, PenTool, Plus, Users, X } from "react-feather";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: Home, match: (p: string) => p === "/admin" },
  { href: "/admin/bills", label: "Bills", icon: FileText, match: (p: string) => p.startsWith("/admin/bills") },
  { href: "/admin/customers", label: "Customers", icon: Users, match: (p: string) => p.startsWith("/admin/customers") },
  {
    href: "/admin/product",
    label: "Products & stock",
    icon: Package,
    match: (p: string) => /^\/admin\/(product|addproduct|editproduct)/.test(p),
  },
  { href: "/admin/blog", label: "Blog", icon: PenTool, match: (p: string) => /^\/admin\/(blog|addblog|editblog)/.test(p) },
  { href: "/admin/messages", label: "Messages", icon: Mail, match: (p: string) => p.startsWith("/admin/messages") },
];

/** Admin layout: sidebar navigation, mobile menu and logout. Hidden when printing. */
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const logout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const nav = (
    <nav className="flex flex-col h-full">
      <Link href="/admin" className="flex items-center gap-3 px-5 h-[68px] border-b border-white/10">
        <span className="w-8 h-8 bg-mint flex items-center justify-center text-ink font-black [clip-path:polygon(0_0,100%_0,100%_72%,72%_100%,0_100%)]">
          M
        </span>
        <span className="leading-tight">
          <span className="block text-white font-extrabold text-[15px]">Maa Kali</span>
          <span className="block text-white/50 font-accent text-[10px] tracking-[.18em]">ADMIN</span>
        </span>
      </Link>
      <div className="p-4">
        <Link
          href="/admin/bills/new"
          className="flex items-center justify-center gap-2 bg-mint text-ink hover:bg-white font-extrabold text-sm py-2.5 transition-colors"
        >
          <Plus className="h-4 w-4" /> New bill
        </Link>
      </div>
      <ul className="flex-1 px-2 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 text-[14px] font-semibold transition-colors ${
                  active ? "bg-white/12 text-white" : "text-white/65 hover:text-white hover:bg-white/6"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="p-2 border-t border-white/10 space-y-0.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 text-[14px] text-white/65 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" /> View website
        </a>
        <button type="button" onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 text-[14px] text-white/65 hover:text-red-300">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-offwhite lg:pl-[240px] print:pl-0 print:bg-white">
      <aside className="no-print hidden lg:block fixed inset-y-0 left-0 w-[240px] bg-ink z-40">{nav}</aside>

      <header className="no-print lg:hidden sticky top-0 z-40 bg-ink h-14 flex items-center justify-between px-4">
        <Link href="/admin" className="text-white font-extrabold">
          Maa Kali Admin
        </Link>
        <button type="button" onClick={() => setOpen(true)} className="text-white p-2" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>
      {open && (
        <div className="no-print lg:hidden fixed inset-0 z-50">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[260px] bg-ink">
            <button type="button" onClick={() => setOpen(false)} className="absolute top-5 right-4 text-white/70" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}

      <main className="px-4 md:px-8 py-6 md:py-8 max-w-[1400px] print:p-0 print:max-w-none">{children}</main>
    </div>
  );
}
