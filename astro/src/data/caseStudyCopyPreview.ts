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
        'Victor wanted a retro gift set that people would keep long after the speaker came out of the box: a full-size tin lunchbox and thermos, with a small AM/FM Bluetooth speaker packed inside.',
        'It was a physical product first, so every file had to be print-ready for the factory. The artwork had to be locked before the factory meeting, which meant production set the timeline, not the design calendar.',
      ),
      text(
        'What I did',
        'I designed the artwork for the lunchbox and thermos, the retail packaging, and the promotional graphics for the launch.',
        'The kit also went into the Victor catalog, the sell sheets, the product cards and the video slideshow I built for CES 2025, so I carried the same art and the same specs through every one of those pieces.',
      ),
      text(
        'Key decisions',
        'Let the painting lead. The painting is the hero of the tin, so the first read is a piece of art you would want to keep on a shelf, not a spec sheet. Product details sit on the packaging, where shoppers look for them.',
        "Use the name people already search for. Victor, Nipper and the RCA dog are what people type into Google, so I put that heritage front and center instead of inventing a new retro look. The brand already had the nostalgia. My job was to get out of its way.",
        "Design for the object, not the flat file. The thermos couldn't take a full wrap, so I built its art to work inside the printable area while still reading as a set with the lunchbox.",
        'Make the box answer the obvious questions. The packaging calls out "Full Size Lunchbox Included" so nobody mistakes it for a speaker shaped like one. In the hero image the phone shows a song playing instead of a calendar, so the product story reads in one glance.',
        'Keep one source of truth. When the playback time read 4 hours in one place and 2 in another, it was fixed across the catalog, sell sheet, product card and video at once, so a buyer at CES saw the same product everywhere.',
      ),
      text(
        'What I took from it',
        "Designing for something people hold is different from designing for a screen. The print area, the materials and the factory's schedule shape the idea as much as the art does, and the details only work if they match on every piece that carries the product.",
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
        "Victor's line is full of record players and retro radios, so the goal was a launch that felt like part of that family: familiar at a glance, and clear about what the product does today.",
      ),
      text(
        'What I did',
        'I made the custom artwork, the branded packaging, the retro-style promotional graphics and the launch email, so the speaker looked the same on the shelf and in the inbox.',
      ),
      text(
        'Key decisions',
        'Retro look, modern information. The art leans on cassette nostalgia, but the features stay easy to read, because nostalgia sells the first look and clarity sells the purchase.',
        'One look across every channel. Packaging, email and promo graphics share the same artwork and type, so someone who saw the email recognizes the box in person.',
      ),
    ],
  },

  Victor: {
    summary:
      "Premium A+ listing content for Victor's record players, built so each product's features read in a few seconds of scrolling.",
    sections: [
      text(
        'The brief',
        'I joined NAXA as the only designer, and the first big ask was premium marketing assets for the whole Emerson and Victor catalog on a tight deadline. There was no team to split it with, so I needed a plan from day one.',
        "Victor's side is mostly record players with names like Lincoln, Beacon, Diner, Andover, Newbury and Boylston. The listings needed to feel like a heritage audio brand, not a generic electronics page, while still explaining a lot of features: three speeds, Bluetooth in and out, CD, cassette, radio and USB.",
      ),
      text(
        'What I did',
        'I designed desktop and mobile A+ modules for each product, shot and edited product photography, and set the marketing team’s feature copy as short callouts.',
        "Each product had a full checklist behind it: sell sheet, gift box, product photos, 360 video, premium assets for desktop and mobile, Shopify listing and manual. The A+ modules were the piece shoppers saw most, so they set the look for the rest.",
      ),
      text(
        'Key decisions',
        'Batch the work so nothing stalls. I broke the catalog into weekly batches of about five products and ran every one through the same steps: rough, rough approved, cutouts, finals, finals approved, mobile, mobile approved, submitted. Approvals happened alongside design instead of piling up at the end.',
        'Design mobile as its own layout. Most shoppers see these on a phone, so every module got a mobile version, not a shrunk desktop one.',
        'Lead with what the product does, not the spec. The marketing team chose the features, and I gave each one a short headline and one line of support, so a shopper can skim the page and still know it plays 33, 45 and 78, streams Bluetooth, and plays CDs and cassettes.',
        "Keep the batch moving. Some product shots came in from a phone and some files arrived corrupted, so I tracked what was missing per product and kept finishing the rest instead of holding a whole batch back.",
      ),
      text(
        'Beyond the listings',
        'The same assets fed the Emerson and Victor Shopify stores, which I maintained. I added custom blocks to the product template: an "Arriving Soon" state for items not in stock yet, and a product video that opens in a lightbox and starts at low volume so it never blasts a shopper.',
      ),
      text(
        'What I took from it',
        "Being the only designer on a catalog this size taught me that the system matters as much as the pixels. A repeatable pipeline is what let the work stay consistent at volume, and it's what let me keep shipping while waiting on approvals and photos.",
      ),
    ],
  },

  Emerson: {
    summary:
      "A+ ecommerce content for Emerson's audio line, from boomboxes to party speakers, with infographics that work on desktop and phone.",
    sections: [
      text(
        'The brief',
        'Emerson covers a wide range: CD boomboxes, party speakers with flame lighting, turntables, karaoke systems, streaming mics, earbuds, chargers and radios. Every one needed premium listing content, and all of it had to look like one brand even though the products have almost nothing in common.',
        'The listings run on more than one storefront, including Amazon and the Emerson Shopify site, so each set had to work at different sizes and on phones first.',
      ),
      text(
        'What I did',
        'I designed desktop and mobile A+ modules, feature infographics and retouched product images for the Emerson catalog, plus lifestyle images across the line.',
        'For CES 2025 I took the same product content into the Emerson catalog, sell sheets and product cards, built in InDesign with EasyCatalog so updates to specs and names flowed into every piece.',
      ),
      text(
        'Key decisions',
        "One system for a mixed catalog. I kept the brand's Pantone 295C navy and 649C light blue-gray as the constant, so a boombox and a USB mic still read as the same family.",
        'Turn specs into callouts. Feature lists from the product team became short headlines with one line under each, paired with a crop of the part being described. A shopper sees the gain knob and reads what it does in the same glance.',
        'Same pipeline as Victor. Weekly batches, rough to final to mobile, with approvals at each step, so two brands could ship side by side without one waiting on the other.',
        'Change it everywhere at once. Product names and specs changed often, like boombox titles and turntable specs, so I tracked every change against the catalog, sell sheets, product cards and video together.',
      ),
      text(
        'What I took from it',
        'A brand system earns its keep when the products are this different. Fixed colors, a fixed layout grid and one way of writing features did more for consistency than any single hero image.',
      ),
    ],
  },

  cubby: {
    summary:
      "A grocery assistant that pairs a small home device with an app to track what's in your kitchen, so less food goes to waste.",
    sections: [
      text(
        'The brief',
        'A lot of food in America gets thrown out because people forget what they already have, then buy it again. Cubby pairs a physical device with a virtual assistant that tracks supplies at home, then helps you shop for only what you need.',
        'My goals were to cut food waste and to make grocery shopping faster, with one brand that holds together across the device, the app and the campaign.',
      ),
      text(
        'What I did',
        'I led the full visual direction: logo, brand system, app UI and a launch campaign.',
        'It started as a UX/UI project, so I began with user personas and let them shape what the app needed to do before deciding how it should look.',
      ),
      text(
        'Key decisions',
        'Friendly, not technical. An app that watches your fridge can feel cold fast. I used rounded forms, a fresh green palette and a bold but approachable typeface so it feels like a helper, not a monitor.',
        'Carry it into the real world. The campaign tagline "Shop smarter, not harder" ties the product, the story and the store environment together, so the brand reads the same on a phone, on the device and on a poster.',
      ),
      text(
        'What I took from it',
        'Cubby taught me how to build a complete visual system that starts from user empathy and still holds up on design fundamentals. The personas kept every visual choice tied to a real need.',
      ),
    ],
  },

  puchicafe: {
    summary:
      "Brand identity, packaging and an online store for an ethically sourced coffee from El Salvador, illustrated with the country's beaches and volcanoes.",
    sections: [
      text(
        'The brief',
        "I wanted a Salvadoran coffee that a younger shopper would grab off a Trader Joe's shelf and that Salvadorans would recognize as their own.",
        'That meant blending the countryside with a modern twist: rustic enough to feel real and ethically sourced, clean enough to stand next to current coffee brands.',
      ),
      text(
        'What I did',
        'I built the brand from the ground up: the name, the identity, the packaging illustrations and the ecommerce site.',
      ),
      text(
        'Key decisions',
        'A name with a wink. Púchicafé plays off "púchica", a common Salvadoran expression, so it lands instantly with people from there and still sounds fun to everyone else.',
        "The bag tells you where it's from. The packaging is the heart of the project. I illustrated scenes from El Salvador's volcanic terrain and coast in a sun-washed palette, and each roast (light, medium, dark) gets its own scene and color so you can pick one from across the aisle.",
        'Artisanal details, modern structure. Type and texture feel handmade and rooted in tradition, while the layout stays clean so it reads as a current brand, not a souvenir.',
        'Same warmth online. The store uses clear hierarchy, warm tones and a mobile-first layout so the brand carries over from shelf to phone, and the roast colors help shoppers find their bag in the same way they would in a store.',
      ),
      { type: 'statsRow', stats: [{ value: '3', label: 'Roasts, each with its own illustration' }] },
      text(
        'What I took from it',
        "Púchicafé pushed me to design with cultural context in mind. It wasn't only about making something look good. It was about turning a place, and the pride people have in it, into something you can hold.",
        'It also made me more intentional with every choice, from color to composition, and taught me to think about how a brand shows up both on a shelf and on a screen.',
      ),
    ],
  },

  'kale-of-the-wild': {
    summary: 'Logo and packaging for a kale chip brand that looks like a treat and works like a health snack.',
    sections: [
      text(
        'The brief',
        "Kale of the Wild is a healthy snack disguised as a delicious one. It's for people who love snacking but want something better, and it's meant to replace trail mix on camping trips and road trips.",
        'The challenge was the shelf: health snacks often look like a diet, and that turns off the people this was for.',
      ),
      text('What I did', 'I designed the logo, the brand identity and the packaging.'),
      text(
        'Key decisions',
        "Sell the snack, not the health claim. It's a treat first, so the packaging is built to make you want to eat it, and the health side is the reason to feel good about it.",
        'Built for the outdoors. The target moment is a trail or a road trip, so the nature-inspired look puts the bag where it will actually be eaten, next to a backpack instead of a gym bag.',
      ),
      text(
        'What I took from it',
        'Positioning is a design decision. Knowing exactly which snack this was replacing, and where it would be eaten, made the visual choices much easier.',
      ),
    ],
  },

  linkup: {
    summary: "Brand, UI and marketing for a social app that gets friends together and shows what's happening around your city.",
    sections: [
      text(
        'The brief',
        'Making plans with friends usually dies in a group chat. LinkUp makes it easier to get people together and to find fun new things happening in and around your city.',
        'It had to feel spontaneous and energetic, but stay easy to use, because nobody wants to learn an app just to grab dinner.',
      ),
      text(
        'What I did',
        'I designed everything from the brand identity to the app UI and marketing assets.',
        'I also built a design system that scales from the app to social posts to event materials like lanyards and badges.',
      ),
      text(
        'Key decisions',
        "Geometry as the brand. Bold colors and simple geometric shapes give LinkUp a look you can spot in one frame, and they're easy to repeat across every format.",
        "Motion and rhythm. The visual style plays with the pace of city life and last-minute plans, so the brand feels like it's moving even on a static poster.",
        'A layout that guides without getting in the way. The UI points you to the next step (pick a spot, invite people) and keeps everything else quiet.',
        'One system, many surfaces. I built it flexible enough to work on a phone screen and on a printed badge, so the brand follows people from the app to the event itself.',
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
        "The label had to stand out in an aisle full of crests and script, and still look like a wine you'd be happy to bring to a dinner.",
      ),
      text(
        'What I did',
        'I designed the branding, the logo and the label, and built 3D models of the bottle to show the label in context.',
      ),
      text(
        'Key decisions',
        'Break the wine-aisle default. Instead of following the vintage look, the brand goes for something exciting, so it reads as new from across the aisle.',
        'Nature, with detail. The label is built from nature-inspired detail that rewards a second look once someone picks the bottle up.',
        'Show it on the bottle. Rendering the label in 3D shows how it wraps and reads on a real bottle, which is how a shopper will meet it.',
      ),
      text(
        'What I took from it',
        'Designing against a category default is a strong place to start. Knowing what every other bottle looked like told me what Radiant Valley needed to avoid.',
      ),
    ],
  },
}

/** Previews and local dev show the draft; the production deployment never does. */
export function showCaseStudyCopyPreview(): boolean {
  const vercelEnv =
    (typeof process !== 'undefined' ? process.env?.VERCEL_ENV : undefined) ?? import.meta.env.VERCEL_ENV
  return vercelEnv !== 'production'
}
