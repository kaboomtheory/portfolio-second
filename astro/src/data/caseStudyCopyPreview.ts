/**
 * Draft case study copy, shown on preview deployments only.
 *
 * The live site and previews read the same published Sanity content, so this
 * draft lives here until Bryan approves it. Once approved, move each entry into
 * Sanity (summary + textSection / statsRow blocks) and delete this file.
 * Parts still waiting on facts from Bryan are left out on purpose.
 */
import type { ProjectStorySection } from '~/types/project'

interface CopyOverlay {
  summary?: string
  sections: ProjectStorySection[]
}

const text = (heading: string, ...paragraphs: string[]): ProjectStorySection => ({
  type: 'textSection',
  heading,
  body: paragraphs.join('\n\n'),
})

export const caseStudyCopyPreview: Record<string, CopyOverlay> = {
  'victor-retro-audio-kit': {
    summary:
      "A real tin lunchbox with a small AM/FM Bluetooth speaker inside, packaged and marketed around Victor's heritage.",
    sections: [
      text(
        'The brief',
        'Victor wanted a retro gift set: a full-size tin lunchbox and thermos, with a small AM/FM Bluetooth speaker packed inside. The files had to be ready before the factory meeting, so production set the timeline.',
      ),
      text(
        'What I did',
        'I designed the artwork for the lunchbox and thermos, the retail packaging, and the promotional graphics for the launch.',
      ),
      text(
        'Key decisions',
        'Let the painting lead. The painting is the hero of the tin, so the first read is a piece of art you would want to keep, not a spec sheet.',
        'Use the name people already search for. Victor, Nipper and the RCA dog are what people type into Google, so I put that heritage front and center instead of inventing a new retro look.',
        "Design for the object, not the flat file. The thermos couldn't take a full wrap, so I built its art to work inside the printable area while still matching the lunchbox.",
        'Make the box answer the obvious questions. The packaging calls out "Full Size Lunchbox Included" so nobody mistakes it for a speaker shaped like one, and the phone in the hero image shows a song playing instead of a calendar, so the product story reads in one glance.',
      ),
    ],
  },

  'cassette-bluetooth-speaker': {
    summary:
      'Packaging, custom artwork and launch graphics for a Victor Bluetooth speaker designed to look like a classic cassette tape.',
    sections: [
      text(
        'The brief',
        'The speaker itself is a cassette, so the packaging and promo work had to carry that nostalgia without feeling like a costume.',
      ),
      text('What I did', 'Custom artwork, branded packaging, retro-style promotional graphics and email for the launch.'),
    ],
  },

  Victor: {
    summary:
      "Premium A+ listing content for Victor's record players, built so each product's features read in a few seconds of scrolling.",
    sections: [
      text(
        'The brief',
        "I joined NAXA as the only designer, and the first big ask was premium marketing assets for the whole Emerson and Victor catalog on a fixed deadline. Victor's side is mostly record players with names like Lincoln, Beacon, Diner, Andover, Newbury and Boylston, so the listings needed to feel like a heritage audio brand, not a generic electronics page.",
      ),
      text(
        'What I did',
        'I designed desktop and mobile A+ modules for each product, edited the product photography, and worked the spec sheets down into short feature callouts.',
      ),
      text(
        'Key decisions',
        'Batch the work so nothing stalls. I broke the catalog into weekly batches of about five products and ran every one through the same steps: rough, rough approved, cutouts, finals, finals approved, mobile, mobile approved, submitted. Approvals happened alongside design instead of all at the end.',
        'Design mobile as its own layout. Most shoppers see these on a phone, so every module got a mobile version, not a shrunk desktop one.',
        'Lead with what the product does, not the spec. Each feature gets a short headline and one line of support, so a shopper can skim the page and still know it plays 33, 45 and 78, streams Bluetooth, and so on.',
      ),
    ],
  },

  Emerson: {
    summary:
      "A+ ecommerce content for Emerson's audio line, from boomboxes to party speakers, with infographics that work on desktop and phone.",
    sections: [
      text(
        'The brief',
        'Emerson covers a wide range: CD boomboxes, party speakers with flame lighting, turntables, karaoke systems, streaming mics and radios. Every one needed premium listing content, and all of it had to look like one brand even though the products have almost nothing in common.',
      ),
      text('What I did', 'Desktop and mobile A+ modules, feature infographics and retouched product images for the Emerson catalog.'),
      text(
        'Key decisions',
        "One system for a mixed catalog. I kept the brand's Pantone 295C navy and 649C light blue-gray as the constant, so a boombox and a USB mic still read as the same family.",
        'Turn specs into callouts. Feature lists from the product team became short headlines with one line under each, paired with a crop of the part being described.',
        'Same pipeline as Victor. Weekly batches, rough to final to mobile, with approvals at each step, so two brands could ship side by side without one waiting on the other.',
      ),
    ],
  },

  cubby: {
    summary:
      "A grocery assistant that pairs a small home device with an app to track what's in your kitchen, so less food goes to waste.",
    sections: [
      text(
        'The brief',
        'A lot of food gets thrown out because people forget what they already have. Cubby pairs a physical device with a virtual assistant that tracks supplies at home, then helps you shop for only what you need. My goals: cut food waste, and make grocery shopping faster with one brand across the device, app and campaign.',
      ),
      text(
        'What I did',
        'I led the full visual direction: logo, brand system, app UI and a launch campaign. It started as a UX/UI project, so I began with user personas.',
      ),
      text(
        'Key decisions',
        'Friendly, not technical. An app that watches your fridge can feel cold fast. I used rounded forms, a fresh green palette and a bold but approachable typeface so it feels like a helper, not a monitor.',
        'Carry it into the real world. The campaign tagline "Shop smarter, not harder" ties the product, the story and the store environment together.',
      ),
      text(
        'What I took from it',
        'Cubby taught me how to build a complete visual system that starts from user empathy and still holds up on design fundamentals.',
      ),
    ],
  },

  puchicafe: {
    summary:
      "Brand identity, packaging and an online store for an ethically sourced coffee from El Salvador, illustrated with the country's beaches and volcanoes.",
    sections: [
      text(
        'The brief',
        "I wanted a Salvadoran coffee that a younger shopper would grab off a Trader Joe's shelf and that Salvadorans would recognize as their own. That meant blending the countryside with a modern twist: rustic enough to feel real, clean enough to stand next to current brands.",
      ),
      text('What I did', 'I built the brand from the ground up: the name, identity, packaging illustrations and the ecommerce site.'),
      text(
        'Key decisions',
        'A name with a wink. Púchicafé plays off "púchica", a common Salvadoran expression, so it lands instantly with people from there and still sounds fun to everyone else.',
        "The bag tells you where it's from. The packaging is the heart of the project. I illustrated scenes from El Salvador's volcanic terrain and coast in a sun-washed palette, and each roast (light, medium, dark) gets its own scene and color so you can pick one from across the aisle.",
        'Artisanal details, modern structure. Type and texture feel handmade and rooted in tradition, while the layout stays clean so it reads as a current brand, not a souvenir.',
        'Same warmth online. The store uses clear hierarchy, warm tones and a mobile-first layout so the brand carries over from shelf to phone.',
      ),
      { type: 'statsRow', stats: [{ value: '3', label: 'Roasts, each with its own illustration' }] },
      text(
        'What I took from it',
        "Púchicafé pushed me to design with cultural context in mind. It wasn't only about making something look good. It was about turning a place, and the pride people have in it, into something you can hold.",
      ),
    ],
  },

  'kale-of-the-wild': {
    summary: 'Logo and packaging for a kale chip brand that looks like a treat and works like a health snack.',
    sections: [
      text(
        'The brief',
        "Kale of the Wild is a healthy snack disguised as a delicious one. It's for people who love snacking but want something better, and it's meant to replace trail mix on camping trips and road trips.",
      ),
      text('What I did', 'Logo, brand identity and packaging.'),
    ],
  },

  linkup: {
    summary: "Brand, UI and marketing for a social app that gets friends together and shows what's happening around your city.",
    sections: [
      text(
        'The brief',
        'Making plans with friends usually dies in a group chat. LinkUp makes it easier to get people together and find new spots nearby. It had to feel spontaneous and energetic, but stay easy to use.',
      ),
      text(
        'What I did',
        'Everything from the brand identity to the app UI and marketing assets, plus a design system that scales from the app to social posts to event materials like lanyards and badges.',
      ),
      text(
        'Key decisions',
        "Geometry as the brand. Bold colors and simple geometric shapes give LinkUp a look you can spot in one frame, and they're easy to repeat across every format.",
        "Motion and rhythm. The visual style plays with the pace of city life and last-minute plans, so the brand feels like it's moving even on a static poster.",
        'A layout that guides without getting in the way. The UI points you to the next step (pick a spot, invite people) and keeps everything else quiet.',
        'One system, many surfaces. I built it flexible enough to work on a phone screen and on a printed badge.',
      ),
      text(
        'What I took from it',
        'LinkUp made me think about design as a way to get people to act. I focused less on perfection and more on making it feel alive and ready to move with the user.',
      ),
    ],
  },

  'radiant-valley': {
    summary: 'Branding, label design and 3D bottle renders for a wine brand made to stand out to younger buyers.',
    sections: [
      text(
        'The brief',
        'Most wine labels look vintage or old. Radiant Valley was about making a label that catches the eye of a younger crowd who want something different and exciting on the shelf.',
      ),
      text('What I did', 'Branding, logo, label design and 3D models of the bottle to show the label in context.'),
    ],
  },
}

/** Previews and local dev show the draft; the production deployment never does. */
export function showCaseStudyCopyPreview(): boolean {
  const vercelEnv =
    (typeof process !== 'undefined' ? process.env?.VERCEL_ENV : undefined) ?? import.meta.env.VERCEL_ENV
  return vercelEnv !== 'production'
}
