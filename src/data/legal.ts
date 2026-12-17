export type LegalDocSlug = "privacy" | "terms" | "cookies" | "guidelines";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Optional closing paragraph rendered after the bullets. */
  after?: string[];
};

export type LegalDoc = {
  slug: LegalDocSlug;
  title: string;
  /** Short label for navigation lists. */
  navLabel: string;
  summary: string;
  updated: string;
  sections: LegalSection[];
};

export const LEGAL_CONTACT_EMAIL = "hello@base31.org";
export const LEGAL_UPDATED = "December 16, 2026";

export const legalDocs: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    navLabel: "Privacy Policy",
    summary:
      "What base31.org collects when you browse, vote or submit a site, why we keep it, and the choices you have.",
    updated: LEGAL_UPDATED,
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "base31.org is a hand-picked directory of websites. You can browse without an account, and you never need to give us your name to look around. This policy explains what we collect when you vote for a site, submit your own, or simply open a page.",
          "It applies to the base31.org site and its directory features. It does not cover the third-party websites we link to.",
        ],
      },
      {
        heading: "What we collect",
        bullets: [
          "Visitor ID. When you first load the directory, our server sets a random ID in a first-party cookie called nb_voter. It stays in your browser for up to 12 months.",
          "Votes. The addresses of the sites you vote for, linked to your visitor ID so your picks stay on your Profile and count once per site.",
          "Submissions. The site name, address, description, collection, maker name, pricing, tags and contact email you enter. The contact email is stored privately and is never shown in the public directory.",
          "Technical data. Our hosting and infrastructure providers process standard request information such as IP address, browser type, timestamps and security signals so the site loads and stays safe. We do not use this data to build advertising profiles.",
        ],
      },
      {
        heading: "How we use this information",
        bullets: [
          "To remember your votes and submissions and show them on your Profile.",
          "To count votes and rank sites on the shared leaderboard.",
          "To review, publish and display your listing in the directory.",
          "To reply to you about a listing or a request you send us.",
          "To prevent abuse, automated voting and attempts to break the service.",
        ],
        after: ["We do not sell personal information, and we do not share it for advertising."],
      },
      {
        heading: "What is public",
        paragraphs: [
          "A published listing shows the site name, address, description, collection, maker name, pricing, tags and vote totals. Every visitor can see this information, and search engines may index it.",
          "A published listing is also sent to base31.org, where its name, address, description and tags are kept in a public GitHub repository.",
          "Your contact email and your visitor ID are not shown on the public directory, and your contact email is not sent to base31.org.",
        ],
      },
      {
        heading: "Cookies and local storage",
        paragraphs: [
          "We use one essential first-party cookie, nb_voter, to remember your visitor ID. We do not use analytics or advertising cookies. The Cookie Policy explains the cookie in detail and how to block or clear it.",
        ],
      },
      {
        heading: "Third-party links and images",
        paragraphs: [
          "Outgoing links take you to sites we do not control. Their privacy policies apply once you leave base31.org. Favicons are fetched through our own image proxy from Google and DuckDuckGo, and placeholder avatars come from DiceBear. Our server contacts those providers to return the image; your browser loads it from base31.org.",
        ],
      },
      {
        heading: "How long we keep information",
        paragraphs: [
          "Vote records and listings are kept while the directory operates. Contact emails stay with the related listing and are deleted when the listing is removed, unless we need to keep a record to resolve a dispute or meet a legal obligation. Server logs are kept for a limited time by our infrastructure providers.",
        ],
      },
      {
        heading: "Your choices and rights",
        paragraphs: [
          "You can clear or block the nb_voter cookie in your browser at any time. If you do, votes and submissions from that browser can no longer be linked back to your visitor ID.",
          "To ask for a copy of the information linked to you, to correct it, or to have a listing or your votes removed, email us at the address below. Depending on where you live, you may have additional rights under laws such as the GDPR or the CCPA. We answer requests within 30 days and may ask for enough detail to find your records.",
        ],
      },
      {
        heading: "Children's privacy",
        paragraphs: [
          "base31.org is not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child has sent us personal information, contact us and we will delete it.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "We may update this policy as the directory changes. We will change the date at the top of this page, and we will highlight material changes on the site.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          `Questions about this policy or your information? Email ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    navLabel: "Terms of Service",
    summary:
      "The rules for using base31.org, voting on sites and adding your own listing to the directory.",
    updated: LEGAL_UPDATED,
    sections: [
      {
        heading: "Acceptance of these terms",
        paragraphs: [
          "By browsing base31.org, voting for a site or submitting a listing, you agree to these terms. If you do not agree, please do not use the directory.",
        ],
      },
      {
        heading: "What base31.org is",
        paragraphs: [
          "base31.org is a free directory and showcase of third-party websites. We link to sites so people can discover them. We do not own or operate the linked sites, and a listing is not an endorsement of everything they do.",
          "The linked sites have their own terms, prices and privacy practices. Check them before you buy, sign up or download anything.",
        ],
      },
      {
        heading: "Using the directory",
        bullets: [
          "Do not break, overload or try to bypass the security or limits of the service.",
          "Do not scrape the directory at scale or resell its content without permission.",
          "Do not automate votes, create extra visitor IDs to vote more than once, or manipulate rankings.",
          "Do not use the directory for anything unlawful, or to mislead other visitors.",
        ],
        after: ["We may limit or block access when we see abuse."],
      },
      {
        heading: "Voting",
        paragraphs: [
          "Each visitor gets one vote per site, tied to the visitor ID in their browser cookie. You can add or remove a vote at any time, and the totals you see are live counts from every visitor.",
          "Before your own submission can be published, you must vote for at least three other sites. Votes are a sign of support and have no cash value. We may remove votes that come from automated or abusive activity.",
        ],
      },
      {
        heading: "Submitting a site",
        bullets: [
          "Submit only sites you own or have permission to share.",
          "Give accurate details: a working address, a clear description, the right collection, a maker name you are allowed to use, correct pricing and relevant tags.",
          "Provide a contact email you check. We use it only to reach you about the listing.",
          "Do not submit malware, phishing pages, parked domains, illegal content, adult content, hateful or harassing material, spam or duplicate listings.",
          "We may edit, reject or remove any listing at any time, for any reason, including when a site goes offline or changes owners.",
        ],
        after: [
          "Submitting a site is free and does not create a partnership, agency or employment relationship with base31.org.",
        ],
      },
      {
        heading: "Content and license",
        paragraphs: [
          "You keep ownership of the name, description, tags and other material you submit. By submitting a listing, you give base31.org a non-exclusive, worldwide, royalty-free license to display, format, translate and promote that listing in the directory and in related posts or previews.",
          "The base31.org name, design, text and code belong to base31.org or its licensors. Do not copy or reuse them without permission.",
        ],
      },
      {
        heading: "Copyright complaints",
        paragraphs: [
          `If you believe a listing or other content infringes your rights, email ${LEGAL_CONTACT_EMAIL} with the page address, a description of the work and your contact details. We review complete notices and remove or edit content when appropriate.`,
        ],
      },
      {
        heading: "Disclaimers",
        paragraphs: [
          "The directory is provided as is and as available. We work to keep listings useful and links working, but we do not promise that the service will be uninterrupted, error-free or complete, or that any listed site is safe, accurate or still available.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the fullest extent the law allows, base31.org is not liable for indirect, incidental or consequential losses, or for losses that come from your use of a third-party site. Our total liability for any claim about the directory is limited to the amount you paid us to use it in the twelve months before the claim. base31.org is free to use, so that amount is usually zero.",
        ],
      },
      {
        heading: "Changes to the service or these terms",
        paragraphs: [
          "We may add, change or remove features, collections or listings at any time. We may also update these terms. When we do, we change the date at the top of this page. If you keep using base31.org after a change, you accept the updated terms.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`Questions about these terms? Email ${LEGAL_CONTACT_EMAIL}.`],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    navLabel: "Cookie Policy",
    summary:
      "base31.org uses one essential cookie to remember your votes and submissions. Here is what it does and how to control it.",
    updated: LEGAL_UPDATED,
    sections: [
      {
        heading: "What cookies are",
        paragraphs: [
          "A cookie is a small piece of text that a website asks your browser to store and send back on later visits. base31.org uses cookies only for the directory to work.",
        ],
      },
      {
        heading: "The cookie we use",
        bullets: [
          "Name: nb_voter",
          "Set by: base31.org, on the same site as the directory (first-party).",
          "Purpose: holds a random visitor ID so the server can remember which sites you voted for and which listings you added.",
          "Lifetime: up to 12 months, renewed when needed.",
          "Attributes: HttpOnly, SameSite=Lax, and Secure when the site is served over HTTPS. JavaScript on the page cannot read it.",
        ],
      },
      {
        heading: "Cookies we do not use",
        bullets: [
          "No advertising or marketing cookies.",
          "No analytics or measurement cookies.",
          "No cross-site tracking or social media pixels.",
        ],
      },
      {
        heading: "Images and third-party requests",
        paragraphs: [
          "Favicons are loaded through our own image proxy. Your browser asks base31.org for the image, and our server asks Google and DuckDuckGo for the favicon. Placeholder avatars are fetched the same way from DiceBear. Your browser does not connect to those providers directly for these images. Links to other websites take you off base31.org, where their own cookie rules apply.",
        ],
      },
      {
        heading: "Managing cookies",
        paragraphs: [
          "You can view, block or delete cookies in your browser settings. If you block or clear nb_voter, the directory still works for browsing, but your votes and submissions can no longer be saved to your visitor ID, and they may disappear from your Profile.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "If we add or change a cookie, we will update this page and its date. Questions? Email " +
            LEGAL_CONTACT_EMAIL +
            ".",
        ],
      },
    ],
  },
  {
    slug: "guidelines",
    title: "Community Guidelines",
    navLabel: "Community Guidelines",
    summary:
      "What we accept in the directory, how to write a good listing and how voting stays fair for everyone.",
    updated: LEGAL_UPDATED,
    sections: [
      {
        heading: "What belongs on base31.org",
        paragraphs: [
          "base31.org is for small, useful and genuinely interesting corners of the web. A site does not need to be big or polished. It does need to work, have a clear purpose and be safe to open.",
        ],
        bullets: [
          "Browser games, puzzles, quizzes and small interactive toys.",
          "Tools, calculators and templates that do one job well.",
          "Learning resources, references, archives and fan guides with sources.",
          "Creative portfolios, design experiments and printable projects.",
          "Community spaces and directories that are actively maintained.",
        ],
      },
      {
        heading: "What we do not accept",
        bullets: [
          "Broken links, parked domains or pages that are mostly empty.",
          "Malware, phishing, deceptive downloads or fake login screens.",
          "Illegal content, adult content, hate speech, harassment or threats.",
          "Spam, thin affiliate pages or duplicate listings for the same site.",
          "Sites that trick visitors into paying for something that is free elsewhere.",
        ],
      },
      {
        heading: "Writing a good listing",
        bullets: [
          "Use a clear name of 2 to 48 characters that people already know.",
          "Write a description of 20 to 200 characters. Say what the site is, what you do there and anything a visitor should know before clicking.",
          "Pick the collection a visitor would look in first.",
          "Add your name or your team as the maker. It appears on the public card.",
          "Choose the correct pricing: Free, Freemium or Paid.",
          "Add two to five short tags, each 2 to 20 characters, that describe the site.",
          "Give a contact email you check. It stays private and is only used for listing questions.",
        ],
      },
      {
        heading: "Voting fairly",
        bullets: [
          "Vote for sites you would recommend to a friend.",
          "You need to vote for at least three other sites before your own submission is published.",
          "Each visitor gets one vote per site. You can remove a vote at any time.",
          "Do not automate votes or create extra visitor IDs to vote more than once.",
        ],
      },
      {
        heading: "Review and removal",
        paragraphs: [
          "A person reviews reports and new listings. We may edit a description, move a site to a better collection or remove a listing at any time. Sites change, and a listing that was welcome last year may not fit now.",
          `To report a listing, request a change or ask for your own listing to be removed, email ${LEGAL_CONTACT_EMAIL} with the page address and a short note.`,
        ],
      },
      {
        heading: "Questions",
        paragraphs: [
          `If anything here is unclear, email ${LEGAL_CONTACT_EMAIL} before you submit. We would rather help you get a listing right than turn one away.`,
        ],
      },
    ],
  },
];

const docsBySlug = new Map(legalDocs.map((doc) => [doc.slug, doc]));

export function getLegalDoc(slug: LegalDocSlug) {
  return docsBySlug.get(slug);
}
