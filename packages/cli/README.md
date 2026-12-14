# @legendui/cli

Copy [Legend UI](https://github.com/kaishiteru/Legend-UI) components into your app as source, so you and your agent
can read and change them.

```sh
npx @legendui/cli list
npx @legendui/cli add button card page
```

`add` copies each component with its CSS, the components it depends on, the core CSS and the LICENSE file, into
`src/components/legend` by default.

```
legendui add <name...>
    --dir <path>     Where to put them (default: src/components/legend)
    --overwrite      Replace files that already exist
```

Components need `react` and `@phosphor-icons/react`. Import `legend.css` once, then the CSS file of each component
you use.

## Licence

Created by Kai Ho. Released under the [PolyForm Shield licence 1.0.0](LICENSE): use it in your own products, paid ones
included, but not to make a product that competes with Legend UI. Keep the LICENSE file with any copy.

Docs: https://legendui.pages.dev
Source: https://github.com/kaishiteru/Legend-UI
