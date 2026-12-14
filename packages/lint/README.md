# eslint-plugin-legend

ESLint and Stylelint rules that keep an app inside the rules of
[Legend UI](https://github.com/kaishiteru/Legend-UI): tokens instead of raw values, the right badge tones, labels for
AI content and a safe path for destructive actions. Every message says what to do instead.

```sh
npm install --save-dev eslint-plugin-legend @legendui/core
```

```js
// eslint.config.js
import legend from 'eslint-plugin-legend';

export default [legend.configs.recommended];
```

```js
// stylelint.config.js
import { recommended } from 'eslint-plugin-legend/stylelint';
export default { plugins: ['eslint-plugin-legend/stylelint'], rules: recommended };
```

## Licence

Created by Kai Ho. Released under the [PolyForm Shield licence 1.0.0](LICENSE): use it in your own products, paid ones
included, but not to make a product that competes with Legend UI. Keep the LICENSE file with any copy.

Docs: https://legendui.pages.dev
Source: https://github.com/kaishiteru/Legend-UI
