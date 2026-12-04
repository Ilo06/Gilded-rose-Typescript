import { expect } from 'chai';
import { describe, it } from 'mocha';
import { Item, GildedRose } from '@/gilded-rose';

// Tests de caractérisation : ils décrivent ce que le code FAIT, pas ce qu'il devrait faire.

const BRIE = 'Aged Brie';
const PASS = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const NORMAL = 'Elixir of the Mongoose';
const CONJURED = 'Conjured Mana Cake';

type Cas = [sellIn: number, quality: number, sellInApres: number, qualityApres: number];

function figer(titre: string, name: string, cas: Cas[]) {
  describe(titre, () => {
    cas.forEach(([sellIn, quality, s, q]) => {
      it(`(sellIn ${sellIn}, quality ${quality}) -> (${s}, ${q})`, () => {
        const [item] = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
        expect(item).to.include({ name, sellIn: s, quality: q });
      });
    });
  });
}

describe('Gilded Rose - caractérisation', () => {
  figer('article normal', NORMAL, [
    [10, 20, 9, 19],
    [1, 20, 0, 19],
    [0, 20, -1, 18],
    [-5, 20, -6, 18],
    [10, 0, 9, 0],
    [0, 1, -1, 0],
    [0, 0, -1, 0],
    [10, 80, 9, 79],   // pas de plafond appliqué
    [0, 80, -1, 78],
    [10, -5, 9, -5],   // une qualité négative reste telle quelle
    [0, -5, -1, -5],
  ]);

  figer('Aged Brie', BRIE, [
    [2, 0, 1, 1],
    [1, 10, 0, 11],
    [0, 10, -1, 12],
    [-5, 10, -6, 12],
    [5, 49, 4, 50],
    [5, 50, 4, 50],
    [0, 49, -1, 50],
    [0, 50, -1, 50],
    [5, 80, 4, 80],    // au-dessus de 50 : ni augmenté ni ramené à 50
    [0, 80, -1, 80],
    [5, -5, 4, -4],
    [0, -5, -1, -3],
  ]);

  figer('Backstage passes', PASS, [
    [15, 20, 14, 21],
    [11, 20, 10, 21],  // frontière +1 / +2
    [10, 20, 9, 22],
    [6, 20, 5, 22],    // frontière +2 / +3
    [5, 20, 4, 23],
    [1, 20, 0, 23],
    [0, 20, -1, 0],    // concert passé
    [-5, 20, -6, 0],
    [15, 50, 14, 50],
    [10, 49, 9, 50],
    [5, 48, 4, 50],
    [5, 49, 4, 50],
    [5, 80, 4, 80],
    [0, 80, -1, 0],
    [15, -5, 14, -4],
    [5, -5, 4, -2],
    [0, -5, -1, 0],
  ]);

  figer('Sulfuras', SULFURAS, [
    [10, 80, 10, 80],
    [0, 80, 0, 80],
    [-1, 80, -1, 80],
    [5, 10, 5, 10],    // la qualité n'est pas forcée à 80
    [-1, -5, -1, -5],
  ]);

  figer('Conjured (traité comme un article normal)', CONJURED, [
    [3, 6, 2, 5],
    [0, 6, -1, 4],
  ]);

  describe('les noms spéciaux sont comparés exactement', () => {
    ['aged brie', 'Aged Brie ', 'Sulfuras', 'Backstage passes', ''].forEach(name => {
      it(`"${name}" est un article normal`, () => {
        const [item] = new GildedRose([new Item(name, 5, 10)]).updateQuality();
        expect(item).to.include({ name, sellIn: 4, quality: 9 });
      });
    });
  });

  describe('collection', () => {
    it('est vide par défaut', () => {
      expect(new GildedRose().updateQuality()).to.deep.equal([]);
    });

    it('mute et retourne le même tableau et les mêmes objets', () => {
      const item = new Item(NORMAL, 5, 10);
      const items = [item];
      const result = new GildedRose(items).updateQuality();
      expect(result).to.equal(items);
      expect(result[0]).to.equal(item);
      expect(item.quality).to.equal(9);
    });

    it('met à jour chaque article indépendamment', () => {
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
