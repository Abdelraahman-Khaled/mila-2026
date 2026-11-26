// Questions, answers and plan templates for the free game-plan tool.

export const GP_BUSINESS = [
  {
    id: "clinic",
    l: "Clinic or medical centre",
  },
  {
    id: "doctor",
    l: "Doctor or specialist",
  },
  {
    id: "store",
    l: "E-commerce store",
  },
  {
    id: "food",
    l: "Restaurant or café",
  },
  {
    id: "realestate",
    l: "Real estate",
  },
  {
    id: "other",
    l: "Something else",
  },
];

export const GP_NEEDS = [
  {
    id: "found",
    l: "Get found on Google",
  },
  {
    id: "leads",
    l: "More enquiries and bookings",
  },
  {
    id: "brand",
    l: "A brand that looks premium",
  },
  {
    id: "social",
    l: "Social media that works",
  },
  {
    id: "site",
    l: "A website that converts",
  },
  {
    id: "launch",
    l: "Launch something new",
  },
];

export const GP_STAGES = [
  {
    id: "zero",
    l: "Starting from zero",
  },
  {
    id: "stuck",
    l: "We're active, results are weak",
  },
  {
    id: "scale",
    l: "It works, we want to scale",
  },
];

export const GP_PLANS = {
  found: {
    services: ["seo", "content", "web"],
    read: "Your customers are already searching. Right now they're finding someone else.",
    moves: [
      "Technical audit: speed, indexing and site health, fixed first.",
      "Keyword map of what your customers actually type, by intent.",
      "A publishing rhythm of pages and articles built to rank, not to fill space.",
    ],
    kpis: [
      "Keywords on page one",
      "Daily search impressions and clicks",
      "Indexed pages and site health",
    ],
    proof: {
      slug: "dr-alsaigh",
      line: "Dr. Al-Saigh went from zero to 177 keywords on Google page one in under five months.",
    },
  },
  leads: {
    services: ["ads", "web"],
    read: "Attention isn't the problem. Turning it into conversations is.",
    moves: [
      "Rebuild campaigns around one action: a message, a call or a booking.",
      "A focused landing page with a single, obvious next step.",
      "Weekly reporting on cost per conversation, not reach.",
    ],
    kpis: [
      "Conversations and bookings",
      "Cost per conversation",
      "Click to conversation rate",
    ],
    proof: {
      slug: "dr-almunifi",
      line: "One 27-day campaign for Dr. Almunifi started 53 conversations with prospective patients.",
    },
  },
  brand: {
    services: ["identity", "social", "content"],
    read: "When everyone looks the same, price becomes the only difference.",
    moves: [
      "A positioning line that says what only you can say.",
      "A visual identity system: logo, type, colour and rules.",
      "Launch templates so every post looks like the same brand.",
    ],
    kpis: [
      "Brand consistency across channels",
      "Engagement quality",
      "Enquiries that mention the brand",
    ],
    proof: {
      slug: "dr-almunifi",
      line: "We built Dr. Almunifi's visual identity and carried it across social, web and campaigns.",
    },
  },
  social: {
    services: ["social", "video", "content"],
    read: "Posting more won't fix it. Posting with a purpose will.",
    moves: [
      "A content pillar plan tied to what your customers ask before they buy.",
      "Short-form video that explains, not just entertains.",
      "A monthly calendar with design, copy and publishing handled end to end.",
    ],
    kpis: [
      "Saves, shares and replies",
      "Profile visits to enquiries",
      "Video completion rate",
    ],
    proof: {
      slug: "dr-balhareth",
      line: "For Dr. Balhareth we turn complex orthopaedic topics into clear content and video.",
    },
  },
  site: {
    services: ["web", "seo", "content"],
    read: "A website is a front desk. It should direct, not just describe.",
    moves: [
      "Page structure built around the three questions every visitor has.",
      "Copy written for people first and search engines second.",
      "SEO foundations from day one, so the site is built to be found.",
    ],
    kpis: [
      "Enquiries from the site",
      "Time to first action",
      "Search visibility",
    ],
    proof: {
      slug: "osrt-almajd",
      line: "We designed and wrote the full website for Osrt Almajd, a medical complex with 11 clinics.",
    },
  },
  launch: {
    services: ["profile", "social", "web", "ads", "seo"],
    read: "A launch is one shot at a first impression. It needs a plan, not a post.",
    moves: [
      "Market and competitor read before a single design.",
      "Launch kit: company profile, website and social presence.",
      "A paid launch campaign with clear targets for the first 90 days.",
    ],
    kpis: [
      "Launch reach in the right audience",
      "Leads in the first 90 days",
      "Partner and distributor interest",
    ],
    proof: {
      slug: "remedium",
      line: "We're building ReMedium's presence in Saudi Arabia with its exclusive distributor.",
    },
  },
};

export const GP_STAGE_LINES = {
  zero: "Starting from zero is an advantage: no bad habits to undo. We'll build it right the first time.",
  stuck:
    "You've done the work. The issue is direction, so our first job is to cut what isn't moving the numbers.",
  scale:
    "The engine works. Now it's about doubling down on what converts and removing the bottlenecks.",
};

export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

// 8 to 15 digits, with an optional leading + and spaces/dashes/brackets (e.g. +966 53 593 0419).
// Arabic-Indic digits (٠-٩) are accepted too.
export const isPhone = (v) => {
  const s = v.trim();
  const digits = (s.match(/[\d٠-٩]/g) || []).length;
  return /^\+?[\d٠-٩\s()-]+$/.test(s) && digits >= 8 && digits <= 15;
};
