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
  /** Search terms used in article keywords and structured data. */
  tags?: string[];
  accent: "red" | "emerald" | "amber" | "sky" | "rose";
  blocks: BlogBlock[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "how-to-find-new-websites",
    title: "How to find new websites worth bookmarking",
    excerpt:
      "A practical guide to finding fresh, useful corners of the web without scrolling through the same feeds.",
    date: "2026-12-17",
    readingMinutes: 5,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Discovery",
    tags: ["find new websites", "cool websites", "web directory", "bookmarking"],
    accent: "sky",
    blocks: [
      {
        type: "paragraph",
        text: "The web has more small sites than ever, but search results and social feeds keep showing the same big names. If you want to find new websites worth your time, you need a different route. Here is a simple routine that works.",
      },
      { type: "heading", text: "Start with a hand-picked directory" },
      {
        type: "paragraph",
        text: "Search engines are good at finding a page once you know what to type. A directory is better when you want to browse. base31.org groups sites into collections, so you can start with a mood or a task instead of a blank search box.",
      },
      {
        type: "categories",
        slugs: ["games", "design", "productivity", "reference", "local"],
      },
      {
        type: "paragraph",
        text: "Try a collection you would not normally open. The All sites list lets you search by name, tag or category. Pick one new site from the first page, give it a minute and see where it takes you.",
      },
      { type: "heading", text: "Follow makers, not only algorithms" },
      {
        type: "paragraph",
        text: "Personal sites, portfolios and small communities are full of links to other good sites. Check the maker line on a card you like, or a links page on a site you already bookmark. One good find often leads to three more.",
      },
      { type: "heading", text: "Use a short weekly routine" },
      {
        type: "list",
        items: [
          "Open one collection you rarely visit, such as Printables or Local & services.",
          "Try two sites from the newest listings and skip anything that needs an account first.",
          "Bookmark the one you would send to a friend, and vote for it so it rises on Rank.",
          "Check the blog once a week for a short list of new finds.",
        ],
      },
      { type: "heading", text: "Judge a site in 30 seconds" },
      {
        type: "list",
        items: [
          "You can tell what it does before scrolling far.",
          "The main thing works without a sign-up or a download.",
          "The page loads quickly and reads clearly on a phone.",
          "Nothing asks you to pay or install something before you understand the value.",
        ],
      },
      { type: "heading", text: "Keep the good ones close" },
      {
        type: "paragraph",
        text: "A bookmark is easy to forget, so keep a short list and clear out the ones you never reopen. The weekly newsletter in the footer sends a few fresh sites to your inbox if you would rather not browse at all.",
      },
      {
        type: "paragraph",
        text: "The best site you find this month might have only a handful of daily visitors. Try it, vote for it if you like it, and tell one person. That is how good small sites get found.",
      },
    ],
  },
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
    slug: "what-is-a-web-directory",
    title: "What is a web directory? A plain guide",
    excerpt:
      "Web directories explained: what they do, how they differ from search engines, and how to use them to find or share useful sites.",
    date: "2026-12-15",
    readingMinutes: 5,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "SEO",
    tags: ["web directory", "website directory", "seo", "backlinks", "indie web"],
    accent: "red",
    blocks: [
      {
        type: "paragraph",
        text: "A web directory is a list of websites grouped by topic, place or purpose. People used them long before search engines became good, and they are still useful today. Here is what a directory is, how it differs from search, and how to use one well.",
      },
      { type: "heading", text: "A directory is a curated list, not a search engine" },
      {
        type: "paragraph",
        text: "A search engine crawls the web and builds a huge index. It tries to answer a specific query. A directory starts with a smaller set of sites that a person or a community chose to include. You browse it by category, tag or collection, and every entry is supposed to earn its place.",
      },
      { type: "heading", text: "Three kinds of web directory" },
      {
        type: "list",
        items: [
          "General directories collect many kinds of sites, from tools to games to personal blogs.",
          "Niche directories focus on one subject, such as browser games, design tools or local services.",
          "Local directories list businesses and places in a city or region.",
          "Hand-picked directories sit across these types. base31.org is a hand-picked directory for small, useful and interesting websites.",
        ],
      },
      { type: "heading", text: "Why directories still matter in 2026" },
      {
        type: "paragraph",
        text: "The biggest search engines show the most popular pages first. A directory can show a site that is new, tiny or hard to describe in a search query. That makes it a good place to find something before your friends do.",
      },
      {
        type: "list",
        items: [
          "For visitors: a focused way to browse when you do not know what to search for.",
          "For makers: a listing can send real visitors and help search engines discover a new site.",
          "For the web: every reviewed listing is a small vote for the kind of sites the owner wants to see.",
        ],
      },
      { type: "heading", text: "How to use a directory as a visitor" },
      {
        type: "paragraph",
        text: "Pick a collection and look at a few cards. Read the description and tags before you click, then open the site in a new tab so you can come back. Vote for anything you would recommend to a friend. The vote helps other visitors find it, and it costs nothing.",
      },
      { type: "heading", text: "How to use a directory as a maker" },
      {
        type: "paragraph",
        text: "Read the directory rules before you submit. Then make the listing useful for a stranger: a clear name, an honest description, the right collection and a contact email you check. Do not send the same site ten times or write a sales pitch in the description. On base31.org, submissions are free, and you vote for three other sites before your own listing can be published.",
      },
      { type: "heading", text: "What makes a good directory" },
      {
        type: "list",
        items: [
          "A person reviews submissions, so dead and misleading links do not pile up.",
          "Rules are written in plain language and apply to everyone.",
          "Categories match how visitors look for sites, not how makers want to be ranked.",
          "Votes are open and easy to understand, with no paid placement hiding in the list.",
        ],
      },
      {
        type: "paragraph",
        text: "A directory does not replace search. It gives you a second way to explore: one built on choices instead of rankings. Use both, and you will find corners of the web that never reach page one.",
      },
    ],
  },
  {
    slug: "how-to-submit-your-website-to-a-directory",
    title: "How to submit your website to a directory",
    excerpt:
      "A step-by-step checklist to get your site listed on base31.org and other hand-picked directories, without the usual mistakes.",
    date: "2026-12-13",
    readingMinutes: 5,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "SEO",
    tags: ["submit website", "website directory", "seo", "backlinks", "website promotion"],
    accent: "emerald",
    blocks: [
      {
        type: "paragraph",
        text: "A directory listing is one of the simplest ways to get your site in front of people who are already looking for something new. It can also give you a link and a place to collect feedback. Here is how to make a submission that gets accepted.",
      },
      { type: "heading", text: "Before you submit: a ten-minute check" },
      {
        type: "list",
        items: [
          "Open your link in a private window. It should load without a login or a broken redirect.",
          "Check the page on a phone. The main action should be easy to find and tap.",
          "Write a one-sentence answer to: what does this site do?",
          "Make sure the name, favicon and title match what visitors will see.",
          "Use a contact email you actually read, and check the spelling.",
        ],
      },
      { type: "heading", text: "Write a description that works" },
      {
        type: "paragraph",
        text: "A good description says what the site is, what you do there and anything a visitor should know before clicking. Keep it plain. Instead of “the ultimate platform for creators”, try “A free planner that turns a room photo into a printable furniture layout.” One clear benefit beats five adjectives.",
      },
      { type: "heading", text: "Pick the right collection and tags" },
      {
        type: "paragraph",
        text: "Choose the collection a visitor would look in first. If your site is a typing test, Productivity fits better than Tech & software. Then add two to five short tags that describe what the site is and what someone might search for.",
      },
      {
        type: "categories",
        slugs: ["productivity", "developer", "design"],
      },
      { type: "heading", text: "Understand the voting rule" },
      {
        type: "paragraph",
        text: "base31.org asks you to vote for at least three other sites before your listing goes live. This is not a fee or a trick. It keeps the directory active and helps good sites with few votes get seen. Pick sites you would honestly recommend, then publish.",
      },
      { type: "heading", text: "What happens after you hit publish" },
      {
        type: "paragraph",
        text: "Your listing enters the directory and can appear in its collection, in search and in the newest row. People can vote for it, and the Rank page updates with live votes. An editor may adjust the description or category to keep the directory consistent. If you need a change later, email the team with the listing address.",
      },
      { type: "heading", text: "Common reasons a listing is rejected" },
      {
        type: "list",
        items: [
          "The link is broken, parked or points to a mostly empty page.",
          "The description is all marketing and does not explain what the site does.",
          "The site is in the wrong collection, or the same site has duplicate listings.",
          "The pricing or maker details are misleading, or the contact email bounces.",
          "The site breaks the Community Guidelines, such as malware, adult content or deceptive downloads.",
        ],
      },
      { type: "heading", text: "Do directory links help SEO?" },
      {
        type: "paragraph",
        text: "A link from a respected directory can help search engines discover your site and can send visitors who are already interested. It is not a magic ranking boost. One useful listing on a directory people actually browse is worth more than fifty links from empty sites that accept anything. Choose directories that review submissions, follow their rules and measure the visits you get.",
      },
      {
        type: "paragraph",
        text: "Before you submit to base31.org, read the Community Guidelines and check the checklist above. A clear listing takes ten minutes to prepare and makes a much better first impression.",
      },
    ],
  },
  {
    slug: "promote-your-indie-website-without-an-ad-budget",
    title: "How to promote an indie website without an ad budget",
    excerpt:
      "Practical ways to get your first visitors: directories, maker communities, a clear landing page and small updates people want to share.",
    date: "2026-12-11",
    readingMinutes: 6,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Growth",
    tags: ["indie website", "website promotion", "website launch", "marketing"],
    accent: "amber",
    blocks: [
      {
        type: "paragraph",
        text: "You do not need an ad budget to get your first hundred visitors. You need a clear site and a few places where your people already spend time. These steps work for a small tool, a game, a portfolio or a one-page experiment.",
      },
      { type: "heading", text: "Make the first click easy" },
      {
        type: "list",
        items: [
          "Say what the site does in one sentence at the top of the page, in plain words.",
          "Show the thing in action with a screenshot or a live demo, not a long story.",
          "Give visitors one main button. Do not make them choose between five actions.",
          "Keep the page fast and readable on a phone.",
          "Do not hide the main feature behind a sign-up wall. Let people try it first.",
        ],
      },
      { type: "heading", text: "List your site where people already browse" },
      {
        type: "paragraph",
        text: "A hand-picked directory puts your site in front of visitors who are already looking for something new. Take the time to write a good listing, choose the right category and add honest tags. Then stop. Sending the same site to a hundred low-quality directories takes hours and sends almost no visitors.",
      },
      { type: "heading", text: "Share how you made it" },
      {
        type: "paragraph",
        text: "People share the story behind a small site as often as the site itself. A short build note, a surprising design choice or a before-and-after can be more interesting than another launch announcement. Show one real decision you made and what you learned from it.",
      },
      { type: "heading", text: "Ask a small group for honest feedback" },
      {
        type: "paragraph",
        text: "Send your site to a few people you trust and ask what confused them. Watch where they pause, not just what they say. Fix the biggest problem, then ask again. Do not ask strangers to manipulate votes or rankings. Ask them to try the site and tell you if they would use it again.",
      },
      { type: "heading", text: "Give people a reason to come back" },
      {
        type: "paragraph",
        text: "Not every site needs a daily update. A small tool can be finished and still be worth sharing. If your site changes, add a short note on the page so returning visitors see what is new. A new level, a fresh template or a faster page is a good reason to post an update.",
      },
      { type: "heading", text: "A simple weekly rhythm" },
      {
        type: "list",
        items: [
          "Submit your site to one good directory you have actually read.",
          "Share one thing you made or learned in a community where it fits.",
          "Make one small improvement from the feedback you received.",
          "Reply to every message from a visitor or maker.",
        ],
      },
      {
        type: "quote",
        text: "The first hundred visitors rarely come from one big launch. They come from twenty small sends.",
      },
      {
        type: "paragraph",
        text: "Pick one channel, do it well and keep the site easy to try. Visitors who like what they find will bookmark it and send it on. That is the slow, durable kind of growth that fits a small site.",
      },
    ],
  },
  {
    slug: "where-to-find-free-browser-games",
    title: "Where to find free browser games worth playing",
    excerpt:
      "A short guide to free browser games that respect your time: quick puzzles, one-button toys and calm experiments you can open in a tab.",
    date: "2026-12-10",
    readingMinutes: 5,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Field notes",
    tags: ["browser games", "free online games", "puzzle games", "games directory"],
    accent: "rose",
    blocks: [
      {
        type: "paragraph",
        text: "The best browser games do not ask for a download, an account or an hour of your evening. You open a tab, play for a few minutes and leave in a better mood. Here is where to look and what to skip.",
      },
      { type: "heading", text: "Start with a short daily game" },
      {
        type: "paragraph",
        text: "A daily puzzle gives you a small reason to come back tomorrow. Shople asks you to name a brand from clues. Krillion scores seven quick answers by how rare they are. Both are easy to try in a break and do not need a sign-up to start.",
      },
      { type: "heading", text: "Try a one-button toy" },
      {
        type: "paragraph",
        text: "Some of the best browser toys have almost no rules. Prismtect turns starlight into a rainbow while you drag a glass prism across the sky. Synfield lets you push light and sound with your mouse. FindYourFidget is a tiny board of numbered bubbles to pop. There is no score to chase, which is the point.",
      },
      { type: "heading", text: "Browse by mood, not genre" },
      {
        type: "paragraph",
        text: "Do not start with the question “what genre do I want?” Ask what kind of break you need. If you want to think, open Games & puzzles. If you want a quick laugh or a self-check, try Quizzes & tests. If you are playing with family, look at Kids & family.",
      },
      {
        type: "categories",
        slugs: ["games", "quizzes", "kids"],
      },
      { type: "heading", text: "What to skip" },
      {
        type: "list",
        items: [
          "Pages that make you create an account before you can try the game.",
          "Fake download buttons or pop-ups that look like system warnings.",
          "Games that promise real-money rewards or ask for payment to keep playing.",
          "Sites that start loud audio without asking.",
        ],
      },
      { type: "heading", text: "Vote and help good games rise" },
      {
        type: "paragraph",
        text: "If a game makes you smile, vote for it on its card. Votes decide the order on the Rank page, so a small game with a few happy players can sit beside a much bigger one. You can also submit a game you made or one you love that is missing from the directory.",
      },
      {
        type: "paragraph",
        text: "The Games tab has a Bored button that opens a random site from the directory. Use it when you have two minutes and no plan. You might find a toy you keep coming back to.",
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
    slug: "why-independent-websites-matter",
    title: "Why independent websites still matter",
    excerpt:
      "The small web is full of sites made by one person or a tiny team. Here is why those sites are worth finding, sharing and protecting.",
    date: "2026-12-05",
    readingMinutes: 5,
    author: "base31.org editors",
    authorRole: "Curation desk",
    topic: "Field notes",
    tags: ["indie web", "small web", "independent websites", "web directory"],
    accent: "sky",
    blocks: [
      {
        type: "paragraph",
        text: "Most of the time we spend online goes to a few huge platforms. They are fast and familiar, but they are built to keep us scrolling. Independent websites are different. They are made by a person or a small team, for a reason that is usually easy to understand.",
      },
      { type: "heading", text: "Made by a person, not a feed" },
      {
        type: "paragraph",
        text: "A small site has a point of view. It might have odd colors, a hand-written about page or one feature that exists because the maker wanted it. Those details tell you that someone chose to build this thing. When you send feedback, a real person may read it and fix the page that afternoon.",
      },
      { type: "heading", text: "Small sites try strange ideas" },
      {
        type: "paragraph",
        text: "A big company needs a market before it ships an idea. A person with a weekend can make a tool that compares lengths to everyday objects, a finder for mini golf courses or a single-button toy that turns starlight into a rainbow. Many of those ideas stay small. A few grow into something everyone uses. Either way, they make the web less uniform.",
      },
      { type: "heading", text: "The web is more than a search box" },
      {
        type: "paragraph",
        text: "Search is useful when you know what you want. Discovery is different: it is how you find things you did not know to look for. A directory, a links page or a friend's recommendation can show you a site that would never match your usual queries. Small communities and personal sites keep that path alive.",
      },
      { type: "heading", text: "Supporting the small web takes minutes" },
      {
        type: "list",
        items: [
          "Visit one new site a week and stay for a minute.",
          "Vote for a site you like, or send it to one friend who would use it.",
          "Send a short note to a maker when something does not work or made you smile.",
          "Submit your own site to a hand-picked directory so other people can find it.",
          "Report broken or misleading listings instead of sharing them.",
        ],
      },
      {
        type: "quote",
        text: "Every bookmark is a small vote for the kind of web you want to see.",
      },
      {
        type: "paragraph",
        text: "You do not have to leave the big platforms to enjoy the small web. Keep a few independent sites in your bookmarks alongside everything else. Open one when you have a quiet minute. The web is at its best when there are many doors to choose from.",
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
