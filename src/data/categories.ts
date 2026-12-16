import { sites, type Site } from "@/data/sites";

export type CategorySlug =
  | "games"
  | "kids"
  | "media"
  | "ai-tools"
  | "design"
  | "developer"
  | "directories"
  | "productivity"
  | "wellbeing"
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
    slug: "kids",
    name: "Kids & family",
    description: "Playful, printable and family-friendly corners of the web.",
    group: "Play",
  },
  {
    slug: "media",
    name: "Music & media",
    description: "Music discovery, sound toys, film experiments and comics.",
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
    slug: "productivity",
    name: "Productivity",
    description: "Calculators, converters, typing tests and everyday utilities.",
    group: "Explore",
  },
  {
    slug: "wellbeing",
    name: "Health & reflection",
    description: "Health references, personality quizzes and reflective experiments.",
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

  // Kids & family
  "https://partypagekit.com/bingo-card-generator/": "kids",
  "https://jigsaway.com/": "kids",
  "https://onlinekidsgames.net": "kids",
  "https://www.virtualbouquetmaker.com/": "kids",
  "https://allpartygames.com/": "kids",
  "https://www.squishyguide.com/en/templates/": "kids",
  "https://www.paperdollprintables.com/maker/": "kids",

  // Music & media
  "https://lokisvideo.com/": "media",
  "https://randomsonggenerator.app/": "media",
  "https://www.muscans.org/": "media",
  "https://pdrive.fun/": "media",
  "https://shortdramafix.com/": "media",
  "https://gesturesynthlab.com/": "media",
  "https://trendingtiktoksongs.com/": "media",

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
  "https://jaellefrancoeur.com/": "design",
  "https://synfield.space/explore/": "design",
  "https://www.irorecipe.com/": "design",
  "https://wehomzfurn.com/pages/paper-furniture-kit": "design",
  "https://appscreen.pro": "design",
  "https://quxnet.net/about": "design",
  "https://drawingideas.net/random-drawing-generator/": "design",
  "https://sulayman-bowles.dev/": "design",
  "https://deslove.com/": "design",
  "https://www.kurashiprint.com/": "design",

  // Tech & software
  "https://www.agprolabs.com/": "developer",
  "https://followertracker.io/": "developer",
  "https://geardex.app/?utm_source=base31&utm_medium=directory&utm_campaign=launch-directories":
    "developer",
  "https://codemodshub.com/": "developer",
  "https://softwareinspect.com/": "developer",
  "https://dagmor.app/": "developer",

  // Directories
  "https://cargames.si/": "directories",
  "https://freeonlinegames.si/": "directories",
  "https://dungeoncrawlinggames.com/": "directories",
  "https://coopdungeoncrawler.com/": "directories",
  "https://solanabulls.com/": "directories",
  "https://brainrotgaming.com/": "directories",
  "https://geometrydash.si/": "directories",
  "https://smallenginelookup.com/": "directories",
  "https://browsergame.online": "directories",
  "https://browsergames.top": "directories",
  "https://ceramiccoatingshopsnearme.com/": "directories",
  "https://minigolfspots.com/": "directories",
  "https://realrank.lol": "directories",

  // Productivity
  "https://multiconverter.online/uniruler/": "productivity",
  "https://reaction-time-test.org/": "productivity",
  "https://reactiontimetest.si/": "productivity",
  "https://typingtest.si/": "productivity",
  "https://meuquintodia.com/": "productivity",
  "https://cpstest.si/": "productivity",
  "https://www.taishokutodoke.com/": "productivity",
  "https://shopchinaguide.com/guides/price-check/": "productivity",
  "https://steamvaults.org/tools/steam-market-fee-calculator": "productivity",

  // Health & reflection
  "https://www.aligurtuna.com/": "wellbeing",
  "https://toporbottomtest.com/": "wellbeing",
  "https://apennyforthoughts.com/": "wellbeing",
  "https://mbti.rikiplay.kr/": "wellbeing",
  "https://echo.melsori.com/": "wellbeing",
  "https://tranquillab.app/": "wellbeing",
  "https://dream.melsori.com/": "wellbeing",

  // Reference & learning
  "https://www.babaminsiirdefteri.com/": "reference",
  "https://azerothsurvivors.app/": "reference",
  "https://gamecreatorradar.com/": "reference",
  "https://footballlegends.si/": "reference",
  "https://photocraftdownload.com/": "reference",
  "https://defendersrpggames.net/": "reference",
  "https://easymorsecode.com/": "reference",
  "https://all22pokemon.online/": "reference",
  "https://acehangar.com/": "reference",
  "https://aion2classfinder.com/": "reference",
  "https://www.whocriedagi.com/": "reference",
  "https://igyeon.com/": "reference",
};

export function getCategory(slug: string) {
  return categoriesBySlug.get(slug as CategorySlug);
}

export function getCategoryForSite(site: Site & { category?: string }) {
  const slug = site.category ?? categoryAssignments[site.url];
  return slug ? categoriesBySlug.get(slug as CategorySlug) : undefined;
}

export function getSitesForCategory(slug: CategorySlug) {
  return sites.filter((site) => categoryAssignments[site.url] === slug);
}

export function getSitesForCategoryFrom(allSites: Site[], slug: CategorySlug) {
  return allSites.filter((site) => getCategoryForSite(site)?.slug === slug);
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
