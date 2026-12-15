/**
 * Everything that identifies the product lives here, so renaming it, moving it
 * to another domain, or changing the contact link is a single-file change.
 * Metadata, structured data, the navbar, the footer and the emails all read
 * from this object rather than hardcoding a name, a URL, or a colour.
 *
 * The legal pages take the domain from here too, but their sentences carry
 * legal meaning, so the product name in them is edited as prose.
 */

/**
 * Set through SITE_URL, which is required. next.config.ts imports this file,
 * so a missing value fails the build, and inlines it into the client bundle.
 */
const url = process.env.SITE_URL?.replace(/\/+$/, "");
if (!url) {
  throw new Error(
    "SITE_URL is not set. Set it to the site's public origin, e.g. https://example.com"
  );
}

export const site = {
  name: "ExamKlaar",
  /** Used in <title> templates and as the marketing headline suffix. */
  tagline: "Practice for Your Dutch Inburgering Exam",
  /** Canonical origin, no trailing slash. Used by metadata, sitemap, robots, and auth. */
  url,
  /** Host of the origin, e.g. examklaar.netlify.app. Used where the site is named in text. */
  host: new URL(url).host,
  /** The public source repository, linked from the footer. */
  repoUrl: "https://github.com/RashadAnsari/examklaar",
  /** Where users ask questions and send requests; there is no support email. */
  issuesUrl: "https://github.com/RashadAnsari/examklaar/issues",
  /** Brand colour, mirrored by --green-900 in globals.css. Emails cannot read CSS variables. */
  brandColor: "#1b6b4a",
} as const;
