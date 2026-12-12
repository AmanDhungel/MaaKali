import type { Metadata } from "next";
import Link from "next/link";
import { SERVICE_GROUPS, serviceDetails, servicesOfKind } from "@/data/serviceDetails";
import { pageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Home Services in Bhaktapur & Kathmandu Valley",
  description:
    "Plumbers, electricians, house construction, room additions, repairs, painting and modular kitchens in Bhaktapur & the Kathmandu Valley, by our own teams.",
  path: "/services",
});

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
  ],
};

export default function ServicesPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="relative bg-ink text-white overflow-hidden px-[6vw] pt-20 pb-[70px]">
        <div
          className="absolute -top-[30%] -left-[10%] w-[50vw] h-[50vw] rounded-full blur-[70px] opacity-80"
          style={{
            background: "radial-gradient(circle, rgba(28,138,90,.45), transparent 60%)",
            animation: "blobC 22s ease-in-out infinite",
          }}
        />
        <div className="max-w-[1320px] mx-auto relative">
          <div className="font-accent text-xs tracking-[.2em] text-mint mb-4">SERVICES</div>
          <h1 className="font-black tracking-[-.02em] leading-[1] mb-4 text-[clamp(38px,5.5vw,72px)]">
            Skilled hands for
            <br />
            every part of your home.
          </h1>
          <p className="text-white/72 max-w-[620px] text-[17px]">
            Beyond the counter, Maa Kali provides complete home-improvement
            services in Nepal — delivered by experienced, reliable teams using
            genuine materials.
          </p>
        </div>
      </section>

      {/* Grouped by stage of the project, so visitors find the right
          service faster than in one long grid. */}
      <div className="bg-offwhite px-[6vw] pt-16 pb-[110px]">
        <div className="max-w-[1320px] mx-auto space-y-16">
          {SERVICE_GROUPS.map((group, gi) => (
            <section key={group.kind} aria-labelledby={`group-${group.kind}`}>
              <div className="flex flex-wrap items-end justify-between gap-3 mb-6 border-b border-border-light pb-4">
                <div>
                  <div className="font-accent text-xs tracking-[.16em] text-forest mb-1.5">
                    {String(gi + 1).padStart(2, "0")}
                  </div>
                  <h2 id={`group-${group.kind}`} className="text-[26px] md:text-[30px] font-black leading-tight">
                    {group.title}
                  </h2>
                </div>
                <p className="text-body-muted max-w-[460px] text-[15px]">{group.intro}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {servicesOfKind(group.kind).map((s) => (
                  <Link
                      key={s.id}
                      href={`/services/${s.id}`}
                      className="flex gap-4 h-full bg-white border border-border-light hover:border-forest p-6 transition-colors"
                    >
                      <span className="text-[28px] shrink-0" aria-hidden="true">
                        {s.icon}
                      </span>
                      <span>
                        <span className="block text-[18px] font-extrabold mb-1.5">{s.name}</span>
                        <span className="block text-[14px] leading-relaxed text-body-muted">
                          {serviceDetails[s.id].lead}
                        </span>
                      </span>
                    </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
