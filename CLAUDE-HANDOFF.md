# Portfolio handoff for Claude

Bryan wants a portfolio that shows how he takes visual design through production. This branch builds on the Astro preview in PR #15. Work in a follow-up branch based on `codex/portfolio-editorial` and open a draft PR back to it. Keep the live site, main branch and Sanity dataset unchanged for Bryan’s review.

## What I need from you

Use the project material already available in your workspace to check the new case studies. Keep the source material there. This repository is public, including branches, commit messages and PRs. Only include copy and assets cleared for public portfolio use. Leave internal discussions, links, private documents, contact details and unapproved quotes out of GitHub. Ask Bryan privately about unresolved permissions or facts.

Start with `astro/src/data/caseStudyPreviewProjects.ts` and `astro/src/lib/selection.ts`. Edit the existing drafts in place. Keep image order aligned with the decisions, with a desktop hero first and the phone montage last.

| Project | Check the story | Best supporting visual if cleared |
| --- | --- | --- |
| Dr. Moogega Cooper | Confirm the original booking problem and Bryan’s role versus the developer’s. Check the reason for switching platforms. | Old and new booking paths at the same scale |
| Victor Retro Audio Kit | Check which production constraints affected the thermos and what Bryan personally designed. | Printable area beside the finished thermos |
| Citrus Studios | Verify the redesign goal, pricing page decision and Bryan’s responsibilities. Keep agency stats separate from redesign outcomes. | Old and new navigation or sitemap |
| Always Prosper | Confirm the bundle and reward mechanics at launch. Check what Bryan designed and implemented. | Cart states before and after a reward threshold |
| Education Spectrum | Verify the handoff and how the staff used the materials. | Replace generic site shots with an approved template spread and tutorial still. Remove any admin or personal information. |
| Emerson | Check scale, channels and Bryan’s role. Distinguish Emerson counts from combined Victor and Emerson counts. | Matching mobile, desktop and print layouts for one product |

## Editorial and testing notes

- For each case, give one specific constraint, Bryan’s decision and an observable result. Only use a metric with a verified scope and time period. Use a concrete deliverable when performance data is unavailable.
- Keep the introduction and the six featured projects aligned with the evidence. Check the technical paragraph on About. Preserve the pixel portrait, work wall, page transitions, project order and desktop/mobile controls.
- For Victor and Emerson, check `astro/src/data/caseStudyCopyPreview.ts`. Keep confidential or unavailable assets out. If something is missing, ask Bryan directly and leave the public draft free of placeholders.
- Build from `astro/` with `npm run build`. Check the preview at phone and desktop widths, including keyboard navigation, lightbox, project order, and contact links. Do not submit the contact form or publish changes.
- In the draft PR, summarize the approved edits and checks. Tell Bryan privately which questions remain. Bryan can ask Codex to review that PR.
