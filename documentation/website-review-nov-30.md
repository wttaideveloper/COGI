# Website review – 30 November 2026: responses

Changes are made in the local website. Nothing has been deployed or written to the live CMS.

## Recommendations on the open questions

**1.1 Methods or Programs first?** Methods first. The homepage now reads: who we are (hero, mission, introduction film) → how we work (Encourage, Equip, Envision, Empower) → what we offer (four programmes) → impact → stories and testimonials → what's new → giving → where we serve. Visitors understand the approach before meeting the programmes built on it, and each programme then reads as an application of the method.

**4.1 Programs landing page or dropdown only?** Keep both. The Programs menu item opens the landing page, and its dropdown lists every programme so returning visitors can go straight to one. The landing page is now an editorial overview: large photo-led sections with no boxes, plus Crossing the Faultline of Work marked as in development. It gives first-time visitors a single place to compare programmes, which a dropdown alone cannot do. This is also how most visitors on phones find the programmes, because phones have no hover menus.

**5.1 Separate Events page?** Not needed as a main menu item. The menu item is now "What's New" and opens the homepage "What's new · Upcoming events" section, which can be refreshed every three months. Event detail pages and the calendar remain at their existing addresses, so links already shared keep working.

**7. Written stories: separate pages or one section?** One section. Resources → Stories now lists all written stories with title, photo and preview; "Read more" expands the full story in place, and only one story is open at a time. Linking to `/resources/stories#story-name` opens that story directly. The old individual story pages still work for links that were already shared.

## What was changed

| Item | Result |
| --- | --- |
| 1.2 Statistics | Three even columns with dividers, number above label, on the navy band. |
| 1.3 / 6.1 Homepage testimonials | "Stories of transformation" shows the four featured testimonials (Stella, Olawale, Abilash, Joash) as moving thumbnails: photo, name, caption and Read more. The one in focus is highlighted. |
| 6.2 Testimonials section | The Testimonials page lists every full written testimonial with photo, full name, caption and text. Each has its own anchor, e.g. `/resources/testimonials#joash`, and homepage Read more links land on and highlight it. |
| 6.3 Written testimonials | Frances, Olawale and Joash added with the supplied captions and text. Stella and Abilash use their existing full testimonials. |
| 1.4 Selfies | The restaurant selfie is replaced by an outdoor group photo from the C4C India collection. |
| 2. Globe | Lighter blue ocean; the country panel shows only programmes and partners. |
| 3.1 Navigation | Where We Serve opens the homepage globe. Menu links that point to a section no longer show as selected together with another page. |
| 3.2 Beliefs | A numbered list without boxes; the belief in the middle of the screen is highlighted while scrolling. Larger type. |
| 3.3 Partners | EMFI, Duncan and Global Advance are hidden even if an older CMS record lists them. Logos or names only, each linking to the partner's website. |
| 4.2 Programme pages | Full-width photo header, programme overview with an "At a glance" panel, numbered learning journey, and links to the other programmes. |
| 4.3 Existing URLs | `/care-giver-program/` permanently redirects to Care for the Caregiver. Missional Church and Healthcare keeps `/programs/missional-church-healthcare`. The previous site's address for that programme was not supplied; once known, a matching redirect can be added. |

CMS note: testimonials gained a **Caption** field in the admin and the Strapi schema. Restart the CMS to apply it. On the live site, mark exactly four testimonials as **Featured** to choose the homepage four.

## Image enhancement (1.7)

Real-ESRGAN (v0.2.5.0, no face-restoration model) was tested on the five photos that exist only at about 1,024–1,280 px. In every photo with visible faces it altered facial features (eyes, teeth, skin, hairlines), so none of the results were used. Six photos were instead replaced with the higher-resolution originals found in the OneDrive collection. The reliable route to sharper photos is the original camera files: the current `PHOTO-2026-…` files appear to be compressed WhatsApp exports.

## Content still needed from COGI

- Board portraits: Charles Faust, Dr. Mathew George, Molly Thomas and Enoch (collected but not yet supplied), plus Dr. Abraham Thomas, Dr. Sunil Abraham and Ted Lang; Ted Lang's profile.
- Testimonial photos: Abilash, Stella and Olawale (collected); Joash, Frances, Blessy and Gideon (pending). Captions for Stella and Abilash. Until a caption is added, the homepage shows the first sentence of their testimonial.
- Global team: photo, designation and responsibilities for all 28 members.
- Partner names for Rwanda, the United States, the Philippines, Singapore, Indonesia, Australia and New Zealand.
- Original-resolution photographs to replace the compressed images.
- Resources: blogs (and a decision on the roughly 50 curriculum-team blogs), the stories of Olawale, Frances, Joash, Gideon and Jaison, team contributions, and video files.
- The previous web address for Missional Church and Healthcare.
- Approved description for Crossing the Faultline of Work.

## Editing the new features from the admin panel

Everything added in this review can be changed in the admin panel; publishing updates the website.

| What | Where in the admin |
| --- | --- |
| Homepage testimonials (the four thumbnails) | Testimonials: tick **Featured** on up to four; set **Caption** and **Photo** |
| Testimonials page | Testimonials: every published written testimonial appears, with its photo and caption |
| Programme photos, "Who it is for", highlights | Programs: **Programme photo**, **Who it is for**, **Highlights (one per line)** |
| Programme in development (e.g. Crossing the Faultline of Work) | Site pages → Programs → **Programme in development** (leave the title empty to hide it) |
| Globe colours | Colors & fonts (or Homepage → Where we serve): globe background, highlighted countries, pins, selected country |
| Countries on the globe, their programmes and partners | Locations; add **Country code for the globe** (ISO alpha-3, e.g. KEN) for countries outside the built-in list |
| "What's new" heading, "All testimonials" link, intro-film placeholder title | Homepage → Next event / Featured stories / Intro video |
| Menu items (What's New, Where We Serve) | Menus |
| Section order, statistics, methods, beliefs, partners | Homepage, Site pages and Partners, as before |

CMS update: restart Strapi after deploying. This adds the new fields (testimonial caption, programme audience and highlights, location country code). On first start it also creates the Frances, Olawale and Joash testimonials and sets Stella, Olawale, Abilash and Joash as the featured four. That update runs only once, so later changes made in the admin are kept.
