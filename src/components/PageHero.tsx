import type { ReactNode } from "react";

/** Dark header band with the page's single H1, matching the services pages. */
export default function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="bg-ink text-white px-[6vw] pt-20 pb-16">
      <div className="max-w-[1100px] mx-auto">
        <div className="font-accent text-xs tracking-[.2em] text-mint mb-4">{eyebrow}</div>
        <h1 className="font-black tracking-[-.02em] leading-[1.02] mb-4 text-[clamp(34px,5vw,60px)]">
          {title}
        </h1>
        {children && (
          <div className="text-white/72 max-w-[700px] text-[17px] leading-relaxed">{children}</div>
        )}
      </div>
    </section>
  );
}
