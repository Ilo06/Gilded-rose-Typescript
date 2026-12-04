import { expect } from 'chai';
import { describe, it } from 'mocha';
import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

// Golden master : compare la sortie à une référence conforme aux exigences.

function verifier(fichier: string, actuel: string) {
  const chemin = join('test', 'mocha', 'fixtures', fichier);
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
});
