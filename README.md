# Windowed Player for YouTube

Make a YouTube video fill the **current browser tab** without entering system fullscreen. Your tabs and address bar stay visible, so you can keep the video in one window while doing something else.

On a regular YouTube watch page, use the button next to the standard fullscreen control or press **Alt+W** (**Option+W** on Mac). **Esc** exits. Normal YouTube fullscreen remains available. The extension does not target Shorts, embeds, or YouTube TV.

## Brave and Google Chrome (desktop)

1. Download the Chromium ZIP from [Releases](../../releases) or use the `chromium/` folder from this repository.
2. If using the ZIP, extract it to a folder you intend to keep.
3. Open `brave://extensions` or `chrome://extensions`, enable **Developer mode**, and choose **Load unpacked**.
4. Select the folder containing `manifest.json` and refresh an open YouTube watch page.

An unpacked install normally survives restarts. Keep the folder in place; updates are manual. This version is not distributed through the Chrome Web Store.

## Firefox (desktop)

The `firefox/` folder contains the source for Firefox 140+. A standard permanent Firefox install requires a Mozilla-signed XPI. Download the **Mozilla-signed Firefox XPI** from [Releases](../../releases). In Firefox, go to `about:addons` → gear icon → **Install Add-on From File…** and select the XPI. Confirm **Add**, then refresh any already-open YouTube watch page. The signed install survives browser restarts. To test the source temporarily, use `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on**, and select `firefox/manifest.json`.

## Privacy

The extension runs only on `www.youtube.com`. It does not add analytics, persistent storage, or outgoing network requests. This project is not affiliated with YouTube, Mozilla, Google, or Brave.
