import { describe, expect, it } from "vitest";
import { sites } from "@/data/sites";
import { buildTinderDeck, SITE_TINDER_DECK_SIZE } from "@/lib/site-tinder";

describe("buildTinderDeck", () => {
  it("returns a shuffled copy without changing the input order", () => {
    const input = sites.slice(0, 5);
    const original = input.map((site) => site.url);

    const deck = buildTinderDeck(input, { random: () => 0, size: 10 });

    expect(deck).toHaveLength(5);
    expect(deck.map((site) => site.url)).toEqual([...original.slice(1), original[0]]);
    expect(input.map((site) => site.url)).toEqual(original);
  });

  it("caps the deck at the requested size and drops sites without a url", () => {
    const withEmpty = [...sites, { name: "Empty", url: "", description: "No link." }];

    expect(buildTinderDeck(sites)).toHaveLength(SITE_TINDER_DECK_SIZE);
    expect(buildTinderDeck(withEmpty, { size: 3 })).toHaveLength(3);
    expect(buildTinderDeck(withEmpty, { size: 0 })).toEqual([]);
    expect(buildTinderDeck(withEmpty, { random: () => 0.999 })).not.toContainEqual(
      expect.objectContaining({ url: "" }),
    );
  });
});
