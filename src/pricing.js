// Packages and prices for /pricing. Plain data, like src/services.js: the page, its markdown
// version and the project form all read from here, so a price is changed in one place.
//
// PLACEHOLDER: the Business and Premium website prices are decided. Every other price, description
// and point below is a stand-in. Settle them before this page goes live.

// Nepali rupees, grouped the way they are written in Nepal: Rs 1,00,000.
export const money = (n) => `Rs\u00a0${n.toLocaleString('en-IN')}`;

const PROMISE = 'You approve the scope, timeline and price in writing before any work starts.';
export const COPY = {
  title: 'Pricing',
  lede: `Pick a website package, an SEO package, or both together. ${PROMISE}`,
  promise: PROMISE,
};

// The cards are laid out for five points each, short enough to stay on one line (about 28
// characters), and a description of one line. `recommended` gets the white button, `from` marks a
// starting price, `vary` is a line about the price shown below a group's cards, and
// `services` are the project-form choices a package fills in.
export const GROUPS = [
  {
    id: 'website',
    label: 'Web development',
    short: 'Websites',
    heading: 'Website packages.',
    intro: 'A one-time price to design, build and launch your site.',
    unit: 'one-time',
    vary: 'Price may vary with your requirements.',
    services: ['Website'],
    plans: [
      {
        id: 'website-starter',
        name: 'Starter',
        for: 'Get your business online.',
        price: 20000,
        features: [
          'Design made for your brand',
          'Works on every screen',
          'Contact form and WhatsApp',
          'Basic SEO setup',
          'Support after launch',
        ],
      },
      {
        id: 'website-business',
        name: 'Business',
        for: 'Turn visitors into enquiries.',
        price: 50000,
        recommended: true,
        features: [
          'Everything in Starter',
          'Full SEO and AI search setup',
          'Edit your own content',
          'Enquiry tracking',
          'Priority support',
        ],
      },
      {
        id: 'website-premium',
        name: 'Premium',
        for: 'Sell and take bookings online.',
        price: 100000,
        features: [
          'Everything in Business',
          'Online store or bookings',
          'Custom animation',
          'Nepali and English versions',
          'Extended support',
        ],
      },
    ],
  },
  {
    id: 'seo',
    label: 'SEO',
    short: 'SEO',
    heading: 'SEO packages.',
    intro: 'Ongoing monthly work, with a plain-language report.',
    unit: 'per month',
    services: ['SEO & paid ads'],
    plans: [
      {
        id: 'seo-local',
        name: 'Local',
        for: 'Get found in your area.',
        price: 10000,
        features: [
          'Technical check and fixes',
          'Google Business Profile',
          'Local search targeting',
          'Page updates every month',
          'Monthly report',
        ],
      },
      {
        id: 'seo-growth',
        name: 'Growth',
        for: 'More enquiries from Google.',
        price: 30000,
        recommended: true,
        features: [
          'Everything in Local',
          'New articles every month',
          'More pages improved',
          'Competitor tracking',
          'Monthly review call',
        ],
      },
      {
        id: 'seo-ai',
        name: 'Search and AI',
        for: 'Show up in Google and AI.',
        price: 50000,
        services: ['SEO & paid ads', 'AI & automation'],
        features: [
          'Everything in Growth',
          'Visibility in AI answers',
          'Links and brand mentions',
          'More articles every month',
          'Quarterly growth plan',
        ],
      },
    ],
  },
];

const find = (id) => GROUPS.flatMap((g) => g.plans).find((p) => p.id === id);

// One website and one SEO package bought together. The saving shown is worked out from the
// two prices above, so it can't fall out of step with them.
export const BUNDLE = {
  id: 'website-and-seo',
  name: 'Website + SEO',
  heading: 'Launch the site, then grow it.',
  copy: 'The Business website and three months of Growth SEO, from the same team.',
  website: 'website-business',
  seo: 'seo-growth',
  months: 3,
  price: 120000,
  services: ['Website', 'SEO & paid ads'],
};

export function bundleParts() {
  const site = find(BUNDLE.website);
  const seo = find(BUNDLE.seo);
  const separate = site.price + seo.price * BUNDLE.months;
  return {
    parts: [
      [`${site.name} website`, money(site.price)],
      [`${seo.name} SEO, ${BUNDLE.months} months`, money(seo.price * BUNDLE.months)],
    ],
    separate,
    saving: separate - BUNDLE.price,
  };
}

export const lowest = (group) => Math.min(...group.plans.map((p) => p.price));
export const groupById = (id) => GROUPS.find((g) => g.id === id);
export const planHref = (plan) => `/start?plan=${plan.id}`;

// What the project form fills in when someone arrives from a package (/start?plan=<id>).
export function planChoice(id) {
  if (id === BUNDLE.id) return { name: `${BUNDLE.name} (${money(BUNDLE.price)})`, services: BUNDLE.services };
  for (const g of GROUPS) {
    const p = g.plans.find((x) => x.id === id);
    if (p) return { name: `${g.label}: ${p.name} (${p.from ? 'from ' : ''}${money(p.price)} ${g.unit})`, services: p.services || g.services };
  }
  return null;
}

export const FAQ = [
  ['Can I start with a website and add SEO later?', 'Yes. Every website package includes SEO setup at launch. A monthly SEO package carries on from there with new content, improvements and reports, whenever you are ready.'],
  ['What if my project doesn’t fit a package?', 'Tell us what you need and we write a fixed-scope proposal for it. Large online stores, web apps, mobile apps, audits, paid ads and AI automation are all quoted this way.'],
  ['Can the price change after we start?', 'The price covers the scope you approve in writing. If you ask for something outside it, we quote that separately before doing it.'],
  ['Do SEO packages include ad spend?', 'No. SEO packages cover search work only. If you also run ads with us, the ad spend stays in your own Google and Meta accounts.'],
  ['Do you guarantee a number one ranking?', 'No, and nobody honestly can. Technical fixes can show within weeks, and competitive searches usually build over several months. You see the progress in every monthly report.'],
];
