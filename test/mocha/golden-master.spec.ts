import { expect } from 'chai';
import { describe, it } from 'mocha';
import { execFileSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Item, GildedRose } from '@/gilded-rose';

// Golden master : compare la sortie actuelle à des fichiers de référence versionnés.
// Régénération volontaire uniquement : UPDATE_GOLDEN=1 npm run test:mocha

function verifier(fichier: string, actuel: string) {
  const chemin = join(__dirname, 'fixtures', fichier);
  if (process.env.UPDATE_GOLDEN) writeFileSync(chemin, actuel);
  expect(actuel).to.equal(readFileSync(chemin, 'utf-8'));
}

describe('Gilded Rose - golden master', () => {
  it('texttest sur 30 jours', function () {
    this.timeout(30000);
    const sortie = execFileSync(
      process.execPath,
      ['-r', 'ts-node/register', 'test/golden-master-text-test.ts', '30'],
      { encoding: 'utf-8' },
    );
    verifier('texttest-30-jours.txt', sortie);
  });

  it('combinaisons nom x sellIn x quality', () => {
    const noms = ['foo', 'Aged Brie', 'Backstage passes to a TAFKAL80ETC concert',
      'Sulfuras, Hand of Ragnaros', 'Conjured Mana Cake'];
    const sellIns = [-2, -1, 0, 1, 5, 6, 7, 10, 11, 12];
    const qualities = [-1, 0, 1, 2, 47, 48, 49, 50, 51, 80];
    const lignes: string[] = [];
    for (const nom of noms) {
      for (const s of sellIns) {
        for (const q of qualities) {
          const [i] = new GildedRose([new Item(nom, s, q)]).updateQuality();
          lignes.push(`${nom} | ${s}, ${q} -> ${i.sellIn}, ${i.quality}`);
        }
      }
    }
    verifier('combinaisons.txt', lignes.join('\n') + '\n');
  });
});
