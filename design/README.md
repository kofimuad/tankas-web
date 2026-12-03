# Tankas design files

| Path | What it is |
|---|---|
| `tankas.pen` | Pencil file. 17 reusable components plus every screen: 24 mobile screens and 4 desktop screens, each in light and dark (56 frames). Colours, radii and fonts are themed variables (`$leaf`, `$r-lg`, `$font-display`…), so switching a frame's `mode` theme swaps light and dark. |
| `tankas-design-system.pdf` | The design system as a 17-page PDF: principles, logo, colour, type, space, components, icons and all screens. |
| `logo/` | The **Leaf Pin** logo: mark, one-colour mark, lockups for light and dark backgrounds, wordmark (outlined, so it needs no font), app icons and favicon. `logo-concepts.html` compares it with the two concepts that weren't chosen. |
| `icons/` | 117 SVG icons on a 24px grid with a 2px round stroke in `currentColor`. They come as single files and as `sprite.svg` (`<use href="#tk-name">`). `icons.json` maps each name to its group and source. `index.html` is a preview sheet. |
| `screens/` | A 2× JPEG of every frame in `tankas.pen`, for quick review. |

## Icons

The 14 icons in the *Tankas* group are custom: points, cedi, streak, the quest types, xp, level, the logo glyph, MoMo and AI scan. The rest come from [Lucide](https://lucide.dev) (ISC licence, see `icons/LICENSE-lucide.txt`). Lucide is the icon library Pencil uses, so the `.pen` file and the code use the same shapes. The names match the keys in `components/ui/icon.tsx` (`home`, `pin`, `trophy`, `wallet`…). Swapping from Hugeicons only needs that one file to change.

## Screen inventory

**Mobile:**
- Landing, Sign up, Log in, Verify email
- Today, Issues feed, Nearby map, Issue detail, Report issue, Group, Complete cleanup, Celebration
- Collections hub, Destinations (depots), Collection submit, Delivery verify
- Rewards catalog, Redemptions, Wallet
- Profile, Leaderboards, My pledges, Warriors, Warrior profile

**Desktop:** Landing, Admin overview, Admin users, Admin moderation.

Photos in the `.pen` file load from Unsplash inside Pencil. In the JPEG previews and the PDF, a placeholder pattern stands in for each photo.
