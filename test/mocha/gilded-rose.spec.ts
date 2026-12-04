import { expect } from 'chai';
import { describe, it } from 'mocha';
import { Item, GildedRose } from '@/gilded-rose';

// Specification tests: they describe what the code MUST do according to the Gilded Rose requirements.
// Out-of-range qualities (< 0, > 50, or Sulfuras other than 80) are unspecified invalid states.

const BRIE = 'Aged Brie';
const PASS = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const NORMAL = 'Elixir of the Mongoose';
const CONJURED = 'Conjured Mana Cake';

type Case = [sellIn: number, quality: number, expectedSellIn: number, expectedQuality: number];

function verifyCases(title: string, name: string, cases: Case[]) {
  describe(title, () => {
    cases.forEach(([sellIn, quality, expectedSellIn, expectedQuality]) => {
      it(`(sellIn ${sellIn}, quality ${quality}) -> (${expectedSellIn}, ${expectedQuality})`, () => {
        const [item] = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
        expect(item).to.include({ name, sellIn: expectedSellIn, quality: expectedQuality });
      });
    });
  });
}

describe('Gilded Rose - specification', () => {
  verifyCases('normal item', NORMAL, [
    [10, 20, 9, 19],
    [1, 20, 0, 19],
    [0, 20, -1, 18],
    [-5, 20, -6, 18],
    [10, 50, 9, 49],
    [10, 0, 9, 0],
    [0, 1, -1, 0],
    [0, 0, -1, 0],
  ]);

  verifyCases('Aged Brie', BRIE, [
    [2, 0, 1, 1],
    [1, 10, 0, 11],
    [0, 10, -1, 12],
    [-5, 10, -6, 12],
    [5, 49, 4, 50],
    [5, 50, 4, 50],
    [0, 49, -1, 50],
    [0, 50, -1, 50],
  ]);

  verifyCases('Backstage passes', PASS, [
    [15, 20, 14, 21],
    [11, 20, 10, 21],
    [10, 20, 9, 22],
    [6, 20, 5, 22],
    [5, 20, 4, 23],
    [1, 20, 0, 23],
    [0, 20, -1, 0],
    [-5, 20, -6, 0],
    [15, 50, 14, 50],
    [10, 49, 9, 50],
    [5, 48, 4, 50],
    [5, 49, 4, 50],
    [0, 50, -1, 0],
  ]);

  verifyCases('Sulfuras', SULFURAS, [
    [10, 80, 10, 80],
    [0, 80, 0, 80],
    [-1, 80, -1, 80],
  ]);

  verifyCases('Conjured (degrades twice as fast)', CONJURED, [
    [3, 6, 2, 4],
    [1, 6, 0, 4],
    [0, 6, -1, 2],
    [-5, 6, -6, 2],
    [5, 50, 4, 48],
    [5, 1, 4, 0],
    [5, 0, 4, 0],
    [0, 3, -1, 0],
    [0, 0, -1, 0],
  ]);

  describe('special names are matched exactly', () => {
    ['aged brie', 'Aged Brie ', 'Sulfuras', 'Backstage passes', ''].forEach(name => {
      it(`"${name}" is a normal item`, () => {
        const [item] = new GildedRose([new Item(name, 5, 10)]).updateQuality();
        expect(item).to.include({ name, sellIn: 4, quality: 9 });
      });
    });
  });

  describe('item collection', () => {
    it('is empty by default', () => {
      expect(new GildedRose().updateQuality()).to.deep.equal([]);
    });

    it('mutates and returns the same array and objects', () => {
      const item = new Item(NORMAL, 5, 10);
      const items = [item];
      const result = new GildedRose(items).updateQuality();
      expect(result).to.equal(items);
      expect(result[0]).to.equal(item);
      expect(item.quality).to.equal(9);
    });

    it('updates each item independently', () => {
      const items = new GildedRose([
        new Item(NORMAL, 5, 10),
        new Item(BRIE, 5, 10),
        new Item(SULFURAS, 5, 80),
        new Item(PASS, 5, 10),
      ]).updateQuality();
      expect(items.map(i => [i.sellIn, i.quality])).to.deep.equal([[4, 9], [4, 11], [5, 80], [4, 13]]);
    });
  });
});
