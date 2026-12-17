import type { Core } from '@strapi/strapi';

const PUBLIC_READ_TYPES = [
  'api::global-setting.global-setting',
  'api::homepage.homepage',
  'api::site-config.site-config',
  'api::header-setting.header-setting',
  'api::footer-setting.footer-setting',
  'api::page.page',
  'api::program.program',
  'api::news-article.news-article',
  'api::news-category.news-category',
  'api::event.event',
  'api::event-category.event-category',
  'api::team-member.team-member',
  'api::partner.partner',
  'api::testimonial.testimonial',
  'api::story.story',
  'api::publication.publication',
  'api::gallery-album.gallery-album',
  'api::location.location',
  'api::faq.faq',
  'api::navigation-menu.navigation-menu',
] as const;

const PUBLIC_CREATE_TYPES = [
  'api::contact-enquiry.contact-enquiry',
  'api::newsletter-subscriber.newsletter-subscriber',
] as const;

const AUTH_FULL_TYPES = [
  'api::global-setting.global-setting',
  'api::homepage.homepage',
  'api::site-config.site-config',
  'api::header-setting.header-setting',
  'api::footer-setting.footer-setting',
  'api::page.page',
  'api::program.program',
  'api::news-article.news-article',
  'api::news-category.news-category',
  'api::event.event',
  'api::event-category.event-category',
  'api::team-member.team-member',
  'api::partner.partner',
  'api::testimonial.testimonial',
  'api::story.story',
  'api::publication.publication',
  'api::gallery-album.gallery-album',
  'api::location.location',
  'api::faq.faq',
  'api::navigation-menu.navigation-menu',
  'api::contact-enquiry.contact-enquiry',
  'api::newsletter-subscriber.newsletter-subscriber',
] as const;

const AUTH_ACTIONS = ['find', 'findOne', 'create', 'update', 'delete'] as const;

const AUTH_PUBLISH_ACTIONS = ['publish', 'unpublish'] as const;

const AUTH_UPLOAD_ACTIONS = [
  'content-api.upload',
  'content-api.destroy',
  'content-api.find',
  'content-api.findOne',
] as const;

const AUTH_PUBLISH_TYPES = [
  'api::site-config.site-config',
  'api::homepage.homepage',
  'api::page.page',
  'api::program.program',
  'api::news-article.news-article',
  'api::event.event',
  'api::story.story',
  'api::testimonial.testimonial',
  'api::team-member.team-member',
  'api::partner.partner',
  'api::location.location',
] as const;

async function ensurePermission(
  strapi: Core.Strapi,
  roleId: number,
  uid: string,
  action: string,
) {
  const permissionAction = `${uid}.${action}`;
  const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
    where: { role: roleId, action: permissionAction },
  });

  if (!existing) {
    await strapi.db.query('plugin::users-permissions.permission').create({
      data: { role: roleId, action: permissionAction },
    });
  }
}

async function ensureRolePermissions(
  strapi: Core.Strapi,
  roleType: 'public' | 'authenticated',
) {
  const role = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: roleType } });

  if (!role) {
    strapi.log.warn(`Role "${roleType}" not found; skipping permission bootstrap.`);
    return;
  }

  if (roleType === 'public') {
    for (const uid of PUBLIC_READ_TYPES) {
      await ensurePermission(strapi, role.id, uid, 'find');
      await ensurePermission(strapi, role.id, uid, 'findOne');
    }
    for (const uid of PUBLIC_CREATE_TYPES) {
      await ensurePermission(strapi, role.id, uid, 'create');
    }
    return;
  }

  for (const uid of AUTH_FULL_TYPES) {
    for (const action of AUTH_ACTIONS) {
      await ensurePermission(strapi, role.id, uid, action);
    }
  }
  for (const uid of AUTH_PUBLISH_TYPES) {
    for (const action of AUTH_PUBLISH_ACTIONS) {
      await ensurePermission(strapi, role.id, uid, action);
    }
  }
  for (const action of AUTH_UPLOAD_ACTIONS) {
    await ensurePermission(strapi, role.id, 'plugin::upload', action);
  }
}

const SEED_HOMEPAGE = {
  seo: {
    metaTitle: 'COGI – Equipping Healthcare Professionals for Kingdom Engagement',
    metaDescription:
      'Companions of Grace International cultivates Communities of Grace among healthcare professionals worldwide.',
  },
  heroSlides: [
    {
      title: 'Welcome to Companions of Grace International',
      subtitle: 'Equipping Healthcare Professionals for Kingdom Engagement',
      description:
        'A global fellowship cultivating Communities of Grace in healthcare — inspiring transformation so professionals think, live, and work missionally.',
      cta: { label: 'Explore Our Programs', url: '/programs', variant: 'primary' },
    },
    {
      title: 'Communities of Grace in Healthcare',
      subtitle: 'Enable · Train · Support',
      description:
        'Join a movement of Christian healthcare professionals advancing the Kingdom of God through word and deed.',
      cta: { label: 'Get Involved', url: '/get-involved', variant: 'primary' },
    },
  ],
  missionHeading: 'Our Mission',
  missionText:
    "<p>Inspire and enable transformation so healthcare professionals think, live, and work missionally — reflecting God's love and ushering in His Kingdom in every place they serve.</p>",
  missionScripture: 'Colossians 3:17 · Romans 12:2',
  videoUrl: '',
  videoHeading: 'Watch Our Story',
  methods: [
    {
      title: 'Enable',
      description:
        "Inspire healthcare professionals to perceive their work beyond their job — understanding the times and God's calling wherever He has placed them.",
      icon: 'enable',
    },
    {
      title: 'Train',
      description:
        'Equip disciples through seminars, courses, and mentoring so they grow in faith, excel in their profession, and bless patients and communities.',
      icon: 'train',
    },
    {
      title: 'Support',
      description:
        'Walk alongside healthcare workers in fellowship, encouragement, and community — resources and people for the often hard and lonely journey.',
      icon: 'support',
    },
  ],
  impactStats: [
    { value: '1,000', suffix: '+', label: 'Patients served through partners' },
    { value: '200', suffix: '+', label: 'Volunteers & facilitators mobilized' },
    { value: '10', suffix: '+', label: 'Countries engaged' },
    { value: '500', suffix: '+', label: 'Healthcare professionals equipped' },
  ],
  portfolioAreas: [
    {
      title: 'Kingdom of God',
      description: 'Seminar and Discovery Series on the Kingdom of God in healthcare.',
      slug: 'kingdom-of-god',
      cta: { label: 'Learn More', url: '/programs/kingdom-of-god' },
    },
    {
      title: 'Missional Training',
      description: 'M-Trail, Missional Health Course, and mentoring for healthcare professionals.',
      slug: 'missional-training',
      cta: { label: 'Learn More', url: '/programs/missional-training' },
    },
    {
      title: 'Care for the Caregiver',
      description: '8-module group training journey focused on caring for health workers.',
      slug: 'care-for-the-caregiver',
      cta: { label: 'Learn More', url: '/programs/care-for-the-caregiver' },
    },
    {
      title: 'Missional Church & Healthcare',
      description: 'One-Day Seminar and HEAL Week — integrating church and healthcare mission.',
      slug: 'missional-church-healthcare',
      cta: { label: 'Learn More', url: '/programs/missional-church-healthcare' },
    },
  ],
  storiesIntro:
    '<p>Stories of transformation from healthcare professionals around the world who have been equipped and sent on mission for God.</p>',
  newsletter: {
    heading: 'Stay Connected',
    description: 'Subscribe to receive updates on programs, events, and stories from the COGI community.',
    showWhatsApp: true,
  },
  sectionVisibility: {
    hero: true,
    mission: true,
    video: true,
    methods: true,
    impact: true,
    portfolio: true,
    map: true,
    stories: true,
    events: true,
    newsletter: true,
  },
  sectionOrder: [
    'hero',
    'mission',
    'video',
    'methods',
    'impact',
    'portfolio',
    'map',
    'stories',
    'events',
    'newsletter',
  ],
};

const SEED_PROGRAM = {
  title: 'Kingdom of God',
  slug: 'kingdom-of-god',
  summary:
    'An introductory one-day seminar on the Kingdom of God with life application in the context of healthcare, plus Discovery Series for small groups.',
  body: '<p>Facilitated deeper studies on the Perspectives and Lifestyles of the Kingdom in Healthcare. What began as the Kingdom of God in Healthcare program equips professionals to honor the Lord Jesus in their profession and be a blessing to patients and communities.</p>',
  area: 'kingdom-of-god',
  experiences: [
    { title: 'Kingdom of God Seminar', description: 'One-day introductory seminar on the Kingdom of God in healthcare.' },
    { title: 'Discovery Series', description: 'Two series of studies for small groups exploring Kingdom perspectives.' },
  ],
  cta: { label: 'Express Interest', url: '/contact?program=kingdom-of-god', variant: 'primary' },
  order: 1,
  featured: true,
};

const SEED_NEWS_ARTICLE = {
  title: 'Welcome to the New COGI Website',
  slug: 'welcome-to-the-new-cogi-website',
  summary:
    'We are excited to launch our refreshed digital platform to equip and connect the global healthcare community.',
  body: '<p>Companions of Grace International is pleased to present a new website to better serve healthcare professionals around the world.</p><p>Explore our programs, stories, and resources — and reach out to get involved.</p>',
  author: 'COGI Communications',
  featured: true,
};

async function ensureAuthUser(strapi: Core.Strapi, email: string, password: string, username: string) {
  const existing = await strapi.db
    .query('plugin::users-permissions.user')
    .findOne({ where: { email } });

  if (existing) return;

  const role = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'authenticated' } });

  if (!role) {
    strapi.log.warn('Authenticated role not found; skipping admin auth user creation.');
    return;
  }

  try {
    await strapi.plugin('users-permissions').service('user').add({
      username,
      email,
      password,
      role: role.id,
      confirmed: true,
      provider: 'local',
    });
    strapi.log.info(`Created users-permissions auth user: ${email}`);
  } catch (error) {
    strapi.log.warn(`Failed to create auth user: ${String(error)}`);
  }
}

async function seedSingleType(strapi: Core.Strapi, uid: string, data: Record<string, unknown>) {
  try {
    const docs: any = strapi.documents(uid as any);
    const existing = await docs.findMany({});
    const count = Array.isArray(existing) ? existing.length : existing?.results?.length;
    if (count) return;

    const doc = await docs.create({ data });
    const documentId = doc?.documentId;
    if (documentId && typeof docs.publish === 'function') {
      await docs.publish({ documentId });
    }
    strapi.log.info(`Seeded ${uid}`);
  } catch (error) {
    strapi.log.warn(`Failed to seed ${uid}: ${String(error)}`);
  }
}

async function seedCollection(strapi: Core.Strapi, uid: string, data: Record<string, unknown>) {
  try {
    const docs: any = strapi.documents(uid as any);
    const existing = await docs.findMany({});
    if (Array.isArray(existing) ? existing.length : existing?.results?.length) return;

    const doc = await docs.create({ data });
    const documentId = doc?.documentId;
    if (documentId) {
      await docs.publish({ documentId });
    }
    strapi.log.info(`Seeded ${uid}`);
  } catch (error) {
    strapi.log.warn(`Failed to seed ${uid}: ${String(error)}`);
  }
}

/**
 * One-time content update from the 30 Nov 2026 review: adds the supplied written
 * testimonials and makes Stella, Olawale, Abilash and Joash the featured four.
 * Runs once per database (a flag in the Strapi store), so later admin edits stand.
 */
const REVIEW_TESTIMONIALS = [
  {
    author: 'Olawale Franklin Igbekoyi',
    caption: 'A Calling Renewed, A Mission to Share',
    featured: true,
    quote: '<p>The HEAL Seminar renewed my sense of calling as a physician and minister, deepening my understanding of the Church’s role in health, healing, and wholeness. It strengthened my conviction to bring healthcare and the Church closer together and inspired me to share this vision with fellow pastors and healthcare professionals.</p>',
  },
  {
    author: 'Joash Wekesa',
    caption: 'Walking the Missional Journey',
    featured: true,
    quote: '<p>The Missional Health Course has changed the way I see my faith, my identity, and my calling as a healthcare professional. It helped me understand more deeply what it means to live by God’s grace and be a co-worker with Christ in bringing His Shalom into the world. Its lessons continue to shape my daily walk with God and how I practise healthcare, strengthening my desire to live out my faith and share this GOOD NEWS with others.</p>',
  },
  {
    author: 'Frances Anne Catipay',
    caption: 'Bridging the Church and Healthcare, Together in Christ',
    featured: false,
    quote: '<p>The HEAL Seminar gave me a renewed appreciation of what God can do through a healthcare community united in Christ. It helped me see more clearly how the Church can come alongside healthcare professionals, recognise their calling, and encourage them in their journey. As an emergency physician, I see many opportunities to share the Gospel with patients facing critical illness. I came away with a deeper conviction that the Church has a vital role in nurturing and supporting this ministry.</p>',
  },
];
const FEATURED_AUTHORS = ['stella', 'olawale', 'abhilash', 'abilash', 'joash'];

async function applyReviewNov30(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'review-2026-11-30' })) return;
  try {
    const docs: any = strapi.documents('api::testimonial.testimonial' as any);
    const existing: any[] = (await docs.findMany({ status: 'draft' })) ?? [];
    const has = (author: string) => existing.some((row) => String(row.author || '').toLowerCase() === author.toLowerCase());
    for (const item of REVIEW_TESTIMONIALS) {
      if (has(item.author)) continue;
      const doc = await docs.create({ data: { ...item, mediaType: 'written' } });
      if (doc?.documentId) await docs.publish({ documentId: doc.documentId });
    }
    // Only adjust testimonials that are already live, so unpublished drafts stay unpublished.
    const live: any[] = (await docs.findMany({ status: 'published' })) ?? [];
    for (const row of live) {
      const name = String(row.author || '').toLowerCase();
      const featured = FEATURED_AUTHORS.some((part) => name.includes(part));
      if (Boolean(row.featured) === featured) continue;
      await docs.update({ documentId: row.documentId, data: { featured } });
      await docs.publish({ documentId: row.documentId });
    }
    await store.set({ key: 'review-2026-11-30', value: new Date().toISOString() });
    strapi.log.info('Applied review content update (30 Nov 2026).');
  } catch (error) {
    strapi.log.warn(`Review content update failed: ${String(error)}`);
  }
}

/**
 * One-time content update from the 9 Dec 2026 review:
 *  - programme descriptions use the COGI brochure wording;
 *  - the duplicate "Missional healthcare" programme is unpublished (not deleted);
 *  - the homepage intro film moves directly under the hero, its tagline is dropped,
 *    and the Give section's second button reads "Give now".
 * Runs once per database. A record with unpublished draft edits is left alone (and logged)
 * so nobody's work in progress gets published by accident.
 */
const BROCHURE_SUMMARIES: Record<string, string> = {
  'kingdom-of-god': 'Train and develop Christian healthcare providers to build effective Communities in the Kingdom of God through seminars and small group study.',
  'missional-training': 'Equipping and building a missional heart and mind among healthcare providers for the extension of God’s Kingdom.',
  'care-for-the-caregiver': 'Helping healthcare providers handle the stress and emotional challenges as a caregiver.',
  'missional-church-healthcare': 'Enabling church leaders and key healthcare professionals within the church to engage collaboratively in God’s mission through healthcare.',
};
const DUPLICATE_PROGRAM_SLUGS = ['missional-healthcare'];

function sameContent(a: any, b: any, keys: string[]) {
  return keys.every((key) => JSON.stringify(a?.[key] ?? null) === JSON.stringify(b?.[key] ?? null));
}

async function applyReviewDec9(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'review-2026-12-09' })) return;
  try {
    const programs: any = strapi.documents('api::program.program' as any);
    const programKeys = ['title', 'summary', 'body', 'experiences', 'order'];
    for (const [slug, summary] of Object.entries(BROCHURE_SUMMARIES)) {
      const live = await programs.findFirst({ filters: { slug }, status: 'published' });
      const draft = await programs.findFirst({ filters: { slug }, status: 'draft' });
      if (!live || live.summary === summary) continue;
      if (!sameContent(live, draft, programKeys)) {
        strapi.log.warn(`Review update: programme "${slug}" has unpublished edits; update its description in the admin.`);
        continue;
      }
      await programs.update({ documentId: live.documentId, data: { summary } });
      await programs.publish({ documentId: live.documentId });
    }
    for (const slug of DUPLICATE_PROGRAM_SLUGS) {
      const live = await programs.findFirst({ filters: { slug }, status: 'published' });
      if (live) await programs.unpublish({ documentId: live.documentId });
    }

    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const live = await configs.findFirst({ status: 'published' });
    const draft = await configs.findFirst({ status: 'draft' });
    if (live?.payload && typeof live.payload === 'object') {
      if (!sameContent(live, draft, ['payload'])) {
        strapi.log.warn('Review update: site configuration has unpublished edits; apply the homepage changes in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(live.payload));
        const home = (payload.copy ||= {}).homepage ||= {};
        home.closingSecondaryLabel = 'Give now';
        home.videoDescription = '';
        const sections: any[] = Array.isArray(payload.homepage?.sections) ? payload.homepage.sections : [];
        const shown = sections.filter((s) => s?.enabled !== false).sort((a, b) => a.order - b.order);
        const video = shown.find((s) => s.id === 'video');
        const heroAt = shown.findIndex((s) => s.id === 'hero');
        if (video && heroAt >= 0) {
          shown.splice(shown.indexOf(video), 1);
          shown.splice(heroAt + 1, 0, video);
          const hidden = sections.filter((s) => !shown.includes(s)).sort((a, b) => a.order - b.order);
          [...shown, ...hidden].forEach((s, index) => { s.order = index + 1; });
        }
        payload.updatedAt = new Date().toISOString();
        await configs.update({ documentId: live.documentId, data: { payload } });
        await configs.publish({ documentId: live.documentId });
      }
    }
    await store.set({ key: 'review-2026-12-09', value: new Date().toISOString() });
    strapi.log.info('Applied review content update (9 Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Review content update (9 Dec 2026) failed: ${String(error)}`);
  }
}

/**
 * One-time content update from "PENDING PHOTOS AND WRITE UP" (Dec 2026):
 *  - unpublishes the board-member testimonials COGI asked to remove;
 *  - adds Nsenga Gideon's written testimonial;
 *  - attaches the supplied photos to testimonials that have none yet;
 *  - adds the supplied board photos to the site configuration where none is set.
 * Photos ship in src/seed/people. Records with unpublished draft edits are left alone (and logged).
 */
const REMOVED_TESTIMONIAL_AUTHORS = [/paul\s+east/i, /charles\s+faust/i, /chuck\s+faust/i, /sunil\s+abraham/i];
const TESTIMONIAL_PHOTO_FILES: Array<[RegExp, string]> = [
  [/stella/i, 'stella-osorio.jpg'],
  [/olawale/i, 'olawale-igbekoyi.jpg'],
  [/abh?ilash/i, 'abhilash-pappala.jpg'],
  [/^joash\b/i, 'joash.jpg'],
  [/blessena/i, 'blessena.jpg'],
];
const BOARD_PHOTO_URLS: Array<[RegExp, string]> = [
  [/abraham\s+thomas/i, '/images/people/abraham-thomas.jpg'],
  [/mathew\s+george/i, '/images/people/mathew-george.jpg'],
  [/charles\s+faust/i, '/images/people/charles-faust.jpg'],
  [/enoch/i, '/images/people/enoch-osafo.jpg'],
  [/molly\s+thomas/i, '/images/people/molly-thomas.jpg'],
];
const GIDEON_TESTIMONIAL = {
  author: 'Nsenga Gideon',
  country: 'Uganda',
  mediaType: 'written',
  featured: false,
  quote: "<p>Having experienced the Missional Health Course as a participant in 2023, I had the privilege of coordinating it in Uganda in 2026. It was deeply encouraging to see how the course shaped participants' understanding of their faith, calling, and purpose in healthcare. Their personal stories reflected a renewed commitment to living out their faith through their profession. Many are now serving in hospitals across Uganda, carrying this missional vision into practice. My prayer is to see this impact multiply across the country.</p>",
};

async function uploadSeedPhoto(strapi: Core.Strapi, file: string, alt: string) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const filepath = path.join(process.cwd(), 'src', 'seed', 'people', file);
  if (!fs.existsSync(filepath)) return null;
  const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name: file } });
  if (existing) return existing.id;
  const [uploaded] = await strapi.plugin('upload').service('upload').upload({
    data: { fileInfo: { name: file, alternativeText: alt } },
    files: { filepath, originalFilename: file, mimetype: 'image/jpeg', size: fs.statSync(filepath).size },
  });
  return uploaded?.id ?? null;
}

async function applyContentDec10(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'content-2026-12-10' })) return;
  try {
    const docs: any = strapi.documents('api::testimonial.testimonial' as any);
    const keys = ['author', 'quote', 'caption', 'featured', 'country', 'mediaType'];
    const live: any[] = (await docs.findMany({ status: 'published', populate: ['image'] })) ?? [];
    const drafts: any[] = (await docs.findMany({ status: 'draft' })) ?? [];
    const draftOf = (row: any) => drafts.find((d) => d.documentId === row.documentId);

    for (const row of live) {
      if (REMOVED_TESTIMONIAL_AUTHORS.some((pattern) => pattern.test(String(row.author || '')))) {
        await docs.unpublish({ documentId: row.documentId });
      }
    }

    const hasGideon = drafts.some((row) => /gideon/i.test(String(row.author || '')));
    if (!hasGideon) {
      const created = await docs.create({ data: GIDEON_TESTIMONIAL });
      if (created?.documentId) await docs.publish({ documentId: created.documentId });
    }

    for (const [pattern, file] of TESTIMONIAL_PHOTO_FILES) {
      const row = live.find((item) => pattern.test(String(item.author || '')));
      if (!row || row.image) continue;
      if (!sameContent(row, draftOf(row), keys)) {
        strapi.log.warn(`Photo update: testimonial "${row.author}" has unpublished edits; add its photo in the admin.`);
        continue;
      }
      const mediaId = await uploadSeedPhoto(strapi, file, String(row.author));
      if (!mediaId) continue;
      await docs.update({ documentId: row.documentId, data: { image: mediaId } });
      await docs.publish({ documentId: row.documentId });
    }

    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const config = await configs.findFirst({ status: 'published' });
    const configDraft = await configs.findFirst({ status: 'draft' });
    const members: any[] = config?.payload?.copy?.board?.members;
    if (Array.isArray(members)) {
      if (!sameContent(config, configDraft, ['payload'])) {
        strapi.log.warn('Photo update: site configuration has unpublished edits; add the board photos in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(config.payload));
        let changed = false;
        for (const member of payload.copy.board.members) {
          const match = BOARD_PHOTO_URLS.find(([pattern]) => pattern.test(String(member?.name || '')));
          if (match && !member.imageUrl) { member.imageUrl = match[1]; changed = true; }
        }
        if (changed) {
          payload.updatedAt = new Date().toISOString();
          await configs.update({ documentId: config.documentId, data: { payload } });
          await configs.publish({ documentId: config.documentId });
        }
      }
    }
    await store.set({ key: 'content-2026-12-10', value: new Date().toISOString() });
    strapi.log.info('Applied content update (photos and testimonials, Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Content update (photos and testimonials) failed: ${String(error)}`);
  }
}

/**
 * One-time update from the annotated review screenshots (10 Dec 2026):
 *  - "Missional Healthcare Courses" absorbs the mentoring and Institute items from the removed duplicate;
 *  - the Vision & Mission header loses its subtitle;
 *  - the Global Team gains a North America / United States group;
 *  - the homepage hero headline is reduced and its intro line removed.
 */
const MERGED_EXPERIENCES = [
  { id: 'mentoring', title: 'Mentoring Program', description: 'Intentional mentoring and coaching for those in healthcare.', status: 'active' },
  { id: 'institute', title: 'Institute of Missional Healthcare', description: 'A planned institute to expand training pathways in missional healthcare.', status: 'development' },
];
const OLD_ABOUT_SUBTITLE = 'Equipping healthcare professionals for Kingdom engagement';
const US_TEAM = [
  { id: 'usa-frank', name: 'Frank', country: 'United States', region: 'North America', title: '', bio: '' },
  { id: 'usa-joyce', name: 'Joyce', country: 'United States', region: 'North America', title: '', bio: '' },
];

async function applyReviewDec10(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'review-2026-12-10' })) return;
  try {
    const programs: any = strapi.documents('api::program.program' as any);
    const live = await programs.findFirst({ filters: { slug: 'missional-training' }, status: 'published' });
    const draft = await programs.findFirst({ filters: { slug: 'missional-training' }, status: 'draft' });
    if (live) {
      const current: any[] = Array.isArray(live.experiences) ? live.experiences : [];
      const missing = MERGED_EXPERIENCES.filter((item) => !current.some((row) => String(row?.title || '').toLowerCase() === item.title.toLowerCase()));
      if (missing.length) {
        if (!sameContent(live, draft, ['title', 'summary', 'body', 'experiences', 'order'])) {
          strapi.log.warn('Review update: "missional-training" has unpublished edits; add Mentoring and the Institute in the admin.');
        } else {
          await programs.update({ documentId: live.documentId, data: { experiences: [...current, ...missing] } });
          await programs.publish({ documentId: live.documentId });
        }
      }
    }

    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const config = await configs.findFirst({ status: 'published' });
    const configDraft = await configs.findFirst({ status: 'draft' });
    if (config?.payload && typeof config.payload === 'object') {
      if (!sameContent(config, configDraft, ['payload'])) {
        strapi.log.warn('Review update: site configuration has unpublished edits; clear the Vision & Mission subtitle and add the US team in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(config.payload));
        const copy = (payload.copy ||= {});
        let changed = false;
        if (copy.about && String(copy.about.heroSubtitle || '').trim() === OLD_ABOUT_SUBTITLE) {
          copy.about.heroSubtitle = '';
          changed = true;
        }
        const home = payload.homepage;
        if (home && typeof home === 'object') {
          // Smaller hero headline sitting directly over the video; drop the extra intro line.
          if (!home.heroHeadlineSize || home.heroHeadlineSize > 56) { home.heroHeadlineSize = 56; changed = true; }
          if (home.heroIntro) { home.heroIntro = ''; changed = true; }
        }
        const members: any[] | undefined = copy.globalTeam?.members;
        if (Array.isArray(members) && !members.some((m) => /united states|usa/i.test(String(m?.country || '')))) {
          members.push(...US_TEAM);
          changed = true;
        }
        if (changed) {
          payload.updatedAt = new Date().toISOString();
          await configs.update({ documentId: config.documentId, data: { payload } });
          await configs.publish({ documentId: config.documentId });
        }
      }
    }
    await store.set({ key: 'review-2026-12-10', value: new Date().toISOString() });
    strapi.log.info('Applied review content update (10 Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Review content update (10 Dec 2026) failed: ${String(error)}`);
  }
}

/**
 * One-time content update from the 16 Dec 2026 review (board demo):
 *  - testimonial names: "Joash" becomes "Joash Wekesa", and Olawale is shown without "Dr.";
 *  - homepage: intro film under the hero, "Your calling" section hidden, stories at the end,
 *    the 4E words read Encourage / Equip / Engage / Empower, and Our Impact shows the year
 *    founded, countries, workshops and healthcare workers equipped;
 *  - the "Get Involved" menu is called "Partner"; Sunil Abraham is Vice Chairman, with photo.
 * Runs once per database; a configuration with unpublished draft edits is left alone (logged).
 */
const DEC16_NAMES: Record<string, string> = { 'dr. olawale franklin igbekoyi': 'Olawale Franklin Igbekoyi', joash: 'Joash Wekesa' };
const DEC16_ORDER: Record<string, number> = { hero: 1, video: 2, mission: 3, portfolio: 4, methods: 5, impact: 6, testimonials: 7, events: 8, map: 9, stories: 10, donate: 21 };

async function applyReviewDec16(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'review-2026-12-16' })) return;
  try {
    const docs: any = strapi.documents('api::testimonial.testimonial' as any);
    const live: any[] = (await docs.findMany({ status: 'published' })) ?? [];
    for (const row of live) {
      const name = DEC16_NAMES[String(row.author || '').trim().toLowerCase()];
      if (!name) continue;
      await docs.update({ documentId: row.documentId, data: { author: name } });
      await docs.publish({ documentId: row.documentId });
    }

    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const config = await configs.findFirst({ status: 'published' });
    const configDraft = await configs.findFirst({ status: 'draft' });
    if (config?.payload && typeof config.payload === 'object') {
      if (!sameContent(config, configDraft, ['payload'])) {
        strapi.log.warn('Review update (16 Dec 2026): site configuration has unpublished edits; apply the homepage changes in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(config.payload));
        const home = payload.homepage;
        if (home && typeof home === 'object') {
          for (const section of Array.isArray(home.sections) ? home.sections : []) {
            if (DEC16_ORDER[section?.id]) section.order = DEC16_ORDER[section.id];
            // The intro film section stays, straight under the hero (review, 17 Dec 2026).
            if (section?.id === 'video') section.enabled = true;
            // "Your calling" and the "In their own words" testimonials are hidden (17 Dec 2026).
            if (section?.id === 'donate' || section?.id === 'testimonials') section.enabled = false;
          }
          home.impactStats = [
            { id: 'founded', value: '2020', label: 'Year founded' },
            { id: 'countries', value: '15+', label: 'Countries' },
            { id: 'workshops', value: '200+', label: 'Workshops' },
            { id: 'workers', value: '5,000+', label: 'Healthcare workers equipped' },
          ];
        }
        const copy = (payload.copy ||= {});
        const homeCopy = copy.homepage;
        if (homeCopy && Array.isArray(homeCopy.methods)) {
          for (const method of homeCopy.methods) if (method?.title === 'Envision') method.title = 'Engage';
        }
        for (const item of Array.isArray(payload.headerNav) ? payload.headerNav : []) {
          if (/^get involved$/i.test(String(item?.label || '').trim()) && Array.isArray(item.children) && item.children.length) item.label = 'Partner';
        }
        for (const member of Array.isArray(copy.board?.members) ? copy.board.members : []) {
          if (/sunil abraham/i.test(String(member?.name || ''))) {
            member.title = 'Vice Chairman';
            member.imageUrl = '/images/people/sunil-abraham.jpg';
          }
        }
        payload.updatedAt = new Date().toISOString();
        await configs.update({ documentId: config.documentId, data: { payload } });
        await configs.publish({ documentId: config.documentId });
      }
    }
    await store.set({ key: 'review-2026-12-16', value: new Date().toISOString() });
    strapi.log.info('Applied review content update (16 Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Review content update (16 Dec 2026) failed: ${String(error)}`);
  }
}

/**
 * One-time content update from 17 Dec 2026: COGI's real Facebook, Instagram and YouTube links
 * replace the placeholders, and the office address is set. Values someone already changed in the
 * admin are kept. Runs once per database.
 */
const DEC17_SOCIAL: Record<string, { url: string; placeholders: string[] }> = {
  facebookUrl: { url: 'https://www.facebook.com/profile.php?id=61596328306317', placeholders: ['', 'https://facebook.com', 'https://www.facebook.com'] },
  instagramUrl: { url: 'https://www.instagram.com/coginternational/', placeholders: ['', 'https://instagram.com', 'https://www.instagram.com'] },
  youtubeUrl: { url: 'https://www.youtube.com/@coginternational2779', placeholders: ['', 'https://youtube.com', 'https://www.youtube.com'] },
};
const DEC17_ADDRESS = '12220 W Hiddenlake St, Star, ID 83669-6089 (Ada County), United States';
const OLD_ADDRESS = 'Companions of Grace International · Northern New Jersey, United States';

async function applyReviewDec17(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'review-2026-12-17' })) return;
  try {
    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const config = await configs.findFirst({ status: 'published' });
    const configDraft = await configs.findFirst({ status: 'draft' });
    if (config?.payload && typeof config.payload === 'object') {
      if (!sameContent(config, configDraft, ['payload'])) {
        strapi.log.warn('Review update (17 Dec 2026): site configuration has unpublished edits; add the social links and address in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(config.payload));
        const footer = (payload.footer ||= {});
        for (const [key, value] of Object.entries(DEC17_SOCIAL)) {
          if (value.placeholders.includes(String(footer[key] ?? '').trim().replace(/\/$/, ''))) footer[key] = value.url;
        }
        const contact = ((payload.copy ||= {}).contact ||= {});
        if (!String(contact.office || '').trim()) contact.office = DEC17_ADDRESS;
        if (!contact.mapNote || contact.mapNote === OLD_ADDRESS) contact.mapNote = `Companions of Grace International · ${DEC17_ADDRESS}`;
        payload.updatedAt = new Date().toISOString();
        await configs.update({ documentId: config.documentId, data: { payload } });
        await configs.publish({ documentId: config.documentId });
      }
    }
    await store.set({ key: 'review-2026-12-17', value: new Date().toISOString() });
    strapi.log.info('Applied review content update (17 Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Review content update (17 Dec 2026) failed: ${String(error)}`);
  }
}

/**
 * One-time update from 17 Dec 2026: the client wants the menu to stay at the top of the screen
 * while scrolling, so the "Sticky header" setting is switched on. It can still be changed later in
 * the admin (Site setup > Header). Runs once per database.
 */
async function applyStickyHeaderDec17(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'sticky-header-2026-12-17' })) return;
  try {
    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const config = await configs.findFirst({ status: 'published' });
    const configDraft = await configs.findFirst({ status: 'draft' });
    if (config?.payload && typeof config.payload === 'object' && config.payload.header?.sticky !== true) {
      if (!sameContent(config, configDraft, ['payload'])) {
        strapi.log.warn('Sticky header update (17 Dec 2026): site configuration has unpublished edits; tick "Sticky header" in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(config.payload));
        payload.header = { ...(payload.header || {}), sticky: true };
        payload.updatedAt = new Date().toISOString();
        await configs.update({ documentId: config.documentId, data: { payload } });
        await configs.publish({ documentId: config.documentId });
      }
    }
    await store.set({ key: 'sticky-header-2026-12-17', value: new Date().toISOString() });
    strapi.log.info('Applied sticky header update (17 Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Sticky header update (17 Dec 2026) failed: ${String(error)}`);
  }
}

/**
 * One-time update from 17 Dec 2026: no two stories share a photo. The Abhilash and Blessena
 * stories used the same India photo as the India video story; they now use their own portraits.
 * The Stories page banner also used that photo, so it moves to the community photo. Stories or
 * settings someone has already changed are left alone. Runs once per database.
 */
const DEC17_STORY_PHOTOS: Array<[string, string, string]> = [
  ['abhilash-pappala-story', 'abhilash-pappala.jpg', 'Abhilash Pappala'],
  ['blessena-story', 'blessena.jpg', 'Blessena'],
];

async function applyStoryPhotosDec17(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'cogi-content-updates' });
  if (await store.get({ key: 'story-photos-2026-12-17b' })) return;
  try {
    const docs: any = strapi.documents('api::story.story' as any);
    const keys = ['title', 'summary', 'body', 'country', 'featured', 'videoUrl'];
    for (const [slug, file, alt] of DEC17_STORY_PHOTOS) {
      const live = await docs.findFirst({ status: 'published', filters: { slug }, populate: ['thumbnail'] });
      if (!live) continue;
      const current = String(live.thumbnail?.name || '');
      if (current && !/^cogi-india\./i.test(current)) continue;
      const draft = await docs.findFirst({ status: 'draft', filters: { slug } });
      if (!sameContent(live, draft, keys)) {
        strapi.log.warn(`Story photo update: "${live.title}" has unpublished edits; change its photo in the admin.`);
        continue;
      }
      const mediaId = await uploadSeedPhoto(strapi, file, alt);
      if (!mediaId) continue;
      await docs.update({ documentId: live.documentId, data: { thumbnail: mediaId } });
      await docs.publish({ documentId: live.documentId });
    }

    const configs: any = strapi.documents('api::site-config.site-config' as any);
    const config = await configs.findFirst({ status: 'published' });
    const configDraft = await configs.findFirst({ status: 'draft' });
    const storiesPage = config?.payload?.copy?.storiesPage;
    if (storiesPage && /\/images\/cogi-india\.(jpe?g|png)$/i.test(String(storiesPage.imageUrl || ''))) {
      if (!sameContent(config, configDraft, ['payload'])) {
        strapi.log.warn('Story photo update: site configuration has unpublished edits; change the Stories page banner in the admin.');
      } else {
        const payload = JSON.parse(JSON.stringify(config.payload));
        payload.copy.storiesPage.imageUrl = '/images/cogi-community.jpg';
        payload.updatedAt = new Date().toISOString();
        await configs.update({ documentId: config.documentId, data: { payload } });
        await configs.publish({ documentId: config.documentId });
      }
    }
    await store.set({ key: 'story-photos-2026-12-17b', value: new Date().toISOString() });
    strapi.log.info('Applied story photo update (17 Dec 2026).');
  } catch (error) {
    strapi.log.warn(`Story photo update (17 Dec 2026) failed: ${String(error)}`);
  }
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureRolePermissions(strapi, 'public');
    await ensureRolePermissions(strapi, 'authenticated');
    await ensureAuthUser(strapi, 'admin@cogi.local', 'admin123', 'cogi-admin');
    await ensureAuthUser(strapi, 'jamuna2580james@gmail.com', 'Qwert@123', 'jamuna');

    await seedSingleType(strapi, 'api::homepage.homepage', SEED_HOMEPAGE);
    await seedSingleType(strapi, 'api::global-setting.global-setting', {
      organizationName: 'Companions of Grace International',
      tagline: 'Equipping Healthcare Professionals for Kingdom Engagement',
      primaryEmail: 'info@coginternational.org',
      mission:
        "Inspire and enable transformation so healthcare professionals think, live, and work missionally — reflecting God's love and ushering in His Kingdom in every place they serve.",
      vision: 'Communities of Grace among healthcare professionals worldwide.',
    });
    await seedCollection(strapi, 'api::program.program', SEED_PROGRAM);
    await seedCollection(strapi, 'api::news-article.news-article', SEED_NEWS_ARTICLE);
    await applyReviewNov30(strapi);
    await applyReviewDec9(strapi);
    await applyContentDec10(strapi);
    await applyReviewDec10(strapi);
    await applyReviewDec16(strapi);
    await applyReviewDec17(strapi);
    await applyStickyHeaderDec17(strapi);
    await applyStoryPhotosDec17(strapi);

    strapi.log.info('COGI public API permissions configured.');
  },
};
