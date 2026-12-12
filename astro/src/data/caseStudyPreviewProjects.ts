/**
 * Draft case studies that do not exist in Sanity yet, shown on preview
 * deployments only (same switch as caseStudyCopyPreview).
 *
 * See CLAUDE-HANDOFF.md before moving any drafts into Sanity.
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
      'A WordPress site where event organizers can explore Dr. Moogega Cooper’s talks, find press materials and start a booking inquiry.',
    sections: [
      text(
        'The brief',
        'Dr. Moogega Cooper, or Dr. Moo, is a planetary protection scientist who speaks to schools, companies and events. She came to Citrus Studios with a site on Wix through the LA County DEO program, which funded marketing, branding, websites and photography for 29 Altadena small businesses after the 2025 wildfire.',
        'An organizer needed to decide whether a talk would fit their audience and know how to book her.',
      ),
      text(
        'What I did',
        'I designed the site concept and walked her through it, turned it into a clickable mockup so she could review every page, gathered her content, and worked with our developer to build and launch it on WordPress.',
        'She asked to drop NASA JPL from the opening line, so it never looks like she uses her position to find personal business. The draft blog posts were turned off for launch and kept ready for when she writes her own.',
      ),
      text(
        'Key decisions',
        "Move off Wix. Once we were cleared to offer website creation, I recommended rebuilding on WordPress so we could deliver sooner, fully optimize the site and work without Wix's limits. She duplicated her old site first, so nothing was lost.",
        'Build the site around booking her. The pages answer what an organizer needs to know: the audiences she speaks to, her talk topics, her talks and media, and a press kit with photos and bios.',
        'Answer questions before the inquiry. I asked Dr. Cooper which questions organizers ask most and used those to write the booking FAQ.',
        'Let the praise stand without names. Organizers had sent her great feedback but had not given permission to be named, so the testimonials run as quotes with general sources like "University event planner".',
      ),
      text('What shipped', 'The WordPress site brings her speaking topics, reel, press kit and inquiry form together in one place.'),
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
      'A Shopify store for an LA streetwear label, with collection bundles and a cart that tracks progress toward free gifts.',
    sections: [
      text(
        'The brief',
        'Always Prosper is a Los Angeles streetwear brand that joined the LA County DEO Marketing Lab+ program with a store on Wix. Their site had a creative feel the team cared about, and they wanted room to grow into features like bundle pricing.',
      ),
      text(
        'What I did',
        'I designed a new site, shared it as a live mockup, laid out the platform options, and took the store through revisions to launch on Shopify.',
        'We compared Shopify, WooCommerce and staying on Wix. The team chose Shopify, and I documented the handoff so they could keep control of their store and domain.',
      ),
      text(
        'Key decisions',
        'Keep the personality of the old site. They liked the new direction but wanted more of their current site in it, so the progress bar, the sticky header with the logo and other details came back, and "Take Risk, Always Prosper" moved to the LED font.',
        'Make the cart do some selling. A free gift bar in the header tracks the cart toward the next reward: stickers at $75, a keychain at $100 and free shipping at $150.',
        'Sell the drop as a set. A Collection Bundle puts all four pieces of the drop at one price, the bundle pricing they asked for at the start.',
      ),
      text('What shipped', 'The Shopify launch gave the team a way to sell all four pieces together and show shoppers their progress toward gifts and free shipping.'),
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
        'Education Spectrum, based in Altadena, is a vendored provider serving individuals and families through the San Gabriel/Pomona, Eastern Los Angeles and Frank D. Lanterman regional centers. They were one of the 29 Altadena small businesses in the LA County DEO program after the 2025 wildfire. The team also needed a way to update the site and produce new materials after launch.',
      ),
      text(
        'What I did',
        'I designed their branding, with final logos, a brand guide and Canva templates for business cards, info cards, Facebook covers and event posts, and designed the website, which our team built on WordPress.',
      ),
      text(
        'Key decisions',
        'Show the structure before the words. The first live mockup demonstrated the branding, sitemap and layout with copy still open, so the team could react to how the site worked before anyone finished the text.',
        'Plan for the next update. The News & Notes page groups updates by category. I also recorded short WordPress tutorials so staff could learn to update the site.',
        'Carry the identity across formats. The About page uses a different accent color and icon for each idea. I also delivered editable templates for print and social media.',
      ),
      text('What shipped', 'The team received a WordPress site, a brand guide, editable Canva templates and a video walkthrough for maintaining the site.'),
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
    summary: 'A Sanity redesign that puts Citrus Studios’ client work, services and track record within easy reach.',
    sections: [
      text(
        'The brief',
        'Citrus Studios is the Los Angeles agency I design for. The redesign gave us a chance to review the sitemap and make our work easier to find.',
      ),
      text(
        'What I did',
        'I designed the new site. After the direction was chosen, I went through the sitemap to decide which pages stay and which go, and what content needs to be updated, removed or reworded. The new site runs on Sanity.',
        'Every page got the same link casing, clear Home and Contact links, and a "See More" link into the projects.',
      ),
      text(
        'Key decisions',
        'Audit the sitemap before the pages. Going page by page to decide what to keep, cut or rewrite meant the new design was not carrying old content forward.',
        'Lead with proof. The home page opens with 1000+ partnerships and a 4.99/5 average client rating, and the LA County DEO work sits in the first row of projects.',
        'Explain what’s included. After feedback on how the pricing page came across, the site now directs visitors to Services, where they can see what to expect from the team.',
      ),
      text('What shipped', 'The new site runs on Sanity, with a revised sitemap and a direct path from the homepage to the agency’s work.'),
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
  caption?: string
}

const img = (file: string, alt: string, caption?: string): PreviewImage => ({
  src: `/case-study-previews/${file}.webp`,
  alt,
  ...(caption ? { caption } : {}),
})

/**
 * Order matters: the first image is the hero, the next ones pair with the
 * Key decisions paragraphs in order, and the rest go to "More of the work".
 */
export const caseStudyPreviewImages: Record<string, PreviewImage[]> = {
  'moogega-cooper-website': [
    img('moo-desktop-1', 'Dr. Moogega Cooper home page on desktop'),
    // Move off Wix
    img('moo-about', 'About page on the new WordPress site', 'About page, rebuilt on WordPress'),
    // Build the site around booking her
    img('moo-speaking', 'Speaking page with a Start an inquiry button', 'Speaking page'),
    // Write the FAQ for search and AI
    img('moo-faq', 'Booking FAQ on the Speaking page', 'Booking FAQ'),
    // Let the praise stand without names
    img('moo-praise', 'What organizers say, a quote carousel on the home page', 'What organizers say'),
    img('moo-audiences', 'Talk formats and the audiences she speaks to', 'Formats and audiences'),
    img('moo-inquiry', 'Speaking inquiry form', 'Speaking inquiry'),
    img('moo-timeline', 'Career timeline on the About page', 'Career timeline'),
    img('moo-desktop-2', 'Dr. Moogega Cooper website section on desktop'),
    img('moo-desktop-3', 'Watch the reel section on the home page'),
    img('moo-phone', 'Dr. Moogega Cooper website on a phone, three screens'),
  ],
  'always-prosper-website': [
    img('ap-desktop-1', 'Always Prosper home page on desktop'),
    // Keep the personality of the old site
    img('ap-about', 'About page with the scrolling motto bar and the sticky logo header', 'About page'),
    // Make the cart do some selling
    img('ap-drawer', 'Cart drawer with a progress bar toward a free keychain', 'Cart drawer, $20 from a free keychain'),
    // Sell the drop as a set
    img('ap-bundle-page', 'Collection Bundle product page', 'Collection Bundle, $240'),
    img('ap-desktop-2', 'Through the Flames collection on the home page'),
    img('ap-desktop-3', 'Collection Bundle feature on the home page'),
    img('ap-shop', 'Shop all page', 'Shop all'),
    img('ap-lookbook', 'Lookbook page', 'The Lookbook'),
    img('ap-phone', 'Always Prosper website on a phone, three screens'),
  ],
  'education-spectrum-website': [
    img('es-desktop-1', 'Education Spectrum home page on desktop'),
    // Show the structure before the words
    img('es-services', 'Services page with youth and adult program cards', 'Services'),
    // Make the site theirs to run
    img('es-news', 'News and notes page with category filters', 'News & notes'),
    // Give them templates
    img('es-about', 'About page', 'About'),
    img('es-services-2', 'Adult Social Support Groups details', 'Program details'),
    img('es-faq', 'Frequently asked questions', 'FAQ'),
    img('es-getstarted', 'Schedule a consultation form', 'Get started'),
    img('es-desktop-2', 'Education Spectrum website section on desktop'),
    img('es-desktop-3', 'Education Spectrum website section on desktop'),
    img('es-phone', 'Education Spectrum website on a phone, three screens'),
  ],
  'citrus-studios-website': [
    img('citrus-desktop-1', 'Citrus Studios home page on desktop'),
    // Audit the sitemap before the pages
    img('citrus-sitemap', 'Sitemap page listing every page on the site', 'Sitemap'),
    // Lead with proof
    img('citrus-proof', 'Partner logos with 1000+ partnerships and a 4.99/5 average client rating', 'Proof strip on the home page'),
    // Question the pricing page
    img('citrus-partnership', 'What you can count on, on the Services page', 'Services page, where /pricing now redirects'),
    img('citrus-desktop-2', 'What we built, the project grid on the home page'),
    img('citrus-services', 'Services page', 'Services'),
    img('citrus-deo', 'LA County DEO project page', 'LA County DEO'),
    img('citrus-testimonials', 'Clients and testimonials page', 'What clients say'),
    img('citrus-phone', 'Citrus Studios website on a phone, three screens'),
  ],
}

/** Card thumbnails (16:10): the live site in a browser window and on a phone. */
export const caseStudyPreviewThumbs: Record<string, string> = {
  'moogega-cooper-website': '/case-study-previews/moo-thumb.webp',
  'always-prosper-website': '/case-study-previews/ap-thumb.webp',
  'education-spectrum-website': '/case-study-previews/es-thumb.webp',
  'citrus-studios-website': '/case-study-previews/citrus-thumb.webp',
}
