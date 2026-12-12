import type { ProjectItem } from '~/types/project'

/** The order here also drives project numbers and the next-project links. */
const features = [
  {
    slug: 'moogega-cooper-website',
    title: 'Dr. Moogega Cooper',
    field: 'Web design · WordPress',
    line: 'A speaker site that takes event organizers from the first clip to a booking inquiry.',
  },
  {
    slug: 'victor-retro-audio-kit',
    title: 'Victor Retro Audio Kit',
    field: 'Packaging · Art direction',
    line: 'A lunchbox, thermos and speaker designed to feel like one collectible set.',
  },
  {
    slug: 'citrus-studios-website',
    title: 'Citrus Studios',
    field: 'Web design · Sanity',
    line: 'A new home for the agency’s work, with client projects up front.',
  },
  {
    slug: 'always-prosper-website',
    title: 'Always Prosper',
    field: 'Ecommerce · Shopify',
    line: 'A streetwear store where fans can buy all four pieces of a drop as a bundle.',
  },
  {
    slug: 'education-spectrum-website',
    title: 'Education Spectrum',
    field: 'Identity · Web design',
    line: 'A brand, website and editable toolkit for an Altadena community program.',
  },
  {
    slug: 'Emerson',
    title: 'Emerson',
    field: 'Art direction · Ecommerce',
    line: 'A visual system that connects boomboxes, microphones and speakers across retail and print.',
  },
]

const bySlug = new Map(features.map((item, rank) => [item.slug, { ...item, rank }]))

export function featureFor(project: ProjectItem) {
  if (!project.thumbnail || project.underConstruction || project.protected) return undefined
  return bySlug.get(project.slug)
}

export function orderProjects(projects: ProjectItem[]) {
  return [...projects].sort((a, b) =>
    (featureFor(a)?.rank ?? features.length) - (featureFor(b)?.rank ?? features.length)
    || (a.order ?? 999) - (b.order ?? 999),
  )
}
