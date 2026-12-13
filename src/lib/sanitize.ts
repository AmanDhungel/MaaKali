// Allow-list HTML sanitizer for blog content. Applied when a post is saved
// and again when it is rendered, so a script, event handler or javascript:
// link can never reach a visitor's browser, even if an admin account or
// the rich-text editor is abused.
import sanitizeHtml from "sanitize-html";

const FROALA_BADGE = /<p[^>]*data-f-id="pbf"[^>]*>[\s\S]*?<\/p>/gi;

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "h2", "h3", "h4", "h5", "strong", "b", "em", "i", "u", "s", "del",
    "sup", "sub", "ul", "ol", "li", "a", "img", "figure", "figcaption", "blockquote",
    "hr", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "span",
    "code", "pre", "div",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    th: ["colspan", "rowspan", "scope"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  transformTags: {
    // Links that open a new tab must not give that tab access to this page.
    a: (tagName, attribs) => ({
      tagName,
      attribs:
        attribs.target === "_blank"
          ? { ...attribs, rel: "noopener noreferrer" }
          : attribs,
    }),
  },
};

export function sanitizePostHtml(html: string | null | undefined): string {
  return sanitizeHtml((html ?? "").replace(FROALA_BADGE, ""), OPTIONS).trim();
}
