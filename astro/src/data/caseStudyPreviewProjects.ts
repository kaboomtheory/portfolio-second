/**
 * Draft case studies that do not exist in Sanity yet, shown on preview
 * deployments only (same switch as caseStudyCopyPreview).
 *
 * Copy comes from Bryan's own Basecamp threads for each client. Anything only
 * he can confirm is in [brackets]. Once he approves, create each entry as a
 * Sanity `project` document (with screenshots), then delete this file.
 */
import type { Quote, SanityProjectItem, TextSection } from '~/types/project'

let keyCount = 0
const text = (heading: string, ...paragraphs: string[]): TextSection => ({
  _type: 'textSection',
  _key: `preview-${++keyCount}`,
  heading,
  body: paragraphs.join('\n\n'),
})

const quote = (body: string, author: string, role: string): Quote => ({
  _type: 'quote',
  _key: `preview-${++keyCount}`,
  quote: body,
  author,
  role,
})

const project = (
  slug: string,
  fields: Omit<SanityProjectItem, '_id' | '_type' | 'slug'>,
): SanityProjectItem => ({
  _id: `preview-${slug}`,
  _type: 'project',
  slug: { _type: 'slug', current: slug },
  ...fields,
})

const DEO_CLIENT = 'Citrus Studios · LA County DEO'

export const caseStudyPreviewProjects: SanityProjectItem[] = [
  project('moogega-cooper-website', {
    name: 'Dr. Moogega Cooper Website',
    order: 1.5,
    client: DEO_CLIENT,
    role: 'Designer & Project Manager',
    projectUrl: 'https://moogega.com',
    tags: ['Web Design', 'UX', 'WordPress'],
    summary:
      'A new speaker website for planetary protection scientist Dr. Moogega Cooper, moved off Wix and rebuilt on WordPress.',
    sections: [
      text(
        'The brief',
        'Dr. Moogega Cooper, or Dr. Moo, is a planetary protection scientist who speaks to schools, companies and events. She came to Citrus Studios with a site on Wix through the LA County DEO program, which funded marketing, branding, websites and photography for 29 Altadena small businesses after the 2025 wildfire.',
        '[What she needed the new site to do, in your words.]',
      ),
      text(
        'What I did',
        'I designed the site concept and walked her through it, turned it into a clickable mockup so she could review every page, gathered her content, and worked with our developer to build and launch it on WordPress.',
      ),
      text(
        'Key decisions',
        "Move off Wix. Once we were cleared to offer website creation, I recommended rebuilding on WordPress so we could deliver sooner, fully optimize the site and work without Wix's limits. She duplicated her old site first, so nothing was lost.",
        'Build the site around booking her. The pages answer what an organizer needs to know: the audiences she speaks to, her talk topics, her talks and media, and a press kit with photos and bios.',
        'Write the FAQ for search and AI. I asked her for the questions she hears most, so the FAQ helps potential clients and the site shows up better in search and AI answers.',
        'Keep her employer out of the pitch. She asked to drop NASA JPL from the opening line, so it never looks like she uses her position to find personal business.',
        'Let the praise stand without names. Organizers had sent her great feedback but had not given permission to be named, so the testimonials run as quotes with general sources like "University event planner".',
        'Launch first, add the blog later. The draft blog posts were turned off for launch and kept ready for when she writes her own.',
      ),
      text('What I took from it', '[Your takeaway.]'),
      quote(
        'You always steer me in the best direction and I agree with this path forward.',
        'Dr. Moogega Cooper',
        'Moogega LLC',
      ),
      quote(
        'This whole process has been such a blast with all of the teams working their hardest to make some extremely cool products!!',
        'Dr. Moogega Cooper',
        'Moogega LLC',
      ),
    ],
  }),

  project('always-prosper-website', {
    name: 'Always Prosper Website',
    order: 1.5,
    client: DEO_CLIENT,
    role: 'Designer & Project Manager',
    projectUrl: 'https://alwaysprosper.co',
    tags: ['Web Design', 'Ecommerce', 'Shopify'],
    summary:
      'A Shopify store for Always Prosper that keeps the personality of their old Wix site.',
    sections: [
      text(
        'The brief',
        'Always Prosper is a Los Angeles streetwear brand that joined the LA County DEO Marketing Lab+ program with a store on Wix. Their site had a creative feel the team cared about, and they wanted room to grow into features like bundle pricing.',
        '[Anything else they asked for.]',
      ),
      text(
        'What I did',
        'I designed a new site, shared it as a live mockup, laid out the platform options, and took the store through revisions to launch on Shopify.',
      ),
      text(
        'Key decisions',
        'Lay out the platform options. With the mockup I explained what WordPress with WooCommerce would take, including hosting and plugin costs, and that staying on Wix was still an option. The team chose Shopify.',
        'Keep the personality of the old site. They liked the new direction but wanted more of their current site in it, so the progress bar, the sticky header with the logo and other details came back, and "Take Risk, Always Prosper" moved to the LED font.',
        'Make the cart do some selling. A free gift bar in the header tracks the cart toward the next reward: stickers at $75, a keychain at $100 and free shipping at $150.',
        'Sell the drop as a set. A Collection Bundle puts all four pieces of the drop at one price, the bundle pricing they asked for at the start.',
        'Skip what the header already does. Their notes asked for a branded shop button, but the header already had a shop dropdown, so I checked with them before adding another path to the same place.',
        'Hand over a store they own. I wrote up the launch steps so the store transfers to their own Shopify account and the domain they keep at Wix points to the new site, with billing and ownership staying with them.',
      ),
      text('What I took from it', '[Your takeaway.]'),
      quote(
        "Appreciate you guys and the work you're putting into this.",
        'Frank Guzman',
        'Always Prosper',
      ),
    ],
  }),

  project('education-spectrum-website', {
    name: 'Education Spectrum Website',
    order: 1.5,
    client: DEO_CLIENT,
    role: 'Designer & Project Manager',
    projectUrl: 'https://edspec.org',
    tags: ['Web Design', 'Branding', 'WordPress'],
    summary:
      'New branding and a WordPress website for Education Spectrum, a provider serving families through three Los Angeles regional centers.',
    sections: [
      text(
        'The brief',
        'Education Spectrum, based in Altadena, is a vendored provider serving individuals and families through the San Gabriel/Pomona, Eastern Los Angeles and Frank D. Lanterman regional centers. They were one of the 29 Altadena small businesses in the LA County DEO program after the 2025 wildfire. [What they needed.]',
      ),
      text(
        'What I did',
        'I designed their branding, with final logos, a brand guide and Canva templates for business cards, info cards, Facebook covers and event posts, and designed the website, which our team built on WordPress.',
      ),
      text(
        'Key decisions',
        'Show the structure before the words. The first live mockup demonstrated the branding, sitemap and layout with copy still open, so the team could react to how the site worked before anyone finished the text.',
        'Make the site theirs to run. I wrote a WordPress tutorial with short videos at the top of each section, so their staff could learn to update the site and bring questions to our next meeting.',
        'Give them templates, not just files. The brand went out as editable Canva templates, so the team can make business cards, social posts and event announcements in the new look on their own.',
      ),
      text('What I took from it', '[Your takeaway.]'),
      quote('I love them!', 'Cathy Gott', 'President, Education Spectrum'),
    ],
  }),

  project('citrus-studios-website', {
    name: 'Citrus Studios Website',
    order: 1.5,
    client: 'Citrus Studios',
    role: 'Designer & Project Manager',
    projectUrl: 'https://citrusstudios.com',
    tags: ['Web Design', 'Branding', 'Sanity'],
    summary: 'A redesign of the Citrus Studios website, built on Sanity. [One line on the goal.]',
    sections: [
      text(
        'The brief',
        'Citrus Studios is the Los Angeles agency I design for. [Why the site needed a redesign.]',
      ),
      text(
        'What I did',
        'I designed the new site. After the direction was chosen, I went through the sitemap to decide which pages stay and which go, and what content needs to be updated, removed or reworded. The new site runs on Sanity.',
      ),
      text(
        'Key decisions',
        'Audit the sitemap before the pages. Going page by page to decide what to keep, cut or rewrite meant the new design was not carrying old content forward.',
        'Lead with proof. The home page opens with 1000+ partnerships and a 4.99/5 average client rating, and the LA County DEO work sits in the first row of projects.',
        'Question the pricing page. Feedback was that it made Citrus look too expensive. [What you decided.]',
        'Make the small things consistent. Every page got the same link casing, clear Home and Contact links, and a "See More" link into the projects.',
      ),
      text('What I took from it', '[Your takeaway.]'),
    ],
  }),
]

/**
 * Screenshots of the live sites (desktop at 1486px wide, phone at 375px),
 * served from /public until they move into Sanity with the rest of the entry.
 */
interface PreviewImage {
  src: string
  alt: string
}

const shots = (prefix: string, name: string, phone = true): PreviewImage[] => [
  { src: `/case-study-previews/${prefix}-desktop-1.webp`, alt: `${name} home page on desktop` },
  { src: `/case-study-previews/${prefix}-desktop-2.webp`, alt: `${name} website section on desktop` },
  { src: `/case-study-previews/${prefix}-desktop-3.webp`, alt: `${name} website section on desktop` },
  ...(phone ? [{ src: `/case-study-previews/${prefix}-phone.webp`, alt: `${name} website on a phone, three screens` }] : []),
]

export const caseStudyPreviewImages: Record<string, PreviewImage[]> = {
  'moogega-cooper-website': shots('moo', 'Dr. Moogega Cooper'),
  'always-prosper-website': shots('ap', 'Always Prosper'),
  'education-spectrum-website': shots('es', 'Education Spectrum'),
  'citrus-studios-website': shots('citrus', 'Citrus Studios'),
}

/** Card thumbnails (16:10): the live site in a browser window and on a phone. */
export const caseStudyPreviewThumbs: Record<string, string> = {
  'moogega-cooper-website': '/case-study-previews/moo-thumb.webp',
  'always-prosper-website': '/case-study-previews/ap-thumb.webp',
  'education-spectrum-website': '/case-study-previews/es-thumb.webp',
  'citrus-studios-website': '/case-study-previews/citrus-thumb.webp',
}
