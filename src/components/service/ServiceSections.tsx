import Link from "next/link";
import type { Service } from "@/data/services";
import { services } from "@/data/services";
import {
  SERVICE_GROUPS,
  serviceDetails,
  type ServiceDetail,
  type Showcase,
} from "@/data/serviceDetails";
import { BUSINESS } from "@/lib/seo";

type Props = { service: Service; detail: ServiceDetail };

const groupTitle = (detail: ServiceDetail) =>
  SERVICE_GROUPS.find((g) => g.kind === detail.kind)?.title ?? "Services";

/* ------------------------------------------------------------------ hero */

export function ServiceHero({
  service,
  detail,
  productCategory,
}: Props & { productCategory?: string }) {
  const light = detail.kind === "finish";
  const shell = {
    planning:
      "bg-ink-2 text-white [background-image:linear-gradient(rgba(127,209,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(127,209,255,.08)_1px,transparent_1px)] [background-size:40px_40px]",
    build: "bg-ink text-white",
    repair: "bg-forest text-white",
    finish: "bg-offwhite text-ink border-b border-border-light",
  }[detail.kind];
  const muted = light ? "text-body-muted" : "text-white/75";
  const crumb = light ? "text-forest" : detail.kind === "repair" ? "text-white underline" : "text-mint";
  const secondary = light
    ? "border border-ink/20 hover:border-forest text-ink"
    : "border border-white/30 hover:border-mint text-white";

  return (
    <section className={`relative overflow-hidden px-[6vw] pt-16 pb-16 md:pt-20 md:pb-20 ${shell}`}>
      {detail.kind === "build" && (
        <div
          className="absolute -top-[30%] -right-[10%] w-[45vw] h-[45vw] rounded-full blur-[70px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(47,190,126,.35), transparent 60%)" }}
        />
      )}
      <div className="max-w-[1200px] mx-auto relative grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 items-center">
        <div>
          <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-2 font-accent text-xs tracking-[.08em] mb-6 ${muted}`}>
            <Link href="/services" className={`${crumb} hover:underline`}>
              SERVICES
            </Link>
            <span>/</span>
            <span>{groupTitle(detail).toUpperCase()}</span>
          </nav>
          <h1 className="font-black tracking-[-.02em] leading-[1.02] mb-5 text-[clamp(34px,5vw,60px)] max-w-[820px]">
            {service.name}
          </h1>
          <p className={`max-w-[680px] leading-relaxed text-[clamp(16px,1.6vw,19px)] ${muted}`}>
            {detail.lead}
          </p>
          <div className="flex gap-3 flex-wrap mt-8">
            {detail.kind === "repair" ? (
              <>
                <a
                  href={`tel:${BUSINESS.telephone}`}
                  className="bg-white text-forest hover:bg-mint hover:text-ink font-extrabold text-[15px] px-7 py-[15px] transition-colors"
                >
                  Call {BUSINESS.telephoneDisplay}
                </a>
                <Link href="/contact" className={`font-bold text-[15px] px-7 py-[15px] transition-colors ${secondary}`}>
                  {detail.cta.button}
                </Link>
              </>
            ) : (
              <Link
                href="/contact"
                className={`font-bold text-[15px] px-7 py-[15px] transition-colors ${
                  light ? "bg-ink text-white hover:bg-forest" : "bg-mint text-ink hover:bg-white"
                }`}
              >
                {detail.cta.button}
              </Link>
            )}
            {productCategory && (
              <Link
                href={`/product?category=${encodeURIComponent(productCategory)}`}
                className={`font-bold text-[15px] px-7 py-[15px] transition-colors ${secondary}`}
              >
                Shop {productCategory} products
              </Link>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className={`hidden lg:flex w-[180px] h-[180px] items-center justify-center text-[84px] ${
            light ? "bg-white border border-border-light" : "bg-white/10 border border-white/15"
          }`}
        >
          {service.icon}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- showcase */

export function ShowcaseBlock({ showcase }: { showcase: Showcase }) {
  switch (showcase.type) {
    case "deliverables":
      return (
        <div>
          <h2 className="text-[26px] md:text-[30px] font-black leading-tight mb-6">{showcase.heading}</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {showcase.items.map((item, i) => (
              <li key={item.title} className="bg-white border border-border-light p-6">
                <span className="font-accent text-xs text-forest">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[18px] font-extrabold mt-2 mb-1.5">{item.title}</h3>
                <p className="text-body-muted text-[15px] leading-relaxed">{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      );
    case "decisions":
      return (
        <div>
          <h2 className="text-[26px] md:text-[30px] font-black leading-tight mb-6">{showcase.heading}</h2>
          <dl className="space-y-5">
            {showcase.items.map((item) => (
              <div key={item.title} className="border-l-4 border-forest pl-5">
                <dt className="text-[18px] font-extrabold mb-1">{item.title}</dt>
                <dd className="text-body-muted text-[15px] leading-relaxed">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "signs":
      return (
        <div>
          <h2 className="text-[26px] md:text-[30px] font-black leading-tight mb-6">{showcase.heading}</h2>
          <div className="border border-border-light bg-white divide-y divide-border-light">
            <div className="hidden md:grid grid-cols-[1fr_1.3fr] gap-6 px-6 py-3 bg-offwhite font-accent text-[11px] tracking-[.1em] text-body-muted">
              <span>YOU NOTICE</span>
              <span>WHAT IT USUALLY MEANS</span>
            </div>
            {showcase.items.map((item) => (
              <div key={item.sign} className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr] gap-1.5 md:gap-6 px-6 py-5">
                <p className="font-extrabold text-ink">{item.sign}</p>
                <p className="text-body-muted text-[15px] leading-relaxed">{item.meaning}</p>
              </div>
            ))}
          </div>
        </div>
      );
    case "options":
      return (
        <div>
          <h2 className="text-[26px] md:text-[30px] font-black leading-tight mb-6">{showcase.heading}</h2>
          <div className="overflow-x-auto border border-border-light bg-white">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="bg-ink text-white">
                <tr>
                  {showcase.columns.map((c) => (
                    <th key={c} scope="col" className="px-5 py-3 font-bold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {showcase.items.map((item) => (
                  <tr key={item.name}>
                    <th scope="row" className="px-5 py-4 font-extrabold text-ink align-top">
                      {item.name}
                    </th>
                    <td className="px-5 py-4 text-body-muted align-top">{item.goodFor}</td>
                    <td className="px-5 py-4 text-body-muted align-top">{item.watchOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
  }
}

/* --------------------------------------------------------------- process */

/** Vertical numbered timeline (planning services). */
export function ProcessTimeline({ service }: { service: Service }) {
  return (
    <section className="bg-white px-[6vw] py-20">
      <div className="max-w-[900px] mx-auto">
        <h2 className="text-[26px] md:text-[30px] font-black mb-10">How it works</h2>
        <ol className="relative border-l-2 border-forest/30 ml-4 space-y-9">
          {service.process.map((p) => (
            <li key={p.step} className="pl-8 relative">
              <span className="absolute -left-[19px] top-0 w-9 h-9 bg-forest text-white font-black text-sm flex items-center justify-center">
                {p.step}
              </span>
              <h3 className="text-[19px] font-extrabold mb-1.5">{p.t}</h3>
              <p className="text-body-muted leading-relaxed">{p.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Dark band of construction stages (building services). */
export function ProcessStages({ service }: { service: Service }) {
  return (
    <section className="bg-ink-2 text-white px-[6vw] py-20">
      <div className="max-w-[1200px] mx-auto">
        <h2 className="font-black tracking-[-.02em] text-[clamp(26px,3vw,38px)] mb-12">
          From first meeting to handover
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {service.process.map((p) => (
            <div key={p.step} className="border-t border-white/20 pt-5">
              <div className="text-mint font-black text-[40px] leading-none mb-4">{p.step}</div>
              <h3 className="text-[19px] font-extrabold mb-2">{p.t}</h3>
              <p className="text-white/66 text-sm leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Compact numbered steps (repair and finishing services). */
export function ProcessCompact({ service, heading }: { service: Service; heading: string }) {
  return (
    <div>
      <h2 className="text-[22px] font-black mb-5">{heading}</h2>
      <ol className="space-y-4">
        {service.process.map((p) => (
          <li key={p.step} className="flex gap-4">
            <span className="font-accent text-forest text-sm pt-0.5 w-6 shrink-0">{p.step}</span>
            <p className="text-body-muted leading-relaxed">
              <strong className="text-ink">{p.t}.</strong> {p.d}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ----------------------------------------------------------- scope, note */

export function ScopeList({ service, heading }: { service: Service; heading: string }) {
  return (
    <div>
      <h2 className="text-[22px] font-black mb-5">{heading}</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        {service.scope.map((s) => (
          <li key={s} className="flex gap-2.5 text-[15.5px]">
            <span className="text-forest font-black">✓</span>
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LocalNote({ detail }: { detail: ServiceDetail }) {
  return (
    <aside className="bg-white border-l-4 border-mint border-y border-r border-border-light p-7">
      <div className="font-accent text-[11px] tracking-[.14em] text-forest mb-2">
        LOCAL NOTE · KATHMANDU VALLEY
      </div>
      <h2 className="text-[21px] font-black mb-3">{detail.localNote.heading}</h2>
      <p className="text-body-muted leading-relaxed">{detail.localNote.body}</p>
    </aside>
  );
}

/* ------------------------------------------------------------------- faq */

export function ServiceFaq({ service, detail }: Props) {
  return (
    <section className="bg-white px-[6vw] py-20 border-t border-border-light">
      <div className="max-w-[860px] mx-auto">
        <h2 className="font-black tracking-[-.02em] mb-8 text-[clamp(24px,2.8vw,34px)]">
          {service.name}: common questions
        </h2>
        <div className="divide-y divide-border-light border-y border-border-light">
          {detail.faqs.map((f, i) => (
            <details key={f.q} className="group py-5" open={i === 0}>
              <summary className="flex justify-between gap-4 cursor-pointer list-none text-[18px] font-extrabold">
                <h3>{f.q}</h3>
                <span className="text-forest text-2xl leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-body-muted leading-relaxed text-[15.5px] mt-3">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- related and cta */

export function RelatedServices({ detail }: { detail: ServiceDetail }) {
  const related = detail.related
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is Service => Boolean(s));
  return (
    <section className="bg-offwhite px-[6vw] py-16">
      <div className="max-w-[1200px] mx-auto">
        <h2 className="text-[22px] font-black mb-6">Often needed together</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {related.map((s) => (
            <Link
              key={s.id}
              href={`/services/${s.id}`}
              className="bg-white border border-border-light hover:border-forest p-6 transition-colors"
            >
              <span className="text-[26px]" aria-hidden="true">
                {s.icon}
              </span>
              <h3 className="text-[17px] font-extrabold mt-2 mb-1">{s.name}</h3>
              <p className="text-body-muted text-sm leading-relaxed">{serviceDetails[s.id].lead}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceCta({ detail }: { detail: ServiceDetail }) {
  const band = {
    planning: "bg-ink-2",
    build: "bg-forest",
    repair: "bg-ink",
    finish: "bg-forest",
  }[detail.kind];
  return (
    <section className={`${band} text-white px-[6vw] py-16`}>
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-8 flex-wrap">
        <div>
          <h2 className="font-black tracking-[-.02em] leading-[1.05] mb-2 text-[clamp(24px,3vw,36px)]">
            {detail.cta.heading}
          </h2>
          <p className="text-white/80">
            Free, itemised quote, usually the same day. Or call{" "}
            <a href={`tel:${BUSINESS.telephone}`} className="font-bold underline">
              {BUSINESS.telephoneDisplay}
            </a>
            .
          </p>
        </div>
        <Link
          href="/contact"
          className="bg-white text-ink hover:bg-mint font-extrabold px-8 py-4 whitespace-nowrap transition-colors"
        >
          {detail.cta.button}
        </Link>
      </div>
    </section>
  );
}
