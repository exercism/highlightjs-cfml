# highlightjs-cfml &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-cfml/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-cfml.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-cfml)

This repository contains a highlight.js plugin for [CFML](https://cfdocs.org/), the language of Adobe ColdFusion and Lucee.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-cfml
```

Then register the language under the name `cfml`:

```javascript
import hljs from "highlight.js";
import hljsDefineCfml from "@exercism/highlightjs-cfml";

hljs.registerLanguage("cfml", hljsDefineCfml);
```

The grammar handles both CFML syntaxes.
If the code starts with a tag (after any `<!--- --->` comments), the grammar reads it as tag syntax, as in a `.cfm` page.
Otherwise it reads it as script syntax, as in a `component { }` file.

The grammar uses no regex lookbehind, so it loads in every browser that highlight.js supports.

## Tests

To run the tests, run:

```shell
bun test
```

Each file in `test/markup` is some CFML code, and the `.expected` file next to it is the HTML that highlight.js should produce from it.
The `solution-*` files come from the [Exercism CFML track](https://github.com/exercism/cfml).

To check the grammar against every example solution in a checkout of the CFML track, run:

```shell
bun bin/render-solutions path/to/cfml path/to/output-dir
```

It lists the words given each highlight.js scope, so a word with the wrong colour stands out, and writes each solution's HTML to the output directory.
To render every CFML file in the track, add the glob `"exercises/**/*.{cfc,cfm}"` after the output directory.

## Publish on NPM

To publish the package, run:

```shell
bun publish
```

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) that shows some highlighted CFML code.

## Credits

The grammar was originally forked from [`src/cfml-highlightjs.ts`](https://github.com/websolete/markdown-cfml-syntax/blob/main/src/cfml-highlightjs.ts) in [websolete/markdown-cfml-syntax](https://github.com/websolete/markdown-cfml-syntax), written by Kevin Miller and released under the MIT License.
Its copyright notice is kept in [LICENSE](LICENSE).
The tag syntax follows the [vscode-cfml](https://github.com/KamasamaK/vscode-cfml) TextMate grammar by KamasamaK.
