/**
 * Page content that is unique to each service. Every service page is built
 * from its own text here (no shared sentences with the name swapped in), and
 * the page layout depends on the service's kind.
 */
export type ServiceKind = "planning" | "build" | "repair" | "finish";

export type Showcase =
  /** planning: what the customer receives */
  | { type: "deliverables"; heading: string; items: { title: string; detail: string }[] }
  /** build: choices to settle before work starts */
  | { type: "decisions"; heading: string; items: { title: string; detail: string }[] }
  /** repair: symptoms a homeowner notices, and what they usually mean */
  | { type: "signs"; heading: string; items: { sign: string; meaning: string }[] }
  /** finish: materials or options compared */
  | {
      type: "options";
      heading: string;
      columns: [string, string, string];
      items: { name: string; goodFor: string; watchOut: string }[];
    };

export interface ServiceDetail {
  kind: ServiceKind;
  /** Unique <title>; the layout adds " | Maa Kali Hardware". */
  seoTitle: string;
  /** One or two answer-first sentences, also the meta description (≤155 chars). */
  lead: string;
  showcase: Showcase;
  /** Something specific to building in Bhaktapur / the Kathmandu Valley. */
  localNote: { heading: string; body: string };
  faqs: { q: string; a: string }[];
  /** Hand-picked related service ids. */
  related: string[];
  cta: { heading: string; button: string };
}
