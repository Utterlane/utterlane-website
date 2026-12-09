# Original Utterlane artwork

These images are faithful copies of existing source-derived exports from the
Utterlane app repository (`cad85a1`), not recreations of the logo.

| Website asset | App repository source |
| --- | --- |
| `wordmark.png` | `app/src/main/res/drawable-nodpi/utterlane_wordmark.png` |
| `wordmark-dark.png` | `app/src/main/res/drawable-nodpi/utterlane_wordmark_dark.png` |
| `icon.png` | `assets/utterlane-icon.png` |
| `social-preview.png` | Composed here by `tools/social-preview.py` from the wordmark and icon |

Original artwork supplied by Stephen Karl Larroque. See the
[brand provenance](https://github.com/Utterlane/Utterlane/blob/main/docs/design/utterlane-branding.md)
and [Blue harmony kit](https://github.com/Utterlane/Utterlane/tree/main/docs/design).
Keep proportions and the original cyan/blue icon colors intact. Surrounding
phone/UI illustrations are website demonstrations, not app screenshots.

The Open Graph card sets product-level copy: Windows is the published preview,
while macOS and Linux remain experimental. Regenerate it after a platform-status
change with `python tools/social-preview.py` (Pillow required), then re-run the
site checks.
