import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { services, getService, SERVICE_TO_PRODUCT_CATEGORY } from "@/data/services";
import { getServiceDetail } from "@/data/serviceDetails";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { BUSINESS_REF } from "@/components/StructuredData";
import {
  LocalNote,
  ProcessCompact,
  ProcessStages,
  ProcessTimeline,
  RelatedServices,
  ScopeList,
  ServiceCta,
  ServiceFaq,
  ServiceHero,
  ShowcaseBlock,
} from "@/components/service/ServiceSections";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.id }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Service not found" };
  const detail = getServiceDetail(service.id);
  return pageMetadata({
    title: detail.seoTitle,
    description: detail.lead,
    path: `/services/${service.id}`,
  });
}

/** Light content band used between the hero and the FAQ. */
function Band({ tone = "offwhite", children }: { tone?: "offwhite" | "white"; children: ReactNode }) {
  return (
    <section className={`${tone === "white" ? "bg-white" : "bg-offwhite"} px-[6vw] py-20`}>
      <div className="max-w-[1200px] mx-auto">{children}</div>
    </section>
  );
}

const Intro = ({ text }: { text: string }) => (
  <p className="text-body-muted leading-[1.75] text-[16.5px]">{text}</p>
);

export default async function ServiceDetailPage({ params }: Params) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const detail = getServiceDetail(service.id);
  const productCategory = SERVICE_TO_PRODUCT_CATEGORY[service.id];
  const url = `${SITE_URL}/services/${service.id}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: detail.lead,
    serviceType: service.name,
    // Points at the site-wide HardwareStore entity (StructuredData.tsx).
    provider: BUSINESS_REF,
    areaServed: ["Bhaktapur", "Kathmandu", "Lalitpur", "Kathmandu Valley"].map((name) => ({
      "@type": "Place",
      name,
    })),
    url,
  };

  // Questions written for this service only (src/data/serviceDetails).
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: detail.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
      { "@type": "ListItem", position: 3, name: service.name, item: url },
    ],
  };

  // Each kind of service gets its own section order and section designs.
  let body: ReactNode;
  switch (detail.kind) {
    case "planning":
      body = (
        <>
          <Band>
            <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-12 items-start">
              <div className="space-y-8">
                <Intro text={service.intro} />
                <LocalNote detail={detail} />
              </div>
              <ShowcaseBlock showcase={detail.showcase} />
            </div>
          </Band>
          <ProcessTimeline service={service} />
          <Band>
            <ScopeList service={service} heading="Included in this service" />
          </Band>
        </>
      );
      break;
    case "build":
      body = (
        <>
          <Band tone="white">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
              <div className="space-y-8">
                <Intro text={service.intro} />
                <ScopeList service={service} heading="Work covered" />
              </div>
              <ShowcaseBlock showcase={detail.showcase} />
            </div>
          </Band>
          <ProcessStages service={service} />
          <Band>
            <div className="max-w-[860px]">
              <LocalNote detail={detail} />
            </div>
          </Band>
        </>
      );
      break;
    case "repair":
      body = (
        <>
          <Band>
            <ShowcaseBlock showcase={detail.showcase} />
          </Band>
          <Band tone="white">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
              <div className="space-y-8">
                <Intro text={service.intro} />
                <ScopeList service={service} heading="What we fix and install" />
              </div>
              <div className="space-y-10">
                <ProcessCompact service={service} heading="What happens when you call" />
                <LocalNote detail={detail} />
              </div>
            </div>
          </Band>
        </>
      );
      break;
    case "finish":
      body = (
        <>
          <Band tone="white">
            <div className="max-w-[900px] mb-12">
              <Intro text={service.intro} />
            </div>
            <ShowcaseBlock showcase={detail.showcase} />
          </Band>
          <Band>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
              <ScopeList service={service} heading="What we do" />
              <ProcessCompact service={service} heading="How the job runs" />
              <LocalNote detail={detail} />
            </div>
          </Band>
        </>
      );
      break;
  }

  return (
    <div>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <ServiceHero service={service} detail={detail} productCategory={productCategory} />
      {body}
      <ServiceFaq service={service} detail={detail} />
      <RelatedServices detail={detail} />
      <ServiceCta detail={detail} />
    </div>
  );
}
