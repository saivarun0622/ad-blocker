(() => {
  const wrapperOpen = window.open;
  let lastClickedElement = null;

  // Track what element the user actually clicked
  document.addEventListener(
    "pointerdown",
    (e) => {
      lastClickedElement = e.target;
    },
    true
  );

  window.open = function (url, target, features) {
    // 1. Block unprompted popups without user gesture
    if (!navigator.userActivation || !navigator.userActivation.isActive) {
      return null;
    }

    // 2. Block blank popups (classic click-jack trick used by streaming/torrent sites)
    if (!url || url === "about:blank" || url.trim() === "") {
      return null;
    }

    // 3. Block known ad/betting/popup URL patterns
    if (
      typeof url === "string" &&
      /(\bpop(up|under)?\b|adserver|doubleclick|clickadu|propeller|1xbet|parimatch|melbet|casino)/i.test(
        url
      )
    ) {
      return null;
    }

    // 4. Block popups spawned when clicking background/blank space instead of an actual button/link
    if (
      lastClickedElement &&
      !lastClickedElement.closest("a, button, input, [role='button']")
    ) {
      return null;
    }

    return wrapperOpen.apply(this, arguments);
  };
})();
