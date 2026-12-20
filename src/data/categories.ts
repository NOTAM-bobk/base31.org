import { sites, type Site } from "@/data/sites";

export type CategorySlug =
  | "games"
  | "quizzes"
  | "media"
  | "kids"
  | "ai-tools"
  | "design"
  | "photography"
  | "printables"
  | "developer"
  | "directories"
  | "community"
  | "productivity"
  | "finance"
  | "wellbeing"
  | "local"
  | "reference";

export type CategoryGroup = "Play" | "Create" | "Explore";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  group: CategoryGroup;
};

export const categoryGroups: CategoryGroup[] = ["Play", "Create", "Explore"];

export const categories: Category[] = [
  {
    slug: "games",
    name: "Games & puzzles",
    description: "Browser games, word ladders, daily puzzles and small interactive toys.",
    group: "Play",
  },
  {
    slug: "quizzes",
    name: "Quizzes & tests",
    description: "Personality quizzes, reaction tests and playful self-checks.",
    group: "Play",
  },
  {
    slug: "media",
    name: "Music & media",
    description: "Music discovery, sound toys, film experiments and comics.",
    group: "Play",
  },
  {
    slug: "kids",
    name: "Kids & family",
    description: "Playful, printable and family-friendly corners of the web.",
    group: "Play",
  },
  {
    slug: "ai-tools",
    name: "AI tools",
    description: "Generative video, image and design tools for quick creative experiments.",
    group: "Create",
  },
  {
    slug: "design",
    name: "Creative & design",
    description: "Portfolios, color tools, art experiences and printable design projects.",
    group: "Create",
  },
  {
    slug: "photography",
    name: "Photo & video",
    description: "Portfolios, camera gear and editing references for visual storytellers.",
    group: "Create",
  },
  {
    slug: "printables",
    name: "Printables & paper craft",
    description: "Printable cards, paper crafts, planners and templates you can make at home.",
    group: "Create",
  },
  {
    slug: "developer",
    name: "Tech & software",
    description: "Developer resources, software and analytical tools for building things.",
    group: "Create",
  },
  {
    slug: "directories",
    name: "Directories",
    description: "Curated indexes for games, products, communities and local services.",
    group: "Explore",
  },
  {
    slug: "community",
    name: "Community & social",
    description: "Small forums, shared spaces and places where people trade ideas.",
    group: "Explore",
  },
  {
    slug: "productivity",
    name: "Productivity",
    description: "Calculators, converters, typing tests and everyday utilities.",
    group: "Explore",
  },
  {
    slug: "finance",
    name: "Money & finance",
    description: "Price checks, fee calculators and tools for planning your money.",
    group: "Explore",
  },
  {
    slug: "wellbeing",
    name: "Health & reflection",
    description: "Health references, personality quizzes and reflective experiments.",
    group: "Explore",
  },
  {
    slug: "local",
    name: "Local & services",
    description: "City guides and finders for shops, courses and services near you.",
    group: "Explore",
  },
  {
    slug: "reference",
    name: "Reference & learning",
    description: "Guides, archives and fan references worth bookmarking.",
    group: "Explore",
  },
];

const categoriesBySlug = new Map(categories.map((category) => [category.slug, category]));

export const categoryAssignments: Record<string, CategorySlug> = {
  // Games & puzzles
  "https://crokocat.com/game/dustbot/": "games",
  "https://fish-sort-puzzle.com/": "games",
  "https://milly.one/the-coat-check": "games",
  "https://shitle.com/": "games",
  "https://playpeele.com/": "games",
  "https://crokocat.com/game/flagfield/": "games",
  "https://pippeek.com/": "games",
  "https://backmir.org/en/": "games",
  "https://pokesurvivor.co/": "games",
  "https://dailyredgame.com/": "games",
  "https://onlinesudoku.io/": "games",
  "https://www.findyourfidget.com/play/pop-it/": "games",
  "https://brainilabgames.com/games/number-route/": "games",
  "https://playshople.com/?utm_source=base31&utm_medium=referral&utm_campaign=launch": "games",
  "https://www.coolguessgame.com/": "games",
  "https://mimicparty.me/": "games",
  "https://krillion.me/": "games",
  "https://dragonbonding.com/": "games",
  "https://playatyours.com/play/the-switched-lunch/": "games",
  "https://puzzlify.app/en/puzzle-maker/": "games",

  // Quizzes & tests
  "https://toporbottomtest.com/": "quizzes",
  "https://mbti.rikiplay.kr/": "quizzes",
  "https://echo.melsori.com/": "quizzes",
  "https://tranquillab.app/": "quizzes",
  "https://reaction-time-test.org/": "quizzes",
  "https://reactiontimetest.si/": "quizzes",
  "https://cpstest.si/": "quizzes",

  // Music & media
  "https://lokisvideo.com/": "media",
  "https://randomsonggenerator.app/": "media",
  "https://www.muscans.org/": "media",
  "https://shortdramafix.com/": "media",
  "https://gesturesynthlab.com/": "media",
  "https://trendingtiktoksongs.com/": "media",

  // Kids & family
  "https://jigsaway.com/": "kids",
  "https://onlinekidsgames.net": "kids",
  "https://www.virtualbouquetmaker.com/": "kids",
  "https://allpartygames.com/": "kids",

  // AI tools
  "https://crazyfrogai.art/": "ai-tools",
  "https://bulin47aipro.org/": "ai-tools",
  "https://aidimedimebaby.video": "ai-tools",
  "https://www.trybestspecs.com/": "ai-tools",
  "https://www.kling3ai.net/kling/kling-4": "ai-tools",
  "https://thumbnailmake.com/": "ai-tools",
  "https://raindanceaipro.org/": "ai-tools",
  "https://teslawrapgenerator.com/": "ai-tools",
  "https://frameow.com/": "ai-tools",
  "https://zombieai.video/": "ai-tools",

  // Creative & design
  "https://tools.hellokeyboard.com/color-shades-generator/": "design",
  "https://prismtect.com/?r=base31": "design",
  "https://www.sozaibiyori.com/": "design",
  "https://synfield.space/explore/": "design",
  "https://www.irorecipe.com/": "design",
  "https://appscreen.pro": "design",
  "https://drawingideas.net/random-drawing-generator/": "design",
  "https://sulayman-bowles.dev/": "design",
  "https://www.kurashiprint.com/": "printables",

  // Photo & video
  "https://geardex.app/?utm_source=base31&utm_medium=directory&utm_campaign=launch-directories":
    "photography",
  "https://jaellefrancoeur.com/": "photography",
  "https://photocraftdownload.com/": "photography",

  // Printables & paper craft
  "https://partypagekit.com/bingo-card-generator/": "printables",
  "https://www.squishyguide.com/en/templates/": "printables",
  "https://www.paperdollprintables.com/maker/": "printables",
  "https://wehomzfurn.com/pages/paper-furniture-kit": "printables",

  // Tech & software
  "https://followertracker.io/": "developer",
  "https://codemodshub.com/": "developer",
  "https://softwareinspect.com/": "developer",
  "https://dagmor.app/": "developer",

  // Directories
  "https://www.base31.org/": "directories",
  "https://cargames.si/": "directories",
  "https://freeonlinegames.si/": "directories",
  "https://dungeoncrawlinggames.com/": "directories",
  "https://coopdungeoncrawler.com/": "directories",
  "https://solanabulls.com/": "directories",
  "https://brainrotgaming.com/": "directories",
  "https://geometrydash.si/": "directories",
  "https://smallenginelookup.com/": "local",
  "https://browsergame.online": "directories",
  "https://browsergames.top": "directories",
  "https://ceramiccoatingshopsnearme.com/": "local",
  "https://minigolfspots.com/": "local",
  "https://realrank.lol": "directories",

  // Community & social
  "https://quxnet.net/about": "community",
  "https://deslove.com/": "community",
  "https://igyeon.com/": "community",
  "https://pdrive.fun/": "community",

  // Productivity
  "https://multiconverter.online/uniruler/": "productivity",
  "https://typingtest.si/": "productivity",
  "https://www.taishokutodoke.com/": "productivity",

  // Money & finance
  "https://www.agprolabs.com/": "finance",
  "https://meuquintodia.com/": "finance",
  "https://shopchinaguide.com/guides/price-check/": "finance",
  "https://steamvaults.org/tools/steam-market-fee-calculator": "finance",

  // Health & reflection
  "https://www.aligurtuna.com/": "wellbeing",
  "https://apennyforthoughts.com/": "wellbeing",
  "https://dream.melsori.com/": "wellbeing",

  // Reference & learning
  "https://www.babaminsiirdefteri.com/": "reference",
  "https://azerothsurvivors.app/": "reference",
  "https://gamecreatorradar.com/": "reference",
  "https://footballlegends.si/": "reference",
  "https://defendersrpggames.net/": "reference",
  "https://easymorsecode.com/": "reference",
  "https://all22pokemon.online/": "reference",
  "https://acehangar.com/": "reference",
  "https://aion2classfinder.com/": "reference",
  "https://www.whocriedagi.com/": "reference",

  // ---------------------------------------------------------------------------
  // Sites submitted to base31.org (base31 config/submissions.json, 92 entries)
  // ---------------------------------------------------------------------------

  // Games & puzzles
  "https://wordpuzzleworld.com/": "games",
  "https://playschizle.com/": "games",
  "https://coogame.org/": "games",
  "https://fortillion.net/": "games",
  "https://diedhere-ak6.pages.dev/play": "games",
  "https://games.betterthanhtml.com/395-proof-or-bluff.html": "games",
  "https://meldlive.fun": "games",
  "https://rigged.today/": "games",
  "https://yeet-a-snowman.vercel.app/": "games",
  "https://landlordia.app": "games",
  "https://catsudoku.org/pet-the-cat?utm_source=base31&utm_medium=referral&utm_campaign=pet_the_cat_launch":
    "games",
  "https://mydistraction.ai/play/vent?pick=boss&utm_source=base31&utm_medium=directory&utm_campaign=first_play&utm_content=v3_office":
    "games",
  "https://www.farting-game.com/": "games",
  "https://birdgacha.com/": "games",
  "https://wowarenabrowser.com": "games",
  "https://squishyloop.com/": "games",
  "https://goodbuild.cc": "games",
  "https://craftyourcat.com/": "games",
  "https://lifesimulatorgames.com": "games",

  // Quizzes & tests
  "https://room-rubato.vercel.app/": "quizzes",
  "https://deretests.com/": "quizzes",
  "https://harrypotterhousequiz.net/": "quizzes",
  "https://sinvela.com/": "quizzes",
  "https://quizlantern.com/": "quizzes",
  "https://vicelet.com/": "quizzes",

  // Music & media
  "https://customsong.vip/": "media",
  "https://stiksound.org/": "media",
  "https://stickersconsonido.net": "media",
  "https://louderkit.com/": "media",
  "https://botflix.tv": "media",
  "https://baochilizhi.com/": "media",
  "https://findmyaudiotwin.one/": "media",
  "https://nightcore.tools/": "media",
  "https://tryklakk.com/en/keyboard-sounds/": "media",
  "https://whatyoudontknow.org/": "media",
  "https://ambientsound.online/": "media",

  // Kids & family
  "https://glowmytree.com/": "kids",
  "https://merry-pass-party.classyalgae32.chatgpt.site/?src=base31": "kids",
  "https://hopeofthepantheon.me/christmas-story/start/?lang=en": "kids",
  "https://lightmycake.com": "kids",
  "https://decoratemytree.app": "kids",

  // AI tools
  "https://removetext.video/": "ai-tools",
  "https://voiceaichecker.com/": "ai-tools",
  "https://reincarna.lid-radar.online/": "ai-tools",
  "https://momentrescue.com/": "ai-tools",

  // Creative & design
  "https://namegenhub.com/name-combiner/": "design",
  "https://1039.ai/": "design",
  "https://delete2026.pages.dev/?utm_source=base31": "design",
  "https://kaomojibox.com/": "design",
  "https://worldstokeep.com/": "design",
  "https://gptisgod.com/100": "design",
  "https://mandalamaker.online/": "design",
  "https://artcraftguide.org/tools/creative-app-finder/": "design",
  "https://bannerpixel.com/": "design",

  // Photo & video
  "https://makelowquality.com/image-quality-reducer/": "photography",
  "https://tobidase.co.jp/demo/photo-frame": "photography",

  // Printables & paper craft
  "https://mazegenerator.app/": "printables",

  // Tech & software
  "https://nvme.info/": "developer",

  // Directories
  "https://mbggn.com/": "directories",
  "https://play-free.games/": "directories",
  "https://toolmarina.com/": "directories",
  "https://playunblocked.github.io/": "directories",

  // Productivity
  "https://punchclockcalculator.com/": "productivity",
  "https://dough-calculator.com/": "productivity",
  "https://freightclass.app/": "productivity",
  "https://listmatcher.com/": "productivity",
  "https://printcalc3d.com/": "productivity",
  "https://ez.lol/": "productivity",
  "https://mealpickerwheel.com/": "productivity",
  "https://checkrows-lab.dewy-yew-3317.chatgpt.site/en/offline-quote-maker?ref=base31":
    "productivity",
  "https://next-move-beta.key9997.chatgpt.site/side-quests": "productivity",

  // Money & finance
  "https://www.menloinsurance.com/library/cost-calculator": "finance",

  // Health & reflection
  "https://endlesslove.us/": "wellbeing",
  "https://momentalsleep.com/tools/sleep-sounds-mixer": "wellbeing",
  "https://smallchoicescount.com": "wellbeing",
  "https://petmemorialhall.com/hall": "wellbeing",
  "https://shouldi.fyi/": "wellbeing",

  // Community & social
  "https://adventwithafriend.com/": "community",
  "https://adventcalendar.day/": "community",
  "https://adventwithfriends.zone/": "community",
  "https://santaloop.site/": "community",
  "https://togetherbits.com/work/5a90d858-d14f-40b8-89d1-d9971400e06a": "community",
  "https://greatwesternpartnerscorp.com/five-million": "community",
  "https://friendtagwall.com/": "community",

  // Reference & learning
  "https://mekiru.com/": "reference",
  "https://vodkagta.com/#checker": "reference",
  "https://parmetertech.com/learn/how-to-calculate-dli": "reference",
  "https://www.answerdig.com/": "reference",
  "https://www.best-gbagames.com/pokemon/weakness-chart/": "reference",
  "https://master-magical-key-free-map.people-of-pe-9018.chatgpt.site/full-map/": "reference",
  "https://hamburgerhillgame.com": "reference",
  "https://tarotmeaning.net": "reference",
};

export function getCategory(slug: string) {
  return categoriesBySlug.get(slug as CategorySlug);
}

type SiteCategoryInfo = { category?: string; categories?: readonly string[] };

type SiteWithCategories = Site & SiteCategoryInfo;

/** Maximum number of collections a single listing can belong to. */
export const MAX_CATEGORIES_PER_SITE = 3;

/** Valid, unique category slugs for a site. The first one is the primary category. */
export function getCategorySlugsForSite(site: SiteCategoryInfo & { url?: string }): CategorySlug[] {
  const raw: readonly string[] =
    Array.isArray(site.categories) && site.categories.length > 0
      ? site.categories
      : site.category
        ? [site.category]
        : site.url && categoryAssignments[site.url]
          ? [categoryAssignments[site.url]!]
          : [];
  const slugs: CategorySlug[] = [];
  for (const value of raw) {
    if (categoriesBySlug.has(value as CategorySlug) && !slugs.includes(value as CategorySlug)) {
      slugs.push(value as CategorySlug);
    }
  }
  return slugs;
}

/** Every category a site belongs to, in display order (primary first). */
export function getCategoriesForSite(site: SiteWithCategories) {
  return getCategorySlugsForSite(site)
    .map((slug) => categoriesBySlug.get(slug))
    .filter((category): category is Category => Boolean(category));
}

export function getCategoryForSite(site: SiteWithCategories) {
  return getCategoriesForSite(site)[0];
}

export function getSitesForCategory(slug: CategorySlug) {
  return sites.filter((site) => getCategorySlugsForSite(site).includes(slug));
}

export function getSitesForCategoryFrom<T extends SiteCategoryInfo & { url?: string }>(
  allSites: readonly T[],
  slug: CategorySlug,
): T[] {
  return allSites.filter((site) => getCategorySlugsForSite(site).includes(slug));
}

export function getCategoryCount(slug: CategorySlug) {
  return getSitesForCategory(slug).length;
}

export function countSitesInCategory(allSites: Site[], slug: CategorySlug) {
  return getSitesForCategoryFrom(allSites, slug).length;
}

export function getCategoriesForGroup(group: CategoryGroup) {
  return categories.filter((category) => category.group === group);
}
