export type SponsorSpot = {
  /** Sponsor name shown as the card headline. */
  name: string;
  /** Sponsor link. Opens in a new tab with rel="sponsored". */
  url: string;
  /** One or two short sentences about the sponsor. */
  tagline: string;
  /** Optional button label. Defaults to "Visit <name>". */
  ctaLabel?: string;
};

/**
 * Paid sponsor placements for the Discover "Sponsor spot" section.
 * Leave empty to show the open-spot invitation. Sponsored items are always
 * labeled and never change the hand-picked listings or the Rank order.
 */
export const sponsorSpots: SponsorSpot[] = [];
