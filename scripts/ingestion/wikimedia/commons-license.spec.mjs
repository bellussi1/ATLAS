import assert from 'node:assert/strict';
import test from 'node:test';

import { assessCommonsFile } from './commons-license.mjs';

const info = (meta) => ({
  extmetadata: Object.fromEntries(Object.entries(meta).map(([key, value]) => [key, { value }])),
});

// e3d22b85: domínio público não traz LicenseUrl; a justificativa fica na página do arquivo.
test('arquivo em domínio público sem LicenseUrl é reutilizável e aponta a página do arquivo', () => {
  for (const license of ['Public domain', 'PUBLIC DOMAIN', 'public domain']) {
    const result = assessCommonsFile(
      'Mapa antigo 1.jpg',
      info({ LicenseShortName: license, Artist: 'X' }),
    );
    assert.equal(result.reusable, true, license);
    assert.equal(result.licenseUrl, 'https://commons.wikimedia.org/wiki/File:Mapa_antigo_1.jpg');
    assert.equal(result.filePageUrl, result.licenseUrl);
  }
});

test('licença sem URL que não é domínio público continua não reutilizável', () => {
  const result = assessCommonsFile('a.jpg', info({ LicenseShortName: 'CC BY-SA 4.0' }));
  assert.equal(result.licenseUrl, null);
  assert.equal(result.reusable, false);
});
