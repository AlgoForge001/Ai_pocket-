# UI Design System - Retro Cream & Orange Neo-Brutalist

This document defines the color palette, typography, and styling tokens for the AI Pocket Recorder frontend dashboard, matching the visual layout of `image.png`.

## Color Palette

| Token | Hex Value | Application |
| :--- | :--- | :--- |
| **Canvas Background** | `#FAF8F5` | Main application background |
| **Sidebar Background** | `#F5F1E9` | Left navigation area background |
| **Card Canvas** | `#FFFFFF` | Core information blocks (glass cards are now solid whites) |
| **Header Backdrop** | `#FFD54F` | Search input top banner backdrop |
| **Accent Orange** | `#F15A24` | Primary actions, active links, important toggles |
| **Accent Orange Hover**| `#D9481B` | Click states for orange buttons |
| **Ink Black** | `#1A1A1A` | Main text, solid outlines, dividers, and icon borders |
| **Warm Gray** | `#6E6C68` | Secondary labels and timestamp notes |
| **Muted Sand** | `#C7C2B8` | Borders on subtle internal dividers |

## Typography

- **Headings & Digits**: Monospace fonts such as `'JetBrains Mono'`, `'Space Mono'`, or `'Courier New'`. Used for statistic numbers, date tags, viability scores, and title logs to enforce the retro hardware feel.
- **Labels & Paragraphs**: Clean sans-serif fonts such as `'Outfit'` and `'Inter'` to ensure clean reading.

## Borders & Outlines

Neo-brutalist designs rely on sharp contrast and solid structural dividers:
- **Default Outlines**: `1.5px solid var(--ink-black)` (color: `#1A1A1A`).
- **Interactive Focus**: `1.5px solid var(--accent-orange)` (color: `#F15A24`).
- **Border Radius**: Sharp, slight radius of `4px` to `8px` max to keep structural rigidity.
- **Offset Shadow**: Cards and buttons use solid black offset shadows instead of soft Gaussian blurs:
  `box-shadow: 3px 3px 0px #1A1A1A;`
