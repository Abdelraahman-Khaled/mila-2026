// Site content: contact details, services, sectors, case studies, problems and articles.
// Extracted verbatim from the original build.

export const CONTACT = {
  phone: "+966 53 593 0419",
  tel: "+966535930419",
  email: "info@milaknights.com",
  base: "Olaya, Riyadh, Saudi Arabia",
  years: 7,
  markets: ["Saudi Arabia", "United Arab Emirates", "United Kingdom", "Syria"],
};

export const SERVICES = [
  {
    id: "identity",
    name: "Brand identity",
    line: "Logos, type and visual systems that carry a practice's values.",
  },
  {
    id: "social",
    name: "Social media",
    line: "Planning, design and publishing of clear, educational content.",
  },
  {
    id: "content",
    name: "Content & copy",
    line: "Website copy and long-form articles written for people and search.",
  },
  {
    id: "video",
    name: "Video production",
    line: "Short-form video that explains care in a doctor's own voice.",
  },
  {
    id: "web",
    name: "Web development",
    line: "Sites for doctors, clinics and medical complexes, built to be found.",
  },
  {
    id: "seo",
    name: "SEO",
    line: "Technical health, indexing and keywords that put a practice on page one.",
  },
  {
    id: "ads",
    name: "Paid campaigns",
    line: "Campaigns built to start conversations, not just collect impressions.",
  },
  {
    id: "chatbot",
    name: "AI chatbot",
    line: "An assistant that answers patient questions around the clock.",
  },
  {
    id: "profile",
    name: "Company profile",
    line: "Profiles that present a brand to partners and distributors.",
  },
];

export const getService = (e) => SERVICES.find((t) => t.id === e);

export const SECTORS = [
  {
    id: "bariatric",
    name: "Bariatric surgery",
    parent: "healthcare",
  },
  {
    id: "msk",
    name: "Orthopaedics & mobility",
    parent: "healthcare",
  },
  {
    id: "aesthetics",
    name: "Dermatology & aesthetics",
    parent: "healthcare",
  },
  {
    id: "complex",
    name: "Medical complexes",
    parent: "healthcare",
  },
  {
    id: "branding",
    name: "Brand identity",
    parent: "branding",
  },
];

export const getSector = (e) => SECTORS.find((t) => t.id === e);

export const SLOTS = [
  {
    id: "slot-a",
    note: "Reserved for non-medical work",
  },
  {
    id: "slot-b",
    note: "Reserved for non-medical work",
  },
  {
    id: "slot-c",
    note: "Reserved for non-medical work",
  },
];

export const PROJECTS = [
  {
    slug: "dr-alsaigh",
    board:
      "Bariatric surgeon, Riyadh. Starting point: zero page-one keywords, about 13 indexed pages, 72% site health.",
    big: "177",
    result: "keywords on Google page one in under five months",
    handle: "",
    name: "Dr. Abdulrahman Al-Saigh",
    short: "Dr. Al-Saigh",
    ar: "\u062F. \u0639\u0628\u062F\u0627\u0644\u0631\u062D\u0645\u0646 \u0627\u0644\u0635\u0627\u064A\u063A",
    sector: "bariatric",
    place: "Riyadh",
    period: "Mar \u2013 Jul 2026 \xB7 under 5 months",
    services: ["social", "video", "web", "seo", "ads"],
    logo: "logo-saigh",
    cover: "web-saigh",
    headline: "From zero to page one.",
    summary:
      "Social media, video production, website development, SEO and campaigns for a bariatric surgeon in Riyadh.",
    metrics: [
      {
        v: "177",
        l: "keywords on Google page one",
        from: "from zero",
      },
      {
        v: "9,000+",
        l: "daily impressions on Google",
        from: "from zero",
      },
      {
        v: "111",
        l: "indexed pages",
        from: "from about 13",
      },
      {
        v: "95%",
        l: "site health on Semrush",
        from: "from 72%",
      },
    ],
    extra: "Plus 40 articles published and around 50 clicks a day.",
    perspective: {
      source: "Dr. Al-Saigh \xB7 SEO \xB7 Mar\u2013Jul 2026",
      rows: [
        {
          v: "40",
          l: "articles published",
          conv: 1,
          biz: 0.18,
        },
        {
          v: "9,000+",
          l: "daily impressions",
          conv: 0.82,
          biz: 0.26,
        },
        {
          v: "111",
          l: "pages indexed",
          conv: 0.5,
          biz: 0.2,
        },
        {
          v: "177",
          l: "keywords on page one",
          conv: 0.22,
          biz: 2.1,
          hero: true,
        },
      ],
      convNote: "The activity report: how much was made.",
      bizNote: "The business read: where patients now find him.",
    },
    web: [
      {
        img: "web-saigh",
        url: "aalsaigh.com/ar",
        href: "https://aalsaigh.com/ar",
      },
    ],
    proof: {
      img: "saigh-whatsapp",
      date: "Thu, 3 Sep",
      quote:
        "Someone came into the clinic today saying he found us through ChatGPT.",
      ar: "\u062C\u0627\u0646\u064A \u0648\u0627\u062D\u062F \u0627\u0644\u064A\u0648\u0645 \u0641 \u0627\u0644\u0639\u064A\u0627\u062F\u0629 \u064A\u0642\u0648\u0644 \u062C\u064A\u062A \u0639\u0646 \u0637\u0631\u064A\u0642 \u0634\u0627\u062A GPT",
    },
    links: [
      {
        l: "aalsaigh.com",
        href: "https://aalsaigh.com/ar",
      },
    ],
    relevance:
      "Relevant for specialists whose patients research long before they book.",
  },
  {
    slug: "dr-almunifi",
    board:
      "Bariatric surgeon, Riyadh. A 27-day paid campaign, 1 to 27 July 2026.",
    big: "53",
    result: "conversations with prospective patients from one campaign",
    handle: "@dralmunifi",
    name: "Dr. Abdullah Almunifi",
    short: "Dr. Almunifi",
    ar: "\u062F. \u0639\u0628\u062F\u0627\u0644\u0644\u0647 \u0627\u0644\u0645\u0646\u064A\u0641\u064A",
    sector: "bariatric",
    place: "Riyadh",
    period: "Campaign \xB7 1 \u2013 27 Jul 2026",
    services: ["identity", "social", "web", "seo", "ads"],
    logo: "logo-munifi",
    cover: "web-munifi",
    headline: "53 conversations in 27 days.",
    summary:
      "Visual identity, social, website, SEO and paid campaigns for a bariatric surgeon in Riyadh.",
    funnel: [
      {
        v: "255,308",
        l: "ad impressions",
      },
      {
        v: "107,849",
        l: "people reached",
      },
      {
        v: "750",
        l: "clicks",
      },
      {
        v: "53",
        l: "conversations with prospective patients",
        hi: true,
      },
    ],
    perspective: {
      source: "Dr. Almunifi \xB7 paid campaign \xB7 1\u201327 Jul 2026",
      rows: [
        {
          v: "255,308",
          l: "ad impressions",
          conv: 1,
          biz: 0.17,
        },
        {
          v: "107,849",
          l: "people reached",
          conv: 0.72,
          biz: 0.17,
        },
        {
          v: "750",
          l: "clicks",
          conv: 0.36,
          biz: 0.24,
        },
        {
          v: "53",
          l: "conversations with prospective patients",
          conv: 0.18,
          biz: 2.1,
          hero: true,
        },
      ],
      convNote: "The reach report: big numbers, little meaning.",
      bizNote:
        "The business read: about 1 in 14 clicks became a patient conversation.",
    },
    identity: true,
    web: [
      {
        img: "web-munifi",
        url: "almunifi.com/ar",
        href: "https://almunifi.com/ar",
      },
    ],
    links: [
      {
        l: "almunifi.com",
        href: "https://almunifi.com/ar",
      },
      {
        l: "@dralmunifi",
        href: "https://www.instagram.com/dralmunifi",
      },
    ],
    relevance:
      "Relevant for practices that already have reach and need it to turn into enquiries.",
  },
  {
    slug: "neuskin",
    board: "Premium skin-care clinics, Riyadh.",
    big: "",
    result: "One team running social, video, web, SEO and ads",
    handle: "@neuskinclinic.ksa",
    name: "NeuSkin Clinic",
    short: "NeuSkin",
    ar: "\u0639\u064A\u0627\u062F\u0627\u062A \u0646\u064A\u0648\u0633\u0643\u0646",
    sector: "aesthetics",
    place: "Riyadh",
    services: ["social", "video", "web", "seo", "ads"],
    logo: "logo-neuskin",
    cover: "neuskin-peel",
    headline: "The whole digital presence, run end to end.",
    summary:
      "Social content, video, an SEO-optimised website and campaigns.",
    social: ["neuskin-glow", "neuskin-peel"],
    video: [
      {
        img: "vid-neuskin-1",
        href: "https://drive.google.com/file/d/1LftreQP8Nvj1PYFfsNYLwwUfbH4Liezu/view",
      },
      {
        img: "vid-neuskin-2",
        href: "https://drive.google.com/file/d/1LftreQP8Nvj1PYFfsNYLwwUfbH4Liezu/view",
      },
      {
        img: "vid-neuskin-3",
        href: "https://drive.google.com/file/d/1LftreQP8Nvj1PYFfsNYLwwUfbH4Liezu/view",
      },
    ],
    web: [
      {
        img: "web-neuskin",
        url: "neuskin.me",
        href: "https://neuskin.me",
      },
    ],
    links: [
      {
        l: "neuskin.me",
        href: "https://neuskin.me",
      },
      {
        l: "@neuskinclinic.ksa",
        href: "https://www.instagram.com/neuskinclinic.ksa",
      },
    ],
    relevance:
      "Relevant for premium clinics that want one team accountable for every channel.",
  },
  {
    slug: "dr-balhareth",
    board: "Consultant orthopaedic surgeon, Riyadh.",
    big: "",
    result: "Educational content, video, campaigns and an SEO-ready website",
    handle: "@dr_balhareth123",
    name: "Dr. Mohammed Balhareth",
    short: "Dr. Balhareth",
    ar: "\u062F. \u0645\u062D\u0645\u062F \u0628\u0627\u0644\u062D\u0627\u0631\u062B",
    sector: "msk",
    place: "Riyadh",
    services: ["social", "video", "ads", "web", "seo"],
    logo: "logo-balhareth",
    cover: "balhareth-hip-fracture",
    headline: "Orthopaedic expertise, explained clearly.",
    summary:
      "Full digital presence for a consultant orthopaedic surgeon: educational social content, campaigns and an SEO-optimised website.",
    social: [
      "balhareth-portrait",
      "balhareth-hip-fracture",
      "balhareth-5-questions",
      "balhareth-hip-or-back",
    ],
    video: [
      {
        img: "vid-balhareth",
        href: "https://drive.google.com/drive/folders/18uTW2iXb6w3jda5rQeUMSUdwvt5VKtcJ",
      },
    ],
    links: [
      {
        l: "dr-balharethclinic.com",
        href: "https://dr-balharethclinic.com/",
      },
      {
        l: "@dr_balhareth123",
        href: "https://www.instagram.com/dr_balhareth123",
      },
    ],
    relevance:
      "Relevant for surgeons whose patients need to understand a procedure before they trust it.",
  },
  {
    slug: "qawam",
    board: "Healthcare practice, Saudi Arabia.",
    big: "",
    result:
      "Consistent educational design and video in the audience\u2019s language",
    handle: "",
    name: "Qawam \xB7 Dr. Ahmed Alghamdi",
    short: "Qawam",
    ar: "\u0642\u0648\u0627\u0645 \xB7 \u062F. \u0623\u062D\u0645\u062F \u0627\u0644\u063A\u0627\u0645\u062F\u064A",
    sector: "msk",
    place: "Saudi Arabia",
    services: ["social", "video", "content"],
    logo: "logo-qawam",
    cover: "qawam-simple-move",
    headline: "Medical information in the audience's own language.",
    summary:
      "Consistent, educational visual content and video that make medical information feel close to the audience.",
    social: [
      "qawam-simple-move",
      "qawam-impingement",
      "qawam-knee",
      "qawam-groin",
    ],
    video: [
      {
        img: "vid-qawam",
        href: "https://drive.google.com/drive/folders/15F-XEn9X9c9ZL0A4qFTZAiDyuCPmSoY6",
      },
    ],
    links: [],
    relevance:
      "Relevant for practices building trust through education before the first visit.",
  },
  {
    slug: "osrt-almajd",
    board: "Medical complex with 11 clinics, Riyadh.",
    big: "",
    result: "One website for all 11 clinics, designed and written in full",
    handle: "@almajdfamily",
    name: "Osrt Almajd Medical Complex",
    short: "Osrt Almajd",
    ar: "\u0645\u062C\u0645\u0639 \u0623\u0633\u0631\u0629 \u0627\u0644\u0645\u062C\u062F \u0627\u0644\u0637\u0628\u064A",
    sector: "complex",
    place: "Riyadh \xB7 11 clinics",
    services: ["web", "content"],
    cover: "web-osrt",
    headline: "Eleven clinics. One front door.",
    summary:
      "The complex's full website: every design and every line of content.",
    web: [
      {
        img: "web-osrt",
        url: "osrtalmajd.com.sa",
        href: "https://osrtalmajd.com.sa/",
      },
    ],
    links: [
      {
        l: "osrtalmajd.com.sa",
        href: "https://osrtalmajd.com.sa/",
      },
      {
        l: "@almajdfamily",
        href: "https://www.instagram.com/almajdfamily",
      },
    ],
    relevance:
      "Relevant for multi-specialty groups that need one coherent site across departments.",
  },
  {
    slug: "remedium",
    board:
      "Korean filler brand, with its exclusive distributor in Saudi Arabia.",
    big: "",
    result:
      "Content, campaigns, website and company profile for the Saudi market",
    handle: "@remedium_ksa",
    name: "ReMedium KSA",
    short: "ReMedium",
    ar: "\u0631\u064A\u0645\u064A\u062F\u064A\u0648\u0645",
    sector: "aesthetics",
    place: "Saudi Arabia \xB7 with the exclusive distributor",
    services: ["social", "seo", "web", "ads", "profile"],
    cover: "remedium-splash",
    headline: "A Korean filler, introduced to Saudi Arabia.",
    summary:
      "Building the digital presence of a Korean filler brand with its exclusive Saudi distributor: content, campaigns, website and company profile.",
    social: [
      "remedium-splash",
      "remedium-depth",
      "remedium-purity",
      "remedium-beauty-roots",
    ],
    links: [
      {
        l: "Company profile (flipbook)",
        href: "https://publuu.com/flip-book/902608/2606017",
      },
      {
        l: "@remedium_ksa",
        href: "https://www.instagram.com/remedium_ksa",
      },
    ],
    relevance:
      "Relevant for medical and aesthetic brands entering the Saudi market through a distributor.",
  },
];

export const getProject = (e) => PROJECTS.find((t) => t.slug === e);

export const PROBLEMS = [
  {
    id: "found",
    piece: "rook",
    sq: "b6",
    result: "Dr. Al-Saigh: 177 keywords on Google page one",
    q: "Patients search. They don't find us.",
    services: ["seo", "web", "content"],
    proof: ["dr-alsaigh"],
  },
  {
    id: "convert",
    piece: "queen",
    sq: "d7",
    result: "Dr. Almunifi: 53 patient conversations in 27 days",
    q: "Plenty of reach. Not enough conversations.",
    services: ["ads", "web"],
    proof: ["dr-almunifi"],
  },
  {
    id: "same",
    piece: "bishop",
    sq: "f6",
    result: "Dr. Almunifi: full visual identity",
    q: "We look like every other clinic.",
    services: ["identity", "social"],
    proof: ["dr-almunifi", "neuskin"],
  },
  {
    id: "explain",
    piece: "pawn",
    sq: "h7",
    result: "Dr. Balhareth and Qawam: educational content and video",
    q: "Our expertise is hard to explain in a post.",
    services: ["social", "video", "content"],
    proof: ["dr-balhareth", "qawam"],
  },
  {
    id: "questions",
    piece: "pawn",
    sq: "a4",
    result: "NeuSkin: an AI chatbot answering client questions",
    q: "Questions arrive faster than we can answer.",
    services: ["chatbot"],
    proof: ["neuskin"],
  },
  {
    id: "launch",
    piece: "rook",
    sq: "e4",
    result: "ReMedium: built for the Saudi market with its distributor",
    q: "We're launching a product into a new market.",
    services: ["profile", "social", "seo", "web", "ads"],
    proof: ["remedium"],
  },
  {
    id: "door",
    piece: "bishop",
    sq: "g4",
    result: "Osrt Almajd: one website for 11 clinics",
    q: "Many clinics, no single front door.",
    services: ["web", "content"],
    proof: ["osrt-almajd"],
  },
];

export const ARTICLES = [
  {
    slug: "the-255308-problem",
    sample: true,
    cover: "red-abstract",
    kicker: "Measurement",
    title: "The 255,308 problem",
    dek: "Why reach is the wrong headline for a clinic's campaign report.",
    read: "4 min",
    body: [
      [
        "p",
        "A campaign for a Riyadh bariatric surgeon delivered 255,308 impressions in 27 days. It's the biggest number in the report, so it's the one most reports would lead with.",
      ],
      [
        "p",
        "It's also the least useful. Impressions tell you a screen lit up. They don't tell you a patient picked up the phone.",
      ],
      ["h", "Follow the number down"],
      [
        "p",
        "The same campaign reached 107,849 people, earned 750 clicks and started 53 conversations with prospective patients. Read from the bottom, the story changes: roughly one conversation for every 14 clicks.",
      ],
      ["q", "Most reports lead with the 255,308. We lead with the 53."],
      [
        "p",
        "That's the number a clinic's front desk feels, and the one worth optimising. Creative, targeting and landing pages should all be judged by whether they move it.",
      ],
      ["h", "What this changes"],
      [
        "p",
        "When the conversation is the goal, budget decisions get simpler. You stop paying for attention you can't use, and you start testing the things that actually change the outcome.",
      ],
    ],
  },
  {
    slug: "patients-ask-ai-first",
    sample: true,
    cover: "web-saigh",
    kicker: "Search",
    title: "Patients now ask AI before they ask the clinic",
    dek: "What one WhatsApp message tells us about search in 2026.",
    read: "3 min",
    body: [
      [
        "p",
        "In September, a surgeon we work with sent a short message: a patient had walked into the clinic saying he'd found him through ChatGPT.",
      ],
      [
        "p",
        "It's one anecdote, but it points somewhere real. The same site had gone from zero to 177 keywords on Google's first page in under five months, with 111 indexed pages and 40 published articles.",
      ],
      ["h", "Structured, credible, findable"],
      [
        "p",
        "AI assistants and search engines reward the same things: clear structure, technical health and genuinely useful answers. A site that's easy for Google to understand tends to be easier for an assistant to cite.",
      ],
      [
        "q",
        "Being found is no longer one channel. It's every place a patient asks a question.",
      ],
      [
        "p",
        "For specialists, that means treating content as infrastructure, not decoration.",
      ],
    ],
  },
  {
    slug: "a-website-is-a-front-desk",
    sample: true,
    cover: "web-osrt",
    kicker: "Web",
    title: "A medical website is a front desk, not a brochure",
    dek: "Designing for the moment a patient decides to get in touch.",
    read: "3 min",
    body: [
      [
        "p",
        "A brochure describes. A front desk directs. Most medical websites are built like the first and judged like the second.",
      ],
      ["h", "Three questions every page should answer"],
      [
        "p",
        "Am I in the right place? Can I trust this doctor? What do I do next? If a page can't answer all three in a few seconds, it's decoration.",
      ],
      [
        "q",
        "The best clinic sites feel less like a catalogue and more like a calm receptionist.",
      ],
      [
        "p",
        "For multi-specialty complexes, the challenge multiplies: many departments, one door. Structure matters more than style.",
      ],
    ],
  },
  {
    slug: "five-questions-before-ads",
    sample: true,
    cover: "knight-photo",
    kicker: "Paid ads",
    title: "Five questions to answer before you spend on ads",
    dek: "The cheapest campaign is the one you planned properly.",
    read: "4 min",
    body: [
      [
        "p",
        "Most wasted ad budgets fail before the first impression is served. The questions below take an hour to answer and can save months of spend.",
      ],
      ["h", "1. What exactly should happen after the click?"],
      [
        "p",
        "A call, a WhatsApp message, a booking. Pick one. A campaign with three goals usually achieves none of them.",
      ],
      ["h", "2. Who is this not for?"],
      [
        "p",
        "Excluding the wrong audience is as valuable as targeting the right one, especially for premium services.",
      ],
      ["h", "3. What does a good conversation cost?"],
      [
        "p",
        "Know the value of a new customer before you decide what you're willing to pay to start a conversation with one.",
      ],
      ["q", "Reach is a cost. Conversations are the return."],
      ["h", "4. Is the landing page ready?"],
      [
        "p",
        "Ads bring people to the door. If the page is slow or unclear, the budget leaks there.",
      ],
      ["h", "5. How will you know in week two?"],
      [
        "p",
        "Agree the one number you'll judge the campaign by, and review it weekly, not at the end of the month.",
      ],
    ],
  },
  {
    slug: "one-line-not-ten-slogans",
    sample: true,
    cover: "neuskin-glow",
    kicker: "Branding",
    title: "Your brand needs one line, not ten slogans",
    dek: "Positioning is a decision, not a tagline competition.",
    read: "3 min",
    body: [
      [
        "p",
        "When a brand says ten things, customers remember none. The strongest brands own a single idea and repeat it everywhere.",
      ],
      ["h", "Start with what only you can say"],
      [
        "p",
        "If a competitor could put their logo on your line, it isn't positioning. It's filler.",
      ],
      [
        "q",
        "A brand is what people repeat about you when you're not in the room.",
      ],
      [
        "p",
        "Once the line is clear, design and content get easier: every post, page and ad has one job, to prove it.",
      ],
    ],
  },
  {
    slug: "video-for-doctors",
    sample: true,
    cover: "vid-balhareth",
    kicker: "Social & video",
    title: "Short-form video for doctors: explain, don't perform",
    dek: "Trust is built in thirty seconds of clarity, not in trends.",
    read: "3 min",
    body: [
      [
        "p",
        "Patients don't follow doctors for entertainment. They follow them to understand what's happening in their own bodies.",
      ],
      ["h", "One question per video"],
      [
        "p",
        '"Is this pain from my hip or my back?" is a better script than a general overview of orthopaedics.',
      ],
      [
        "q",
        "The best medical content answers the question the patient was too nervous to ask.",
      ],
      [
        "p",
        "Keep it short, keep it honest, and end with a clear next step. Consistency beats production value.",
      ],
    ],
  },
];

export const getArticle = (e) => ARTICLES.find((t) => t.slug === e);

export const CONTACT_WHO = [
  "Doctor or specialist",
  "Clinic",
  "Medical complex",
  "Medical or aesthetic brand",
  "Another sector",
];

export const TICKER = [
  "177 keywords on Google page one",
  "53 patient conversations in 27 days",
  "9,000+ daily Google impressions",
  "95% site health",
  "111 indexed pages",
  "255,308 ad impressions",
  "1 website for 11 clinics",
  `${CONTACT.years} years \xB7 ${CONTACT.markets.length} markets`,
];

