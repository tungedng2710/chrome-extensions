# Rilakkuma for Chrome

Rilakkuma replaces Chrome’s New Tab page with warm colors, rounded type, and two illustrated wallpapers. It includes a local clock, Gregorian and Vietnamese lunar calendars, editable shortcuts, and a Google apps launcher.

![Rilakkuma New Tab with the Pancake Café wallpaper](assets/demo.webp)

## Install

1. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
2. Click **Load unpacked** and select `themes/rilakkuma`, the folder containing [manifest.json](manifest.json).
3. Open a new tab. Confirm if Chrome asks whether to keep Rilakkuma as your New Tab page.

Click **Reload** on the extension card after updating this folder. [Chrome’s guide to loading unpacked extensions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)

## Customize

- Choose **Pancake Café** or **Stargazing** under **Customize → Built-in wallpapers**. Use **Choose image or video** for a wallpaper saved on your device.
- Pick a clock style and a 12- or 24-hour format. The calendar switches between **Gregorian** and **Âm lịch** and uses Vietnam time (UTC+7) in lunar mode.
- Save up to ten website shortcuts. In **Edit** mode, drag them into a new order or move the focused shortcut with the left and right arrow keys.

Settings and uploaded wallpapers are stored in the local Chrome profile. The extension uses the `favicon` permission to look up cached shortcut icons. [Chrome favicon documentation](https://developer.chrome.com/docs/extensions/how-to/ui/favicons)

## Official wallpapers

Download a 1920 × 1080 PC wallpaper from San-X, then open **Customize → Choose image or video** to use it.

- [Stay with Me](https://www.san-x.co.jp/en/special/rilakkuma-campaign-stay_with_me/)
- [Rilakkuma Camping](https://www.san-x.co.jp/rilakkuma/campaign/goyururi_camp/)
- [Dozing with Rilakkuma](https://www.san-x.co.jp/rilakkuma/campaign/anata_to_madoromu/)

## Assets

[Pancake Café](assets/wallpapers/pancake-cafe.webp) and [Stargazing](assets/wallpapers/stargazing.webp) were created with built-in ImageGen for this unofficial theme. [Manrope](assets/manrope-OFL.txt) and [Nunito](assets/nunito-OFL.txt) are bundled under their Open Font Licenses. The Google and Google Maps launcher icons are from [Simple Icons](https://github.com/simple-icons/simple-icons).

The Vietnamese lunar calendar uses a bundled adaptation of Nhật Nguyệt’s month starts and leap-month flags for 1900 through 2100. [Original dataset](https://huggingface.co/datasets/nhatnguyet/lich-am-duong-1900-2100/tree/a313b3764e4a757aa8fae53b09ebb3b7dfea8359) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

<details>
<summary>ImageGen prompts</summary>

**Pancake Café**

> Landscape 16:9 full-bleed wallpaper for a Rilakkuma new-tab page. Hand-painted Japanese picture-book gouache and colored-pencil grain. Compose recognizable brown plush San-X Rilakkuma and ivory plush Korilakkuma (pink ears, a little red chest button) on the right by a round wooden table of honey pancakes and a steaming mug in a sunny bakery window. Keep the entire left half and upper area calm, light peach cream paper and softly painted cafe wall. Frame the far right edge with the sunlit window, curtains and a few soft flowers. Keep fully visible bear faces on the lower right, leave room on left for interface. Palette of biscuit, strawberry pink, caramel and cream, cocoa outlines, soft afternoon sunlight. No typography, logos, watermarks, borders or interface.

**Stargazing**

> Landscape 16:9 full-bleed wallpaper for a Rilakkuma new-tab page. Japanese picture-book gouache and colored pencil on subtly textured paper. Recognizable caramel-brown San-X Rilakkuma and tiny yellow Kiiroitori sitting on a folded peach quilt stargazing on a soft grassy hill at the lower right, cozy lantern, crescent moon and small scattered stars in the far upper right, muted sage grass along the bottom. The left half and upper center should be gentle mostly even pale lavender sky, with only very faint cloud brushwork to leave room for a dark text UI overlay. Soft twilight pastel lavender and peach colorway with honey accents, genuinely cozy. Full characters visible and clustered toward the right. No lettering, logos, watermarks, borders or UI.

</details>
