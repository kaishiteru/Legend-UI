# @legendui/core

The design tokens of [Legend UI](https://github.com/kaishiteru/Legend-UI) as CSS variables, plus base styles, for
three themes in dark and light.

```sh
npm install @legendui/core
```

```js
import '@legendui/core/legend.css';
```

Set the theme and mode on the `html` element: `data-theme` is `techie`, `enterprise` or `consumer`, and `data-mode` is
`dark`, `light` or `auto`.

```html
<html data-theme="enterprise" data-mode="light">
```

To read token values in code:

```js
import { cssVar, themes, tokens } from '@legendui/core/tokens';

cssVar('color.action'); // "var(--lgd-color-action)"
```

Most apps install this with `@legendui/react`, which holds the components.

## Licence

Created by Kai Ho. Released under the [PolyForm Shield licence 1.0.0](LICENSE): use it in your own products, paid ones
included, but not to make a product that competes with Legend UI. Keep the LICENSE file with any copy.

Docs: https://legendui.pages.dev
Source: https://github.com/kaishiteru/Legend-UI
