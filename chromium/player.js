(() => {
  "use strict";
  const ROOT = "data-xel-windowed-page";
  const ACTIVE = "data-xel-windowed-player";
  const BUTTON = "data-xel-windowed-button";
  const icon = "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5";
  const collapse = "M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5";
  const svgNS = "http://www.w3.org/2000/svg";
  let player, controls, button, path, active, oldFocus;
  let currentURL = location.href;
  let raf = 0;

  function locate() {
    if (location.pathname !== "/watch") return [];
    const candidate = document.querySelector("#movie_player");
    const right = candidate?.querySelector(".ytp-right-controls");
    return right && candidate.querySelector("video") ? [candidate, right] : [];
  }

  function paint() {
    if (!button) return;
    const on = Boolean(active);
    const label = on ? "Exit windowed fullscreen" : "Windowed fullscreen";
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(on));
    button.title = label + " (Alt/Option + W)";
    path.setAttribute("d", on ? collapse : icon);
  }

  function exit(restoreFocus = false) {
    const node = active;
    if (!node) return;
    active = null;
    node.removeEventListener("toggle", onToggle);
    if (node.matches(":popover-open")) node.hidePopover();
    node.removeAttribute("popover");
    node.removeAttribute(ACTIVE);
    document.documentElement.removeAttribute(ROOT);
    paint();
    // Never steal focus from a text field or from native fullscreen.
    if (restoreFocus && !document.fullscreenElement &&
        (node.contains(document.activeElement) || document.activeElement === document.body)) {
      (oldFocus?.isConnected && node.contains(oldFocus) ? oldFocus : button)?.focus({preventScroll:true});
    }
    oldFocus = null;
  }

  function onToggle(e) {
    if (e.target === active && !active.matches(":popover-open")) exit();
  }

  function toggle() {
    if (active) {
      exit(true);
      return true;
    }
    if (!player?.isConnected || document.fullscreenElement ||
        player.hasAttribute("popover") || typeof player.showPopover !== "function") return false;
    oldFocus = document.activeElement;
    player.setAttribute("popover", "manual");
    player.setAttribute(ACTIVE, "");
    document.documentElement.setAttribute(ROOT, "");
    active = player;
    try {
      player.showPopover();
    } catch {
      exit();
      return false;
    }
    player.addEventListener("toggle", onToggle);
    paint();
    return true;
  }

  function detach() {
    exit();
    button?.remove();
    player = controls = button = path = null;
  }

  function reconcile() {
    if (currentURL !== location.href) {
      exit();
      currentURL = location.href;
    }
    const [next, right] = locate();
    if (next === player && right === controls && button?.isConnected) return;
    if (player && next !== player) detach();
    if (!next) return;
    button?.remove();
    player = next;
    controls = right;
    button = document.createElement("button");
    button.type = "button";
    button.className = "ytp-button";
    button.setAttribute(BUTTON, "");
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    path = document.createElementNS(svgNS, "path");
    svg.append(path);
    button.append(svg);
    button.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    });
    const native = right.querySelector(".ytp-fullscreen-button");
    if (native?.parentNode === right) right.insertBefore(button, native);
    else right.append(button);
    paint();
  }

  function schedule() {
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      reconcile();
    });
  }

  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.isComposing || e.repeat) return;
    if (e.key === "Escape" && active && !document.fullscreenElement) {
      e.preventDefault();
      e.stopPropagation();
      exit(true);
      return;
    }
    if (e.composedPath().some(node =>
      node instanceof Element &&
      (node.matches("input, textarea, select, [role=textbox]") || node.isContentEditable))) return;
    // A popover cannot itself enter native fullscreen. Close the popover
    // before YouTube handles its normal shortcut, without consuming the key.
    if (active && e.code === "KeyF" && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      exit();
      return;
    }
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.code !== "KeyW") return;
    reconcile();
    if (toggle()) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  document.addEventListener("click", e => {
    if (active && e.composedPath().some(node =>
      node instanceof Element && node.matches(".ytp-fullscreen-button") && active.contains(node))) exit();
  }, true);
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) exit();
  });
  document.addEventListener("yt-navigate-start", () => exit());
  document.addEventListener("yt-navigate-finish", schedule);
  window.addEventListener("popstate", schedule);
  new MutationObserver(records => {
    if (!button?.isConnected || !player?.isConnected || currentURL !== location.href ||
        records.some(r => r.target === controls)) schedule();
  }).observe(document.documentElement, {childList:true, subtree:true});
  reconcile();
})();
