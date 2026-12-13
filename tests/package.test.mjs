import { createElement } from 'react';

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToString } from 'react-dom/server';
import { PhoneInput } from 'react-phonenr-input';

// Exercise Node's real ESM interop against the package entry, outside Vite's transforms.
test('the built package renders a selected country on the server', () => {
  const html = renderToString(createElement(PhoneInput, { defaultCountry: 'US', onChange: () => {} }));

  assert.match(html, /<img [^>]*title="US"/);
  assert.match(html, /<input [^>]*value="\+1"/);
});
