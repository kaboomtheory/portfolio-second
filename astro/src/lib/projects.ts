import type { SanityProjectItem, ProjectItem, ContentBlock, ProjectStorySection } from '~/types/project'
import { buildImageUrl } from '~/utils/sanity'
import { caseStudyCopyPreview, showCaseStudyCopyPreview } from '~/data/caseStudyCopyPreview'
import { caseStudyPreviewImages, caseStudyPreviewProjects, caseStudyPreviewThumbs } from '~/data/caseStudyPreviewProjects'

function isPresent<T>(value: T | null | undefined): value is T {
  return value != null
}

function mapSection(section: ContentBlock): ProjectStorySection {
  switch (section._type) {
    case 'textSection':
      return {
        type: 'textSection',
        heading: section.heading,
        body: section.body,
      }
    case 'singleImage':
      {
        const image = section.image ? buildImageUrl(section.image, 'content') : ''
        return {
          type: 'singleImage',
          image: image || undefined,
          layout: section.layout,
          alt: section.image?.alt,
          caption: section.caption,
        }
      }
    case 'imageGallery':
      {
        const images = section.images
          ?.map((img) => {
            const image = buildImageUrl(img.image, 'content')
            if (!image) return null
            return {
              image,
              ...(img.alt ? { alt: img.alt } : {}),
              ...(img.caption ? { caption: img.caption } : {}),
            }
          })
          .filter(isPresent)

        return {
          type: 'imageGallery',
          layout: section.layout,
          images,
        }
      }
    case 'imageTextBlock':
      {
        const image = section.image ? buildImageUrl(section.image, 'content') : ''
        return {
          type: 'imageTextBlock',
          image: image || undefined,
          heading: section.heading,
          body: section.body,
          position: section.position,
        }
      }
    case 'videoEmbed':
      return {
        type: 'videoEmbed',
        url: section.url,
        layout: section.layout,
        caption: section.caption,
      }
    case 'quote':
      return {
        type: 'quote',
        body: section.quote,
        author: section.author,
        role: section.role,
      }
    case 'statsRow':
      return {
        type: 'statsRow',
        stats: section.stats,
      }
    case 'spacer':
      return {
        type: 'spacer',
        size: section.size,
      }
    case 'section':
      {
        const image = section.image ? buildImageUrl(section.image, 'content') : ''
        return {
          type: 'section',
          heading: section.heading,
          body: section.body,
          image: image || undefined,
        }
      }
    default:
      return {}
  }
}

/**
 * Adds draft case studies that are not in Sanity yet, on previews only.
 * A Sanity project with the same slug always wins over its draft.
 */
export function withPreviewProjects(
  rawProjects: SanityProjectItem[] | null | undefined,
): SanityProjectItem[] {
  const list = rawProjects ?? []
  if (!showCaseStudyCopyPreview()) return list
  const taken = new Set(list.map((p) => p.slug?.current))
  return [...list, ...caseStudyPreviewProjects.filter((p) => !taken.has(p.slug.current))]
}

export function projectItemsFromSanityRaw(
  rawProjects: SanityProjectItem[] | null | undefined,
): ProjectItem[] {
  if (!rawProjects || !Array.isArray(rawProjects)) return []

  return rawProjects.map((project: SanityProjectItem) => {
    const thumbnail = project.thumbnail ? buildImageUrl(project.thumbnail, 'grid') : ''
    const heroImage = project.heroImage ? buildImageUrl(project.heroImage, 'hero') : ''

    const slug = project.slug?.current || ''
    const sections = (project.sections || []).map(mapSection)
    const draft = showCaseStudyCopyPreview() ? caseStudyCopyPreview[slug] : undefined
    /* Skip the draft once Sanity has its own text, so real content always wins. */
    const hasSanityText = sections.some((s) => s.type === 'textSection' && (s.heading || s.body))
    const overlay = draft && !hasSanityText ? draft : undefined
    /* Screenshots for draft projects that are not in Sanity yet. */
    const previewShots = project._id?.startsWith('preview-') ? caseStudyPreviewImages[slug] ?? [] : []
    const shotSections: ProjectStorySection[] = previewShots.map((shot) => ({
      type: 'singleImage',
      image: shot.src,
    alt: shot.alt,
    device: shot.src.endsWith('-phone.webp') ? 'mobile' : undefined,
      caption: shot.caption,
      layout: 'large',
    }))

    return {
      slug,
      name: project.name || '',
      summary: overlay?.summary || project.summary || '',
      thumbnail: thumbnail || (previewShots.length ? caseStudyPreviewThumbs[slug] : '') || previewShots[0]?.src || '',
      thumbnailSource: project.thumbnail?.asset ? project.thumbnail : undefined,
      protected: project.protected || false,
      underConstruction: project.underConstruction || false,
      tags: project.tags || [],
      sections: [...sections, ...(overlay?.sections ?? []), ...shotSections],
      order: project.order,
      client: project.client,
      role: project.role,
      projectUrl: project.projectUrl,
      heroImage: heroImage || undefined,
      color: project.color,
      collaborators: project.collaborators,
    }
  })
}
