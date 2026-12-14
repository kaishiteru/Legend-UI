# @legendui/react

The React components of [Legend UI](https://github.com/kaishiteru/Legend-UI): a calm UI kit for infrastructure,
developer tools, data and AI products, in three themes, dark and light.

```sh
npm install @legendui/react @legendui/core @phosphor-icons/react
```

```tsx
import '@legendui/core/legend.css';
import '@legendui/react/styles.css';
import { Button, Card, Page, PageHead, Section } from '@legendui/react';
```

Set the theme and mode on the `html` element, and load that theme's fonts:

```html
<html data-theme="techie" data-mode="dark">
```

Every component's props are documented in its types. Agents should start from `AGENTS.md` in the repository.

## Licence

Created by Kai Ho. Released under the [PolyForm Shield licence 1.0.0](LICENSE): use it in your own products, paid ones
included, but not to make a product that competes with Legend UI. Keep the LICENSE file with any copy.

Docs: https://legendui.pages.dev
Source: https://github.com/kaishiteru/Legend-UI
