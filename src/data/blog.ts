import type { CategorySlug } from "@/data/categories";

export type BlogBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "categories"; slugs: CategorySlug[] };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date, used for display and ordering. */
  date: string;
  readingMinutes: number;
  author: string;
  authorRole: string;
  topic: string;
  accent: "red" | "emerald" | "amber" | "sky" | "rose";
  blocks: BlogBlock[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "why-you-vote-before-you-submit",
    title: "Why you vote before you submit",
    excerpt:
      "One small rule keeps the directory honest: back three sites you like before you add your own.",
    date: "2026-12-16",
    readingMinutes: 3,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Community",
    accent: "red",
    blocks: [
      {
        type: "paragraph",
        text: "base31.org is a two-way street. People come here to find something new, and makers come here to show what they built. Starting today, submitting a site asks you to give a little first: vote for at least three other sites before your own goes live.",
      },
      { type: "heading", text: "How the rule works" },
      {
        type: "paragraph",
        text: "The submit flow now has four steps: link, details, more info, and vote and publish. The last step shows a short list of sites that could use a boost. Back three of them and the publish button unlocks. The directory service checks the same rule on the server, so it holds even if you skip ahead.",
      },
      {
        type: "list",
        items: [
          "Vote for at least three other sites before you publish.",
          "Each vote counts once, and you can take it back at any time.",
          "Already backed three sites? The gate is open before you arrive.",
        ],
      },
      { type: "heading", text: "Why we added it" },
      {
        type: "paragraph",
        text: "A directory only works when its votes mean something. If people drop a link and leave, the leaderboard fills up with whatever was added last instead of what people actually enjoy. Asking for three votes first turns every listing into a small trade: you add one site, and you help three others get found.",
      },
      {
        type: "quote",
        text: "A vote costs nothing. It tells a maker that someone actually opened their site.",
      },
      { type: "heading", text: "What to vote for" },
      {
        type: "paragraph",
        text: "Pick whatever you would send to a friend. The submission screen shows six sites that need attention, starting with the ones that have the fewest votes. You can also vote from Rank or straight from any card in the directory. Your votes are saved to your browser's visitor ID and appear on your Profile.",
      },
      {
        type: "paragraph",
        text: "Once your site is live, it joins the same pool. The next person through the door will see it, and maybe your site is one of the three they back.",
      },
    ],
  },
  {
    slug: "six-new-collections-to-browse",
    title: "Six new collections to browse",
    excerpt:
      "Quizzes, printables, photo and video, community, local finds and money tools join the directory.",
    date: "2026-12-09",
    readingMinutes: 4,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Categories",
    accent: "emerald",
    blocks: [
      {
        type: "paragraph",
        text: "base31.org started with ten collections. As the index grew, some corners needed a room of their own. Today we are adding six new categories and moving a few sites to the places people would look for them first. That makes sixteen collections in total, sorted into Play, Create and Explore.",
      },
      {
        type: "categories",
        slugs: ["quizzes", "printables", "photography", "community", "local", "finance"],
      },
      { type: "heading", text: "What moved where" },
      {
        type: "paragraph",
        text: "Personality quizzes, reaction tests and click-speed tests now sit in Quizzes & tests. Paper crafts, printer templates and planner sheets moved to Printables & paper craft. Camera gear and editing references live in Photo & video. Forums, portfolios and shared drives are in Community & social. City finders and repair lookups are in Local & services. Price checks and fee calculators are in Money & finance.",
      },
      { type: "heading", text: "How to pick a collection" },
      {
        type: "paragraph",
        text: "Choose the collection a visitor would look in first. When you are unsure, ask what someone would type into the search box to find your site. If a site fits two collections, pick the one that describes what it is, not who it is for.",
      },
      {
        type: "list",
        items: [
          "A daily browser game goes in Games & puzzles.",
          "A template you print and cut goes in Printables & paper craft.",
          "A tool that compares prices or fees goes in Money & finance.",
          "A forum or shared space goes in Community & social.",
        ],
      },
      { type: "heading", text: "A clearer path on every page" },
      {
        type: "paragraph",
        text: "Category pages now open with a breadcrumb trail, so you always know where you are: Home, Categories, then the collection you opened. Blog posts and legal pages have one too. Submissions also ask for a few more details now: who made the site, how it is paid for, and two to five tags that describe it.",
      },
    ],
  },
  {
    slug: "how-a-site-lands-on-base31-org",
    title: "How a site lands on base31.org",
    excerpt:
      "What we look for in a listing: a clear purpose, a working link and something worth a click.",
    date: "2026-11-28",
    readingMinutes: 4,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Curation",
    accent: "amber",
    blocks: [
      {
        type: "paragraph",
        text: "base31.org is hand-picked. That does not mean every listing is perfect. It means a person opened the link, tried the thing and decided it deserved a place in the index. Here is what we check before a site stays.",
      },
      { type: "heading", text: "The short checklist" },
      {
        type: "list",
        items: [
          "The link works, and you can understand the page without reading a manual.",
          "The site does one thing clearly, even if it is a very small thing.",
          "A real person or team stands behind it. No parked domains, no empty templates.",
          "It is safe to open: no malware, no deceptive downloads, no adult content.",
        ],
      },
      { type: "heading", text: "Small beats polished" },
      {
        type: "paragraph",
        text: "Some of the best listings are one-page toys. Prismtect is a glass prism turning under the Milky Way. FindYourFidget is sixteen numbered bubbles. A site does not need a roadmap or a login to be useful. It needs a reason for someone to stay for a minute.",
      },
      { type: "heading", text: "The same bar for every submission" },
      {
        type: "paragraph",
        text: "Visitor submissions go through the same lens. That is why the form asks for a maker name, a contact email, pricing and tags. It is also why we ask you to vote for three other sites first: the people who add to the index should also take part in it.",
      },
      {
        type: "quote",
        text: "If you would not send the link to a friend, it is not ready for the index.",
      },
      {
        type: "paragraph",
        text: "We sometimes remove or edit a listing later. Sites go offline, change owners or turn into something else. If you spot a listing that no longer belongs, tell us by email and we will take a look.",
      },
    ],
  },
  {
    slug: "write-a-listing-people-want-to-click",
    title: "Write a listing people want to click",
    excerpt:
      "A quick guide to clear names, 20 to 200 character descriptions and tags that help people find you.",
    date: "2026-11-12",
    readingMinutes: 4,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Guides",
    accent: "sky",
    blocks: [
      {
        type: "paragraph",
        text: "Your card has one job: help someone decide in three seconds whether to click. You do not need clever wording. You need a clear name, a plain description and a few honest details. Here is how to get there without overthinking it.",
      },
      { type: "heading", text: "Start with the name" },
      {
        type: "paragraph",
        text: "Keep it under 48 characters and use the name people already know. “Dust Bot” is better than “Dust Bot — The Best Free Relaxing Browser Vacuum Game 2026”. Save the extra words for the description, where people expect them.",
      },
      { type: "heading", text: "Write the description like a tip to a friend" },
      {
        type: "paragraph",
        text: "You have 20 to 200 characters. Say what the site is, what you do there and anything a visitor should know before clicking, such as “No account needed” or “Free with paid extras”. Plain sentences read faster than slogans.",
      },
      { type: "heading", text: "A quick before and after" },
      {
        type: "list",
        items: [
          "Before: “A website about typing.” That tells us almost nothing.",
          "After: “A free browser typing test. Pick a timed round, see your speed and accuracy, then practise the words you missed. No account needed.” Now we know exactly what we get.",
        ],
      },
      { type: "heading", text: "Pick tags people would search for" },
      {
        type: "paragraph",
        text: "Add two to five short tags, each 2 to 20 characters. Mix what it is, what it does and how it is used: puzzle, daily, browser game, planner, printable. Your tags show up on your card and help the directory search find you.",
      },
      { type: "heading", text: "Say who made it and how it is paid for" },
      {
        type: "paragraph",
        text: "The Made by field is for your name or your team. The Pricing choice is one of three options: Free, Freemium or Paid. Labels are clearer than hints, so leave pricing out of the description and put it where people can scan it. Your contact email stays private and is only used to reach you about the listing.",
      },
    ],
  },
  {
    slug: "a-field-guide-to-the-small-web",
    title: "A field guide to the small web",
    excerpt:
      "Five kinds of small sites worth bookmarking this winter, from one-button toys to local finders.",
    date: "2026-10-29",
    readingMinutes: 5,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Field notes",
    accent: "rose",
    blocks: [
      {
        type: "paragraph",
        text: "The best parts of the web are not always the biggest. They are the sites someone built because they wanted the thing to exist. Here are five kinds of small sites worth a bookmark, with a few favourites from the directory in each.",
      },
      { type: "heading", text: "One-button toys" },
      {
        type: "paragraph",
        text: "Open the page, touch one thing, smile. Prismtect turns starlight into a rainbow while you drag a glass prism around. Synfield lets you push light and sound with your mouse. No sign-up, no score, no reason to stay except that it feels nice.",
      },
      { type: "heading", text: "Daily rituals" },
      {
        type: "paragraph",
        text: "A shared puzzle gives you a small reason to come back tomorrow. Shople asks you to name a brand from clues. Krillion scores seven quick answers by how rare they are. The Coat Check and Flag Field are there for the days when you want to think a little more.",
      },
      { type: "heading", text: "Tools for one specific job" },
      {
        type: "paragraph",
        text: "The most useful sites often solve a problem you did not know had a page. UniRuler compares lengths to everyday objects. Hello Keyboard turns one color into a full set of shades. Paper Furniture Kit prints furniture footprints so you can rearrange a room before you move anything.",
      },
      { type: "heading", text: "Local finders" },
      {
        type: "paragraph",
        text: "Some of the web still points at the world outside your window. Mini Golf Spots collects courses by city, Small Engine Lookup finds repair shops that take your mower, and Ceramic Coating Near Me explains what a coating is before it shows you who does it.",
      },
      { type: "heading", text: "Shared spaces" },
      {
        type: "paragraph",
        text: "Small communities are the heart of the independent web. quxnet brings back custom profiles, pixel buttons and forums with no feed to chase. PDrive is a public drive where people leave photos, sounds and text for strangers to find. Igyeon lays out arguments on both sides of a question, one card at a time.",
      },
      {
        type: "paragraph",
        text: "Start with one link. Vote for it if you like it. If it reminds you of something you made, add that too.",
      },
    ],
  },
];

const postsBySlug = new Map(blogPosts.map((post) => [post.slug, post]));

export function getBlogPost(slug: string) {
  return postsBySlug.get(slug);
}

export function formatBlogDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}
