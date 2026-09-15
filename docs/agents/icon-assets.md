# Phosphor icons

Source: `@phosphor-icons/react` 2.1.10, matching Agent Hub's icon library.
These SVGs are rendered from the official SSR components with `weight="regular"`,
`size={24}`, and `currentColor`; path geometry is unchanged.

- Header links: GithubLogo, Globe; 18px inside 34px controls.
- Appearance: Desktop, Sun, Moon; selected by Mintlify's theme preference.
- Search: MagnifyingGlass; 18px.
- Product cards: SlidersHorizontal, HardDrives, Code; host card icon sizing.

Mintlify accepts local SVG paths for configurable icons. Built-in search and
theme controls use CSS masks so the official shapes inherit the control's color
in light, dark, hover, and focus states. Their native controls and accessible
names remain intact. Other framework-owned icons retain Mintlify defaults.

Keep the upstream MIT license in `images/icons/LICENSE.txt` with these assets.
