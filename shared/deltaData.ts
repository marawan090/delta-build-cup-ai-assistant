// Verified Delta Build Cup data — the single source of truth for the UI, the
// system prompt, and the MCP tools.
//
// Provenance: extracted 2026-12-29 from the official site
// https://deltabuildcup.pages.dev (the only public source about this event
// found; see README "Data honesty"). Every fact carries:
//   status: 'confirmed'   — explicitly stated as fact on the official site
//           'unconfirmed' — hedged by the site itself (proposed / pending /
//                           coming soon) or absent from public sources;
//                           the assistant MUST caveat these.
//   source_url + quote    — where it came from, verbatim where present.
// Do not edit facts without re-verifying against the official site.

export type FactStatus = 'confirmed' | 'unconfirmed';

export interface Fact {
  fact: string;
  status: FactStatus;
  source_url: string;
  quote: string;
}

export const OFFICIAL_SITE_URL = 'https://deltabuildcup.pages.dev';
export const DATA_EXTRACTED_AT = '2026-12-29';

export const deltaData = {
  "assistant_behavior": {
    "answer_confidently": [
      "What the competition is, organizer (AWS User Group Damanhour), who can enter, team size (1-4), existing projects allowed, any stack initially, AWS only as finalist architecture design with no rebuild/deploy requirement, 5-stage journey, top-10 by valid votes, 80/20 finalist weighting, 5 finalists, in-person Grand Finale with demos/reviews/discussion/awards/networking, principles, partnership types sought."
    ],
    "must_caveat": [
      "Dates: say the site shows 15 March – 3 April 2027 as 'Coming Soon' and the official schedule is still to be announced — never present as final/confirmed.",
      "Venue: Alexandria is proposed, pending confirmation — never name a venue or present Alexandria as final.",
      "Registration: not open yet, no date/deadline/link/fee known.",
      "Prizes/sponsors/judges/speakers/tracks/contact: not published/named yet.",
      "MLH: never claim MLH affiliation, partnership, listing, or approval. If asked: it is not announced on the official site (application under review per organizer context; do not volunteer internal email details unless the app owner approves that wording).",
      "100 participants is a target, not a cap or guarantee.",
      "Do not claim early stages are online; only the finale is stated in-person.",
      "Never import facts from similarly named events (DeltaBuild India, Delta Cup Thailand, Egypt Cities Hackathon, Damanhour City Hackathon)."
    ],
    "not_yet_confirmed_phrasing": {
      "ar": "ده لسه مش مؤكد رسميًا. الموقع الرسمي (deltabuildcup.pages.dev) كاتب إنه جاي قريب / لسه بيتم تأكيده، وتفاصيل التسجيل والجدول الرسمي هيتعلنوا هناك.",
      "en": "That hasn't been officially confirmed yet. The official site (deltabuildcup.pages.dev) currently lists it as coming soon / pending confirmation, and registration details and the official schedule will be announced there."
    },
    "source_citation": "Cite https://deltabuildcup.pages.dev for event facts. Data extracted 2026-12-29; re-verify before demo if site may have updated."
  },
  "competition_rules": [
    {
      "fact": "Stage 1 — Video Showcase: introduce yourself and your project in a video of up to two minutes",
      "quote": "Introduce yourself and your project in a video of up to two minutes.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Stage 2 — Community Voting: community votes for favorites; the ten projects with the highest valid vote counts advance",
      "quote": "The community discovers projects and votes for its favorites. The ten projects with the highest valid vote counts advance.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Stage 3 — Project Evaluation: shortlisted participants share detailed project information; expert jury scores and community votes determine the five finalists",
      "quote": "Shortlisted participants share detailed project information. Expert jury scores and community votes determine the five finalists.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Finalist selection weighting: 80% Expert Jury, 20% Community Voting",
      "quote": "80% Expert Jury / 20% Community Voting",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Stage 4 — AWS Architecture Challenge: finalists design an AWS architecture for their project balancing security, scalability, reliability, and cost",
      "quote": "Finalists design an AWS architecture for their project, balancing security, scalability, reliability, and cost.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "No requirement to rebuild or deploy on AWS: existing projects can stay on current infrastructure",
      "quote": "Existing projects can stay on their current infrastructure without rebuilding or deploying on AWS.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Stage 5 — Grand Finale: five finalist teams present projects and architectures to technical experts and a live audience that takes part in the discussion",
      "quote": "Five finalist teams present their projects and architectures to technical experts and a live audience that takes part in the discussion.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Team size rule: individual entry or team of up to four people",
      "quote": "Yes. Enter individually or as a team of up to four people.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Tracks/categories: none published; open innovation, bring a project built with tools you choose",
      "quote": "Bring an existing project, a prototype, or a new idea, built with the tools you choose.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Detailed judging rubric, winner-selection method at finale, voting rules/valid-vote definition, code of conduct, IP rules: not published",
      "quote": "(absent from page)",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    }
  ],
  "eligibility": [
    {
      "fact": "Eligible groups listed: students, developers, graduates, technology professionals, startup founders, independent builders",
      "quote": "Students / Developers / Graduates / Technology professionals / Startup founders / Independent builders",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Anyone with a technology project or idea is welcome, from students to experienced professionals",
      "quote": "Anyone with a technology project or idea is welcome, from students to experienced professionals.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Enter individually or in a team of up to four",
      "quote": "Enter individually or in a team of up to four.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Any technology stack is welcome in the initial stages",
      "quote": "Any technology stack is welcome in the initial stages.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Existing projects, prototypes, and new ideas are all welcome",
      "quote": "Bring an existing project, a prototype, or a new idea in any technology stack.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Age, nationality/residency, entry fee, and language requirements: not published",
      "quote": "(absent from page)",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    }
  ],
  "event_details": [
    {
      "fact": "Event name: DELTA BUILD CUP",
      "quote": "DELTA  BUILD CUP.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Tagline: The Ultimate Tech Project Competition",
      "quote": "The Ultimate Tech Project Competition",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Slogan: Build your project. Let the community discover it. Prove your engineering.",
      "quote": "Build your project. Let the community discover it. Prove your engineering.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Description: an open technology competition where promising projects meet community-driven discovery, expert evaluation, and real-world cloud architecture challenges",
      "quote": "An open technology competition where promising projects meet community-driven discovery, expert evaluation, and real-world cloud architecture challenges.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Organizer: AWS User Group Damanhour",
      "quote": "Organized by AWS User Group Damanhour",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Positioning: starts from an existing project/prototype/idea rather than a blank slate, unlike a traditional hackathon; participants show how their system can become secure, scalable, reliable, production-ready",
      "quote": "A traditional hackathon starts with a blank slate. DELTA BUILD CUP starts with your project and follows it from community discovery to a live engineering review.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Target participants: 100 (a target, not a stated cap)",
      "quote": "100, Target Participants",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Shortlisted projects: 10",
      "quote": "10, Shortlisted Projects",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Finalist teams: 5",
      "quote": "5, Finalist Teams",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Open to everyone",
      "quote": "Open, to Everyone",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Announced date window displayed on site: 15 March – 3 April 2027 — but site also says Coming Soon / official schedule to be announced, so treat as not final",
      "quote": "Coming Soon  15 March – 3 April 2027",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Grand Finale format: in person",
      "quote": "In Person — Grand Finale.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Grand Finale location: Alexandria, Egypt is the proposed location; venue pending confirmation",
      "quote": "Alexandria, Egypt — Proposed location · Pending confirmation",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Grand Finale includes: live project demonstrations, AWS architecture presentations, expert technical reviews, interactive audience discussions, technical speakers, awards and recognition, networking opportunities",
      "quote": "Live project demonstrations / AWS architecture presentations / Expert technical reviews / Interactive audience discussions / Technical speakers / Awards and recognition / Networking opportunities",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Principles: Community-Powered, Engineering-Driven, Open Innovation",
      "quote": "Community-Powered … Engineering-Driven … Open Innovation",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Engineering principle: technical execution and architectural decisions carry more weight than surface polish",
      "quote": "Technical execution and architectural decisions carry more weight than surface polish.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Partnership opportunities being sought: technology partnerships, financial sponsorship, developer tools and resources, mentorship and technical expertise, prizes and rewards, venue and logistical support, media and community partnerships. No sponsor/partner is named.",
      "quote": "Help Shape the Next Generation of Builders.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Registration details and official competition schedule will be announced soon (not yet published)",
      "quote": "Registration details and the official competition schedule will be announced soon.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "MLH affiliation/approval: not stated on the public site; no MLH listing found. Application under review per organizer context (2026-12-24), NOT approved.",
      "quote": "(absent — no mention of MLH anywhere on the page)",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Prizes: no amounts or prize list published",
      "quote": "Awards and recognition",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Contact channels: none published on the fetched page",
      "quote": "(absent — no email/form/social contact in page text)",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    }
  ],
  "faq": [
    {
      "fact": "Q: Who can participate? A: Anyone with a technology project or idea is welcome, from students to experienced professionals.",
      "quote": "Anyone with a technology project or idea is welcome, from students to experienced professionals.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Q: Can I submit an existing project? A: Yes. Existing projects, prototypes, and new ideas are all welcome.",
      "quote": "Yes. Existing projects, prototypes, and new ideas are all welcome.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Q: Do I need to use AWS from the beginning? A: Any stack in initial stages; only the five finalists design an AWS architecture, with no requirement to rebuild or deploy on AWS.",
      "quote": "You can use any technology stack in the initial stages. Only the five finalists design an AWS architecture, with no requirement to rebuild or deploy their project on AWS.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Q: Can I participate individually? A: Yes, individually or as a team of up to four people.",
      "quote": "Yes. Enter individually or as a team of up to four people.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Q: How are finalists selected? A: Ten projects with most valid votes advance; five finalists selected using 80% expert jury evaluation and 20% community voting.",
      "quote": "The ten projects with the most valid votes advance. Five finalists are selected using 80% expert jury evaluation and 20% community voting.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    },
    {
      "fact": "Q: When does registration open? A: Coming Soon.",
      "quote": "Coming Soon.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Q: Where will the Grand Finale take place? A: Alexandria, Egypt is the proposed location; venue pending confirmation.",
      "quote": "Alexandria, Egypt is the proposed location. The venue is pending confirmation.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    }
  ],
  "meta": {
    "event_name": "DELTA BUILD CUP",
    "extracted_at": "2026-12-29",
    "primary_source_crawled": "2026-12-29 11:10 UTC (per fetch tool)",
    "primary_source_language": "English only (no Arabic version found on the fetched page)",
    "primary_source_url": "https://deltabuildcup.pages.dev",
    "search_findings": "No other public source about THIS Delta Build Cup was found: no MLH listing, no social post, no event-platform page. Similarly named results (DeltaBuild 2026 India/Unstop, Delta Cup 2026 Thailand/Delta Electronics, Delta Build Tartu Estonia, Egypt Cities Hackathon Alexandria & Delta, Damanhour City Hackathon) are DIFFERENT events and must never be merged into answers.",
    "searches_performed": [
      "Delta Build Cup AWS User Group Damanhour",
      "\"Delta Build Cup\" MLH hackathon Egypt",
      "deltabuildcup.pages.dev",
      "\"DELTA BUILD CUP\" مسابقة دمنهور (Arabic)",
      "site:mlh.io \"Delta Build Cup\" OR site:events.mlh.io Damanhour — no results",
      "\"AWS User Group Damanhour\" Meetup",
      "\"Delta Build Cup\" Alexandria Egypt 2027 competition"
    ],
    "sources": [
      {
        "note": "Single-page site as fetched 2026-12-29; all sections (about, how it works, eligibility, finale, principles, partnerships, FAQ) are on this one page. No same-site subpage links were present in the fetched text.",
        "type": "official_event_site",
        "url": "https://deltabuildcup.pages.dev"
      },
      {
        "note": "AWS User Group Damanhour kickoff event (24 Nov 2026). Corroborates the organizer group exists; contains NO Delta Build Cup information. Do not use for event facts.",
        "type": "organizer_group_context_only",
        "url": "https://www.meetup.com/aws-user-group-damanhur/events/317472048/"
      }
    ],
    "status_legend": {
      "confirmed": "Explicitly stated as fact on the official site.",
      "unconfirmed": "Displayed on the site but hedged by the site itself (proposed/pending/coming soon), or absent from public sources. Assistant must caveat."
    },
    "unknowns": [
      "MLH Member Event status: NOT mentioned anywhere on the public site and no MLH listing found. Per organizer context (MLH email 2026-12-24) the application is UNDER REVIEW, not approved. The assistant must never claim MLH affiliation/partnership/approval as confirmed.",
      "Final confirmed dates: the site displays '15 March – 3 April 2027' but also says 'Coming Soon' and 'the official competition schedule will be announced soon', so the date range is announced-but-not-final. Per-stage dates are unknown.",
      "Grand Finale venue: Alexandria, Egypt is only the PROPOSED location; venue pending confirmation. No venue name/address.",
      "Registration: not open. No opening date, deadline, form/link, fee, or process published ('Coming Soon').",
      "Prizes: no amounts, categories, or prize list published. Site only mentions 'Awards and recognition' at the finale and lists 'Prizes and rewards' as a partnership opportunity being sought.",
      "Sponsors/partners: none named. Partnerships are being sought (technology, financial sponsorship, tools, mentorship, prizes, venue/logistics, media).",
      "Tracks/categories: none published. No thematic tracks; any technology stack is welcome in initial stages.",
      "Contact channels: no email, form, or social links found in the fetched page text.",
      "Judges/jury members, speakers: not named ('expert jury', 'technical experts', 'technical speakers' only).",
      "Detailed judging rubric beyond 80% jury / 20% community for finalist selection: not published. How the Grand Finale winner is decided is not stated.",
      "Voting mechanics: who may vote, platform, anti-fraud/'valid vote' definition: not published.",
      "Format of early stages (online vs in-person): not explicitly stated; only the Grand Finale is labelled 'In Person'. Do not assert early stages are online.",
      "Age limits, nationality/residency, language of participation, entry fee, code of conduct, IP/ownership rules, multiple entries per person/team: not published.",
      "Participant cap: '100' is a TARGET, not a stated cap or guaranteed count.",
      "Whether the 15 March – 3 April 2027 window includes the Grand Finale date specifically: not stated."
    ]
  },
  "timeline": [
    {
      "fact": "Announced window: 15 March – 3 April 2027, labelled Coming Soon; official schedule not yet announced — not final",
      "quote": "Coming Soon  15 March – 3 April 2027",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Registration opening: Coming Soon (no date)",
      "quote": "When does registration open? Coming Soon.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Registration deadline: not published",
      "quote": "Registration details and the official competition schedule will be announced soon.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Per-stage dates (video showcase, voting, evaluation, architecture challenge, finale): not published",
      "quote": "(absent from page)",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "unconfirmed"
    },
    {
      "fact": "Competition journey order: 1 Video Showcase, 2 Community Voting, 3 Project Evaluation, 4 AWS Architecture Challenge, 5 Grand Finale",
      "quote": "The competition journey.",
      "source_url": "https://deltabuildcup.pages.dev",
      "status": "confirmed"
    }
  ]
} as const;

export type FactGroup = 'event_details' | 'eligibility' | 'competition_rules' | 'timeline' | 'faq';

export const FACT_GROUPS: readonly FactGroup[] = [
  'event_details',
  'eligibility',
  'competition_rules',
  'timeline',
  'faq',
];

/** Facts of one group, widened from the literal `as const` shape to Fact[]. */
export function factsOf(group: FactGroup): Fact[] {
  return deltaData[group].map((f) => ({
    fact: f.fact,
    status: f.status,
    source_url: f.source_url,
    quote: f.quote,
  }));
}

export function allFacts(): Array<Fact & { group: FactGroup }> {
  return FACT_GROUPS.flatMap((group) => factsOf(group).map((f) => ({ ...f, group })));
}
