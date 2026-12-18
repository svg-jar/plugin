# Changelog

## Release (2026-12-18)

* @svg-jar/plugin 1.3.0 (minor)

#### :rocket: Enhancement
* `@svg-jar/plugin`
  * [#32](https://github.com/svg-jar/plugin/pull/32) Export the default root attributes ([@evoactivity](https://github.com/evoactivity))
  * [#31](https://github.com/svg-jar/plugin/pull/31) Simplify module ID parsing and tsdown declarations ([@evoactivity](https://github.com/evoactivity))
  * [#29](https://github.com/svg-jar/plugin/pull/29) Add a ?target query to set the target of one import ([@grayt0r](https://github.com/grayt0r))

#### :bug: Bug Fix
* `@svg-jar/plugin`
  * [#28](https://github.com/svg-jar/plugin/pull/28) Start the dev sprite viewBox at 0,0 too ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 3
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- Liam ([@evoactivity](https://github.com/evoactivity))
- Ross Grayton ([@grayt0r](https://github.com/grayt0r))

## Release (2026-12-10)

* @svg-jar/plugin 1.2.0 (minor)

#### :rocket: Enhancement
* `@svg-jar/plugin`
  * [#25](https://github.com/svg-jar/plugin/pull/25) Add relativeUrls option for sprite URLs in library builds ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :bug: Bug Fix
* `@svg-jar/plugin`
  * [#27](https://github.com/svg-jar/plugin/pull/27) Sprite mode: start the outer viewBox at 0,0 ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### Committers: 2
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-10-27)

* @svg-jar/plugin 1.1.0 (minor)

#### :rocket: Enhancement
* `@svg-jar/plugin`
  * [#23](https://github.com/svg-jar/plugin/pull/23) Export a named SvgComponent type for each target ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam ([@evoactivity](https://github.com/evoactivity))

## Release (2026-10-26)

* @svg-jar/plugin 1.0.0 (major)

#### :boom: Breaking Change
* `@svg-jar/plugin`
  * [#20](https://github.com/svg-jar/plugin/pull/20) Keep root `<svg>` attributes such as fill and stroke on rendered icons ([@evoactivity](https://github.com/evoactivity))

#### :rocket: Enhancement
* `@svg-jar/plugin`
  * [#22](https://github.com/svg-jar/plugin/pull/22) Export the baseline SVGO config so custom configs can extend it ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam ([@evoactivity](https://github.com/evoactivity))

## Release (2026-10-21)

* @svg-jar/plugin 0.2.2 (patch)

#### :bug: Bug Fix
* `@svg-jar/plugin`
  * [#15](https://github.com/svg-jar/plugin/pull/15) Declare framework packages as optional peer dependencies ([@evoactivity](https://github.com/evoactivity))

#### :house: Internal
* `@svg-jar/plugin`
  * [#18](https://github.com/svg-jar/plugin/pull/18) Type-check each project on its own, and in CI ([@evoactivity](https://github.com/evoactivity))
* Other
  * [#16](https://github.com/svg-jar/plugin/pull/16) Run the E2E tests on Ubuntu 24.04 ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam ([@evoactivity](https://github.com/evoactivity))

## Release (2026-07-28)

* @svg-jar/plugin 0.2.1 (patch)

#### :bug: Bug Fix
* `@svg-jar/plugin`
  * [#12](https://github.com/svg-jar/plugin/pull/12) Fix SOURCEMAP_BROKEN warnings: return an empty sourcemap from the transform hook ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### :house: Internal
* [#13](https://github.com/svg-jar/plugin/pull/13) Update Node.js version matrix in CI workflow ([@NullVoxPopuli](https://github.com/NullVoxPopuli))

#### Committers: 1
- [@NullVoxPopuli](https://github.com/NullVoxPopuli)

## Release (2026-07-23)

* @svg-jar/plugin 0.2.0 (minor)

#### :rocket: Enhancement
* `@svg-jar/plugin`
  * [#9](https://github.com/svg-jar/plugin/pull/9) Add tsdown example project; fix Rolldown sprite assembly and declaration output ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))

#### :house: Internal
* `@svg-jar/plugin`
  * [#10](https://github.com/svg-jar/plugin/pull/10) Update magic-string to 1.1.0 and @eksml/xml to 0.2.0 ([@evoactivity](https://github.com/evoactivity))

#### Committers: 2
- @NullVoxPopuli's reduced-access machine account for AI usage ([@NullVoxPopuli-ai-agent](https://github.com/NullVoxPopuli-ai-agent))
- Liam ([@evoactivity](https://github.com/evoactivity))

## Release (2026-05-23)

* @svg-jar/plugin 0.1.2 (patch)

#### :bug: Bug Fix
* `@svg-jar/plugin`
  * [#5](https://github.com/svg-jar/plugin/pull/5) Use SVGSVGElement for Ember types ([@mogstad](https://github.com/mogstad))

#### Committers: 1
- Bjarne Mogstad ([@mogstad](https://github.com/mogstad))

## Release (2026-04-22)

* @svg-jar/plugin 0.1.1 (patch)

#### :bug: Bug Fix
* `@svg-jar/plugin`
  * [#3](https://github.com/svg-jar/plugin/pull/3) Fix Firefox bug: when a sprite sheet has display:none, linearGradient does not render correctly ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam ([@evoactivity](https://github.com/evoactivity))

## Release (2026-04-22)

* @svg-jar/plugin 0.1.0 (minor)

#### :rocket: Enhancement
* `@svg-jar/plugin`
  * [#2](https://github.com/svg-jar/plugin/pull/2) Add embedded sprite option for animations and font-face support ([@evoactivity](https://github.com/evoactivity))

#### Committers: 1
- Liam ([@evoactivity](https://github.com/evoactivity))

## Version 0.0.1 (2026-04-20)

- Initial release of the SVG Jar plugin
