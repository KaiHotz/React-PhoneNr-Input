# Changelog

## [4.0.6](https://github.com/KaiHotz/React-PhoneNr-Input/pull/47) — Unreleased

### Fixed

- Pasting a full international number over a prefilled calling code now replaces the prefix. Formatted pastes keep all digits that fit after removing separators. The input rejects pastes that still exceed `maxLength`.
- Both country pickers now exclude calling codes too long for the input. Users can still shorten saved numbers that exceed a newly lowered limit.
- Switching between national and international formats preserves edits and the selected country. National mode hides a standalone calling code.
- Restoring a partial local number keeps its country context. For example, a saved US `(415)` becomes `+1 415` in international mode.
- Replacing a foreign number with a local number uses the configured default country. Local area codes can identify territories that share a calling code.
- Deleting only the leading `+` keeps the international prefix. Ignored whitespace no longer prevents changes to `defaultCountry`.

### Performance

- Desktop keyboard navigation reuses unchanged country rows and flags. Scrolling renders flags only for newly mounted rows.
- The phone input now uses a reducer and skips updates when an edit leaves the number and country unchanged.

## [4.0.5](https://github.com/KaiHotz/React-PhoneNr-Input/compare/v4.0.4...v4.0.5) — 2026-12-13

- Expanded the picker to 245 countries and territories. Added keyboard navigation, virtualized desktop rows, and reusable mobile options.
- Improved caret placement, pasted number handling, and country detection. Reordering country filters preserves user edits.
- Added server rendering support, interactive Storybook controls, and a live preview of the returned value.
- Migrated the toolchain to Vite+, enabled React Compiler, and updated CI workflows.

## [4.0.4](https://github.com/KaiHotz/React-PhoneNr-Input/compare/v4.0.3...v4.0.4) — 2026-11-16

- Corrected the Dominican Republic country code for the `+1 829` prefix from `SO` to `DO` ([#45](https://github.com/KaiHotz/React-PhoneNr-Input/issues/45)).

## [4.0.3](https://github.com/KaiHotz/React-PhoneNr-Input/compare/v4.0.2...v4.0.3) — 2026-01-18

- Updated dependencies, TypeScript configuration, and the CI and npm publishing workflows.

## [4.0.2](https://github.com/KaiHotz/React-PhoneNr-Input/compare/v4.0.1...v4.0.2) — 2025-12-14

- Corrected the repository URL in the npm package metadata and updated React and React DOM to 19.2.3.

## [4.0.1](https://github.com/KaiHotz/React-PhoneNr-Input/compare/v4.0.0...v4.0.1) — 2025-12-06

- Enabled TypeScript's `verbatimModuleSyntax` and updated React, Storybook, and `libphonenumber-js`.

## [4.0.0](https://github.com/KaiHotz/React-PhoneNr-Input/tree/v4.0.0) — 2025-12-01

- Upgraded to React 19 and set the minimum Node.js version to 22.
- Switched the library build to Vite and added an npm publishing workflow.
