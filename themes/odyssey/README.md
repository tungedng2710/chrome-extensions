# Odyssey for Chrome

Odyssey is an Ancient Greece-inspired Chrome New Tab extension. It pairs the supplied cinematic wallpapers with bronze details, a Greek-key border, and a classical serif clock.

![Odyssey new tab preview](assets/demo.png)

## Install in Chrome

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** in the upper-right corner.
3. Choose **Load unpacked** and select `themes/odyssey`, the folder containing [manifest.json](manifest.json).
4. Open a new tab in a regular Chrome window. Confirm if Chrome asks to keep Odyssey as your New Tab page.

After updating the files in the same folder, click **Reload** on the **Odyssey — New Tab** card and open a new tab. [Chrome’s guide to loading and reloading extensions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)

## Customize

- Open **Customize → Built-in wallpapers** to choose The Wooden Horse, The Goddess, The Guardians, or Agamemnon. You can also upload a photo or a browser-supported video and adjust wallpaper dimming.
- Under **Appearance**, choose a clock style and a 12- or 24-hour format.
- Switch between **Gregorian** and **Âm lịch** in the calendar. Lunar mode uses Vietnam time (UTC+7) and covers Gregorian dates from 1900 through 2100.
- Use **Add shortcut** for a website. In **Edit** mode, drag icons to reorder them or use the left and right arrow keys on a focused shortcut. The tray holds up to ten shortcuts.

Settings and uploaded wallpaper files are stored in the Chrome profile where Odyssey is installed. Odyssey uses Chrome’s `favicon` permission to read cached icons for saved shortcut URLs. [Chrome favicon documentation](https://developer.chrome.com/docs/extensions/how-to/ui/favicons)

## Assets

The four wallpaper presets use the supplied images in [assets/wallpapers](assets/wallpapers). WebP copies and small previews are bundled for offline use. [Cormorant Garamond](assets/cormorant-garamond-OFL.txt) and [Manrope](assets/manrope-OFL.txt) are distributed under their Open Font Licenses. The Google and Google Maps launcher icons are from [Simple Icons](https://github.com/simple-icons/simple-icons).

The lunar calendar uses a bundled adaptation of Nhật Nguyệt’s month starts and leap-month flags. [Original dataset](https://huggingface.co/datasets/nhatnguyet/lich-am-duong-1900-2100/tree/a313b3764e4a757aa8fae53b09ebb3b7dfea8359) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
