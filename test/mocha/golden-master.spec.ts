import { expect } from 'chai';
import { describe, it } from 'mocha';
import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

// Golden master: compares the output to a reference that complies with the requirements.

function verifyAgainstFixture(fileName: string, actual: string) {
  const fixturePath = join('test', 'mocha', 'fixtures', fileName);
  expect(actual).to.equal(readFileSync(fixturePath, 'utf-8'));
}

describe('Gilded Rose - golden master', () => {
  it('texttest over 30 days', function () {
    this.timeout(30000);
    const output = execFileSync(
      process.execPath,
      ['-r', 'ts-node/register', 'test/golden-master-text-test.ts', '30'],
      { encoding: 'utf-8' },
    );
    verifyAgainstFixture('texttest-30-days.txt', output);
  });
});
