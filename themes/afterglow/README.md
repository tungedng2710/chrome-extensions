# Afterglow for Chrome

Afterglow replaces Chrome's New Tab page with a live local clock, a browsable monthly calendar, a shortcut tray, a Gmail button, and a Google apps launcher.

![Afterglow new tab preview](assets/demo.png)

## Install in Chrome

Run this command to get a local copy.

```sh
git clone https://github.com/tungedng2710/chrome-extensions.git
```

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** in the upper-right corner.
3. Select **Load unpacked**, then choose the `themes/afterglow` folder containing [manifest.json](manifest.json).
4. Open a new tab in a regular Chrome window. If Chrome asks whether to keep Afterglow as your New Tab page, confirm.

[Chrome’s guide to loading unpacked extensions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)

## Update a local installation

1. Update the files in the same `themes/afterglow` folder.
2. Go to `chrome://extensions` and click **Reload** on the **Afterglow — New Tab** card.
3. Open a new tab to see the update.

Reloading from the same folder keeps your saved wallpapers, shortcuts, and preferences in your Chrome profile. [Chrome’s guide to reloading an extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#reload)

## Customize

- Open **Customize** to upload a photo or a browser-supported video such as MP4 or WebM, adjust wallpaper dimming, or choose a 12- or 24-hour clock. Video loops without sound. The wallpaper label opens the same settings, and a playback button appears for videos.
- Under **Customize → Appearance**, choose **Modern**, **Monospace**, **Glass**, or **Analog**. Afterglow saves the clock style across tabs. The separate **Clock format** setting controls the digital time readout in every style.
- Choose a preset under **Built-in wallpapers**. Afterglow saves the selection across tabs, and the bundled photos work offline. **Restore default** selects Alpine Dusk.
- Select **Add shortcut** to add a website. Select **Edit**, then choose a shortcut to change or remove it. The six included links count toward the ten-shortcut limit.
- In **Edit** mode, drag shortcuts into the order you want. You can also focus a shortcut and move it with the left and right arrow keys. Afterglow saves the order as you move items.
- The included links and Flow use high-resolution bundled icons. For other sites, Afterglow checks Chrome's favicon cache, tries the site's `/favicon.ico`, and displays the shortcut's initial if neither provides an icon. Open the site once in Chrome to pick up a favicon published at a custom path.
- Switch between **Gregorian** and **Âm lịch** in the calendar. Lunar mode shows Vietnamese lunar months, including leap months marked **nhuận**, with the corresponding Gregorian day/month below each date. The arrows follow the selected calendar, and **Today** uses Vietnam time (UTC+7) in lunar mode. Afterglow saves the calendar choice across tabs.

Vietnamese lunar dates work offline for Gregorian dates from 1900 through 2100. The bundled table uses the modern UTC+7 convention for that full range and can differ from historical almanacs. It retains the month starts, lunar years, month numbers, and leap flags from the original dataset. [Nhật Nguyệt calendar dataset](https://huggingface.co/datasets/nhatnguyet/lich-am-duong-1900-2100/tree/a313b3764e4a757aa8fae53b09ebb3b7dfea8359) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Wallpapers and preferences are stored in the Chrome profile where Afterglow is installed. The extension uses Chrome's `favicon` permission to read cached icons for saved shortcut URLs. Chrome uses its own New Tab page in Incognito. [Chrome favicon documentation](https://developer.chrome.com/docs/extensions/how-to/ui/favicons) · [Chrome override documentation](https://developer.chrome.com/docs/extensions/develop/ui/override-chrome-pages)

## Assets

The default [Alpine Dusk wallpaper](assets/alpine-dusk.webp) was created with built-in ImageGen and compressed to WebP for the extension. Manrope is included under its [Open Font License](assets/manrope-OFL.txt). The Google and Google Maps launcher icons are from [Simple Icons](https://github.com/simple-icons/simple-icons).

The four 4K wallpapers were cropped to 3840 × 2160 from larger photographs and encoded as WebP. [Unsplash License](https://unsplash.com/license)

- Forest Mist by Clyde He. [Original photo](https://unsplash.com/photos/nature-photography-of-pine-trees-covered-by-fogs-TEND07a9xDg)
- Black Sand by Bernd Dittrich. [Original photo](https://unsplash.com/photos/an-aerial-view-of-a-beach-and-ocean-U6h1HtAox4I)
- Desert Ridges by NIR HIMI. [Original photo](https://unsplash.com/photos/dark-sand-dunes-under-a-hazy-sky-Nl8huOhdcQA)
- Harbour Lights by Matthieu Bühler. [Original photo](https://unsplash.com/photos/river-surrounded-with-high-rise-building-during-nighttime-WnfKYqxWH8Q)

Bundled shortcut icons come from the icons published by [Chrome Web Store](https://ssl.gstatic.com/chrome/webstore/images/icon_192px.png), [GitHub](https://github.githubassets.com/favicons/favicon.svg), [ChatGPT](https://chatgpt.com/cdn/assets/startup-v2/optimized/assets/favicon-180x180.9e0103ce69.png), [Claude](https://assets-proxy.anthropic.com/claude-ai/v2/assets/v1/cd02a42d9-Vq_H3mgS.svg), [Hugging Face](https://huggingface.co/favicon.ico), [TONVERSE](https://tungedng2710.github.io/assets/brand_assets/icons/favicon-512.png), and [Google Flow](https://www.gstatic.com/aitestkitchen/website/flow/favicon/flow_icon_192.png).

### Wallpaper generation prompt

> Use case: photorealistic-natural. Asset: full-bleed desktop browser wallpaper, widescreen 16:9. A realistic alpine lake at late blue hour, photographed shore level from the very center looking out over a calm dark lake, with layered rugged mountains behind. A beautifully detailed taller triangular peak and sweeping slope sit well to the right side, dark ridges enter from the left, with a low distant saddle and soft dusty peach-lavender afterglow just above the water at the center. Deep blue ink and dark slate sky in the upper half, with a few fine quiet stars and subtle high cloud textures, fading to a thin warm horizon. The water has subtle muted mauve and blue reflections and natural small ripples, with a few very dark shore rocks low in the corners. Horizon around 59 percent down, medium-dark uncluttered sky and shadows behind white interface widgets. Rich photographic detail, quietly dramatic landscape photography, atmospheric haze, editorial color grading with naturally muted warmth. No people, buildings, text, branding, borders, beams or fantasy elements. The image is a wallpaper only, with no user interface or overlays.
