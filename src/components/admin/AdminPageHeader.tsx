import Link from "next/link";
import { ReactNode } from "react";

interface AdminPageHeaderProps {
  eyebrow: string;
  title: string;
  action?: { label: string; href: string; icon?: ReactNode };
}

export default function AdminPageHeader({ eyebrow, title, action }: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 flex-wrap no-print">
      <div>
        <div className="font-accent text-[11px] tracking-[.2em] text-forest mb-2">
          {eyebrow}
        </div>
        <h1 className="text-[24px] md:text-[28px] font-black tracking-[-.01em] text-ink">
          {title}
        </h1>
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex items-center gap-2 bg-forest hover:bg-mint hover:text-ink text-white font-bold text-sm px-5 py-3 transition-colors"
        >
          {action.icon}
          {action.label}
        </Link>
      )}
    </div>
  );
}
