export type LegalDocSlug =
  | "privacy"
  | "terms"
  | "cookies"
  | "guidelines"
  | "disclaimer"
  | "copyright"
  | "accessibility"
  | "editorial-policy";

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
  /** ISO date used in structured data and the sitemap. */
  updatedIso: string;
  sections: LegalSection[];
};

export const LEGAL_CONTACT_EMAIL = "hello@base31.org";
export const LEGAL_UPDATED = "December 17, 2026";
export const LEGAL_UPDATED_ISO = "2026-12-17";

export const legalDocs: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    navLabel: "Privacy Policy",
    summary:
      "What base31.org collects when you browse, vote or submit a site, why we keep it, and the choices you have.",
    updated: LEGAL_UPDATED,
    updatedIso: LEGAL_UPDATED_ISO,
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "base31.org is a hand-picked directory of websites. You can browse without an account, and you never need to give us your name to look around. This policy explains what we collect when you vote for a site, submit your own, join the community chat, sign up for the newsletter, or simply open a page.",
          "It applies to the base31.org site and its directory features. It does not cover the third-party websites we link to.",
        ],
      },
      {
        heading: "What we collect",
        bullets: [
          "Visitor ID. When you first load the directory, our server sets a random ID in a first-party cookie called nb_voter. It stays in your browser for up to 12 months.",
          "Votes. The addresses of the sites you vote for, linked to your visitor ID so your picks stay on your Profile and count once per site.",
          "Submissions. The site name, address, description, collections, maker name, optional maker link, main language, optional launch year, pricing, tags and contact email you enter. The contact email is stored privately and is never shown in the public directory.",
          "Newsletter email. If you sign up in the footer, we store the email address you enter so we can send the newsletter. It is kept private and is not shown on the site.",
          "Community chat. If you post in the Games community chat, your display name, message and posting time are stored and shown publicly. Your browser may also save your display name in local storage so you do not need to type it again.",
          "Technical data. Our hosting and infrastructure providers process standard request information such as IP address, browser type, timestamps and security signals so the site loads and stays safe. We do not use this data to build advertising profiles.",
        ],
      },
      {
        heading: "How we use this information",
        bullets: [
          "To remember your votes and submissions and show them on your Profile.",
          "To count votes and rank sites on the shared leaderboard.",
          "To review, publish and display your listing in the directory.",
          "To send the newsletter you asked for, and to remove you if you unsubscribe.",
          "To show community chat messages and keep the chat free of abuse.",
          "To reply to you about a listing or a request you send us.",
          "To prevent abuse, automated voting and attempts to break the service.",
        ],
        after: ["We do not sell personal information, and we do not share it for advertising."],
      },
      {
        heading: "What is public",
        paragraphs: [
          "A published listing shows the site name, address, description, collections, maker name, maker link, main language, launch year, pricing, tags and vote totals. Every visitor can see this information, and search engines may index it.",
          "A published listing is also sent to base31.org, where its name, address, description and tags are kept in a public GitHub repository.",
          "Community chat display names and messages are public. Your newsletter email, contact email and visitor ID are not shown on the public directory, and your contact email is not sent to base31.org.",
        ],
      },
      {
        heading: "Cookies and local storage",
        paragraphs: [
          "We use one essential first-party cookie, nb_voter, to remember your visitor ID. We do not use analytics or advertising cookies. The Cookie Policy explains the cookie in detail and how to block or clear it.",
          "The Games community chat also saves the display name you type in your browser's local storage. Local storage stays in your browser; it is not a cookie and is not sent with every request. You can clear it in your browser settings.",
        ],
      },
      {
        heading: "Third-party links and images",
        paragraphs: [
          "Outgoing links take you to sites we do not control. Their privacy policies apply once you leave base31.org. Favicons are fetched through our own image proxy from Google and DuckDuckGo, and placeholder avatars come from DiceBear. Our server contacts those providers to return the image; your browser loads it from base31.org.",
          "Supabase stores newsletter signups and community chat messages for us, and Vercel hosts the site. They process this data on our behalf as service providers. Your browser sends newsletter and chat requests to base31.org, and our server passes the needed data to Supabase.",
        ],
      },
      {
        heading: "How long we keep information",
        paragraphs: [
          "Vote records and listings are kept while the directory operates. Contact emails stay with the related listing and are deleted when the listing is removed, unless we need to keep a record to resolve a dispute or meet a legal obligation. Newsletter emails stay until you unsubscribe or ask us to remove them. Chat messages stay while the chat is open and may be removed for moderation. Server logs are kept for a limited time by our infrastructure providers.",
        ],
      },
      {
        heading: "Your choices and rights",
        paragraphs: [
          "You can clear or block the nb_voter cookie in your browser at any time. If you do, votes and submissions from that browser can no longer be linked back to your visitor ID.",
          "To ask for a copy of the information linked to you, to correct it, or to have a listing, your votes, a chat message or a newsletter signup removed, email us at the address below. You can unsubscribe from the newsletter at any time by using the unsubscribe link in an email or by emailing us. Depending on where you live, you may have additional rights under laws such as the GDPR or the CCPA. We answer requests within 30 days and may ask for enough detail to find your records.",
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
    updatedIso: LEGAL_UPDATED_ISO,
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
          "Do not post spam, abuse, private information or unlawful content in the community chat, and do not sign up for the newsletter with an email address you do not control.",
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
        heading: "Community chat and newsletter",
        paragraphs: [
          "The Games community chat is public. Do not share private information in it, and remember that messages may stay visible after you post them. We may remove messages and block access when these terms or the Community Guidelines are broken.",
          "Newsletter signups are optional. By subscribing, you agree to receive emails from base31.org. You can unsubscribe at any time by emailing us or by using the unsubscribe link in a newsletter.",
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
          "By posting in the community chat, you give base31.org permission to display, format and moderate that message on the site. You keep ownership of what you write.",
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
    updatedIso: LEGAL_UPDATED_ISO,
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
        heading: "Local storage we use",
        bullets: [
          "Name: newbase-chat-name",
          "Set by: base31.org, in your browser.",
          "Purpose: remembers the display name you type in the Games community chat so you do not need to enter it again.",
          "Lifetime: until you clear it in your browser settings.",
        ],
        after: [
          "Local storage is not a cookie. It stays in your browser and is not sent to us with every request.",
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
          "When you use the newsletter form or the community chat, our server sends the email, display name and message you enter to Supabase for storage. Your browser does not connect to Supabase directly for these features.",
        ],
      },
      {
        heading: "Managing cookies",
        paragraphs: [
          "You can view, block or delete cookies and local storage in your browser settings. If you block or clear nb_voter, the directory still works for browsing, but your votes and submissions can no longer be saved to your visitor ID, and they may disappear from your Profile. If you clear local storage, you will need to enter your chat display name again.",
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
    updatedIso: LEGAL_UPDATED_ISO,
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
        heading: "Community chat",
        bullets: [
          "Use the name you want people to see. Do not impersonate another person, site or brand.",
          "Keep messages friendly and on topic: websites, games, recommendations and feedback.",
          "Do not post spam, malware links, adult content, hateful or harassing messages, or anyone's private information.",
          "Messages are public and may stay visible after you post them. Do not share anything you want to keep private.",
        ],
        after: [
          `To report a chat message or ask for one to be removed, email ${LEGAL_CONTACT_EMAIL} with a short note and the name shown on the message.`,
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
  {
    slug: "disclaimer",
    title: "Disclaimer",
    navLabel: "Disclaimer",
    summary:
      "How to read the listings on base31.org, what we do and do not promise, and what to check before you visit or buy from a linked site.",
    updated: LEGAL_UPDATED,
    updatedIso: LEGAL_UPDATED_ISO,
    sections: [
      {
        heading: "General information",
        paragraphs: [
          "base31.org is a directory and blog about websites. We publish listings, links, votes and guides for general information and discovery. Everything on the site is provided as is and as available.",
          "By using base31.org, you agree that you are responsible for the choices you make about the sites you visit and the products or services you use.",
        ],
      },
      {
        heading: "Third-party websites",
        paragraphs: [
          "Listings point to websites we do not own or operate. We do not control their content, prices, availability, security, privacy practices or terms. A listing is not an endorsement of everything a site or its maker does.",
          "When you follow a link, the rules of that website apply. Check its terms and privacy policy before you create an account, download a file or pay for anything.",
        ],
      },
      {
        heading: "Listings and rankings",
        paragraphs: [
          "Some details come from makers who submit a site, and some come from our own review. Sites change often, so a description, price or feature can be out of date even when we work to keep it accurate.",
          "Votes come from visitors. The Rank page orders sites by live votes, and we may remove votes that come from abuse or automation. A high rank is a sign of visitor interest, not a promise that a site is right for you.",
        ],
      },
      {
        heading: "No professional advice",
        paragraphs: [
          "Nothing on base31.org is legal, medical, financial, tax or other professional advice. Guides and blog posts share general tips and personal views. Talk to a qualified professional before making an important decision.",
        ],
      },
      {
        heading: "Links and compensation",
        paragraphs: [
          "Some outbound links may include campaign or referral parameters. base31.org does not sell votes, and a listing is not a partnership or sponsorship unless we say so clearly on the page.",
          "If we ever publish sponsored content or a paid placement, we will label it. Sponsored items do not change how visitors vote or how the Rank page is calculated.",
        ],
      },
      {
        heading: "Accuracy and availability",
        paragraphs: [
          "We try to keep the directory useful and the links working, but we do not promise that the site will be uninterrupted, error-free or complete. Pages, collections and features may change or disappear without notice.",
          "We are not responsible for losses that come from relying on information on base31.org or from using a third-party site. The Terms of Service explain the limits in more detail.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          `Found a listing that is wrong, broken or misleading? Email ${LEGAL_CONTACT_EMAIL} and we will take a look.`,
        ],
      },
    ],
  },
  {
    slug: "copyright",
    title: "Copyright Policy",
    navLabel: "Copyright Policy",
    summary:
      "How to report copyrighted material on base31.org, what a complete notice needs and how we handle counter-notices.",
    updated: LEGAL_UPDATED,
    updatedIso: LEGAL_UPDATED_ISO,
    sections: [
      {
        heading: "Our respect for copyright",
        paragraphs: [
          "base31.org respects the rights of writers, designers, photographers, musicians, developers and other creators. We remove or disable access to material when we receive a valid copyright complaint.",
          "base31.org mostly links to third-party sites and publishes short descriptions written for the directory. If you believe something on base31.org infringes your copyright, please tell us using the steps below. For rights holders in the United States, this process follows the notice requirements of the Digital Millennium Copyright Act (DMCA).",
        ],
      },
      {
        heading: "Who can send a notice",
        paragraphs: [
          "A copyright owner, or a person authorised to act for the owner, can send a notice. If you are reporting content on a website we link to, please contact that website first. We can only remove content that is hosted on base31.org.",
        ],
      },
      {
        heading: "What a copyright notice should include",
        bullets: [
          "Your name, email address and, if you act for the owner, your relationship to the owner.",
          "A description of the copyrighted work you say has been infringed.",
          "The exact address (URL) of the page or material on base31.org that you want us to review.",
          "A statement that you have a good-faith belief that the use is not authorised by the owner, its agent or the law.",
          "A statement that the information in your notice is accurate, and, under penalty of perjury, that you own the work or are authorised to act for the owner.",
          "Your physical or electronic signature.",
        ],
      },
      {
        heading: "Where to send it",
        paragraphs: [
          `Email your notice to ${LEGAL_CONTACT_EMAIL} with the subject line "Copyright notice". Please send one notice per email and include every URL you want us to check.`,
        ],
      },
      {
        heading: "What happens next",
        paragraphs: [
          "We review notices as soon as we can. If a notice is complete and valid, we remove or disable the material and tell the person who submitted it when we have their contact details. We may share a copy of the notice with that person so they can respond.",
          "If the notice is missing details, we may ask for more information. A notice that is incomplete may take longer to process.",
        ],
      },
      {
        heading: "Counter-notices",
        paragraphs: [
          "If you submitted material that was removed and you believe the removal was a mistake, you can send a counter-notice to the same email address. Include your name and contact details, the URL and material that was removed, the date it was removed, and a statement that, under penalty of perjury, you have a good-faith belief the material was removed by mistake or misidentification. Add your physical or electronic signature.",
          "A valid counter-notice must also say that you consent to the jurisdiction of a suitable court and that you will accept legal service from the person who sent the original notice. We may forward your counter-notice to that person. We may restore the material after the waiting period required by law unless the original complainant starts a court action.",
        ],
      },
      {
        heading: "Repeat infringement",
        paragraphs: [
          "We may block access, remove listings or refuse future submissions from people who repeatedly infringe copyright or other rights. We may also remove content without a formal notice when a complaint is clear.",
        ],
      },
      {
        heading: "Trademarks and other rights",
        paragraphs: [
          "The same process applies to trademark, image, privacy or other rights complaints that need a quick review. Describe the right you say has been violated and send the exact base31.org URL. False or misleading notices can have legal consequences, so only send a notice when you are sure.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`Questions about this policy? Email ${LEGAL_CONTACT_EMAIL}.`],
      },
    ],
  },
  {
    slug: "accessibility",
    title: "Accessibility Statement",
    navLabel: "Accessibility",
    summary:
      "How base31.org works to make the directory usable with a keyboard, a screen reader, zoom and reduced motion, and how to report a barrier.",
    updated: LEGAL_UPDATED,
    updatedIso: LEGAL_UPDATED_ISO,
    sections: [
      {
        heading: "Our commitment",
        paragraphs: [
          "base31.org should be usable by as many people as possible, including people who use a keyboard, a screen reader, a switch, a magnifier or reduced motion settings. We aim to follow the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA as we build and update the site.",
        ],
      },
      {
        heading: "What we do",
        bullets: [
          "Use semantic headings, landmarks and lists so pages make sense when read aloud.",
          "Make links, buttons and forms reachable and operable with a keyboard, with a visible focus ring.",
          "Give form fields clear labels and show errors as text, not by color alone.",
          "Use text and background colors chosen for contrast in light and dark modes.",
          "Respect the prefers-reduced-motion setting and avoid motion that cannot be paused or turned off.",
          "Write descriptive alt text for meaningful images and hide decorative images from screen readers.",
          "Keep layout and text usable when the page is zoomed on a small screen.",
        ],
      },
      {
        heading: "Known limitations",
        paragraphs: [
          "Some site cards load live screenshots from other websites. Those images may be unclear or hard to read, and a card falls back to a text panel when a screenshot is not available.",
          "Links in the directory lead to third-party sites that we do not control. Their accessibility is up to their owners, and we cannot promise that they meet the same standard.",
          "The Games page has interactive toys and a community chat. We work to keep them usable, but a few third-party games may not support every assistive technology.",
          "We have not tested every page with every browser, screen reader and device. There may be barriers we have not found yet.",
        ],
      },
      {
        heading: "Let us know about a barrier",
        paragraphs: [
          `If a page is hard to use, email ${LEGAL_CONTACT_EMAIL}. Tell us the page address, what you were trying to do, what went wrong and, if you can, the browser or assistive technology you used. Clear details help us find the cause faster.`,
          "We try to reply within a few business days and to fix confirmed barriers in our next round of updates. If you need a listing or page in a different format, ask and we will do our best to help.",
        ],
      },
      {
        heading: "Updates to this statement",
        paragraphs: [
          "We review this statement as the site changes and update the date at the top when we do. This statement is about base31.org and does not cover the third-party sites we link to.",
        ],
      },
    ],
  },
  {
    slug: "editorial-policy",
    title: "Editorial Policy",
    navLabel: "Editorial Policy",
    summary:
      "How base31.org chooses, reviews and updates the sites in the directory, how votes shape the rankings, and how our editors keep the blog independent.",
    updated: LEGAL_UPDATED,
    updatedIso: LEGAL_UPDATED_ISO,
    sections: [
      {
        heading: "What base31.org publishes",
        paragraphs: [
          "base31.org is a hand-picked directory of small, useful and interesting websites, plus a blog about finding and sharing them. Our editors review listings and write the blog. Visitors vote for the sites they like and can submit their own.",
        ],
      },
      {
        heading: "How sites are selected",
        bullets: [
          "The link works and the site has a clear purpose a visitor can understand.",
          "A real person or team stands behind it, with a name or maker shown on the card.",
          "It is safe to open: no malware, phishing, deceptive downloads or adult content.",
          "It fits a collection and gives a visitor a reason to stay for a minute.",
          "Paid placement does not buy a listing. Our editors make the final call on what stays in the directory.",
        ],
      },
      {
        heading: "Votes and rankings",
        paragraphs: [
          "Visitors can vote for any listed site, and those votes decide the order on the Rank page and in the Top today row. Each visitor ID gets one vote per site, and a vote can be removed at any time.",
          "Before a visitor can publish a new listing, they must vote for at least three other sites. This rule keeps the directory a place where people give before they take. We remove votes that come from automation, duplicate visitor IDs or other abuse.",
        ],
      },
      {
        heading: "Reviews and removals",
        paragraphs: [
          "A person reviews reports and new listings. We may edit a description, move a site to a better collection or remove a listing when it goes offline, changes owners or no longer fits the directory. A listing is never a promise that a site will stay online or stay the same.",
          "If you own a listed site and want a detail changed or the listing removed, email us with the page address. If you spot a listing that is misleading or broken, tell us and we will review it.",
        ],
      },
      {
        heading: "Blog and guides",
        paragraphs: [
          "Our blog posts are written by base31.org editors to help visitors find good sites and help makers share their work. We use examples from the directory and from our own testing. Guides give general tips, not professional advice, and we correct mistakes when readers point them out.",
        ],
      },
      {
        heading: "Sponsorship and independence",
        paragraphs: [
          "Submitting a site is free, and we do not sell votes. If we publish sponsored content or use an affiliate link in the future, we will label it clearly on the page and keep sponsored items separate from the hand-picked Rank order.",
        ],
      },
      {
        heading: "Corrections and feedback",
        paragraphs: [
          `Spotted an error in a listing or a post? Email ${LEGAL_CONTACT_EMAIL} with the page address and what should change. We review every note and update the page when we confirm a fix is needed.`,
        ],
      },
    ],
  },
];

const docsBySlug = new Map(legalDocs.map((doc) => [doc.slug, doc]));

export function getLegalDoc(slug: LegalDocSlug) {
  return docsBySlug.get(slug);
}
