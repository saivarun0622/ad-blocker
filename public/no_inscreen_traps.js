/*global chrome*/
(async () => {
  if (typeof chrome !== "undefined" && chrome.declarativeNetRequest) {
    const enabled = await chrome.declarativeNetRequest.getEnabledRulesets();
    if (!enabled.includes("block-ads")) return;
  }

  function removeTrapAndUnlockScroll(el) {
    // If the iframe is wrapped inside a fixed full-screen overlay div, remove the outer wrapper too
    let target = el;
    let parent = el.parentElement;
    while (parent && parent !== document.body && parent !== document.documentElement) {
      const pStyle = window.getComputedStyle(parent);
      const pRect = parent.getBoundingClientRect();
      if (
        (pStyle.position === "fixed" || pStyle.position === "absolute") &&
        pRect.width >= window.innerWidth * 0.7 &&
        pRect.height >= window.innerHeight * 0.7
      ) {
        target = parent;
      }
      parent = parent.parentElement;
    }

    target.remove();
    document.documentElement.style.setProperty("overflow", "auto", "important");
    document.body?.style.setProperty("overflow", "auto", "important");
  }

  function isTrapElement(el) {
    if (!(el instanceof HTMLElement)) return false;
    if (el === document.documentElement || el === document.body) return false;

    // 1. Direct catch for the exact <iframe sandbox="...allow-popups..." srcdoc="..."> trap!
    if (el.tagName === "IFRAME") {
      const hasSrcdoc = el.hasAttribute("srcdoc");
      const sandbox = el.getAttribute("sandbox") || "";
      const rect = el.getBoundingClientRect();
      const isLarge =
        rect.width >= window.innerWidth * 0.5 &&
        rect.height >= window.innerHeight * 0.5;

      if (hasSrcdoc && (sandbox.includes("allow-popups") || isLarge)) {
        return true;
      }
    }

    // 2. Catch any full-screen high z-index floating overlay wrapping a srcdoc/blank iframe
    const style = window.getComputedStyle(el);
    const isFloating = style.position === "fixed" || style.position === "absolute";
    const zIndex = parseInt(style.zIndex, 10) || 0;
    const rect = el.getBoundingClientRect();
    const coversScreen =
      rect.width >= window.innerWidth * 0.7 &&
      rect.height >= window.innerHeight * 0.7;

    if (isFloating && zIndex >= 100 && coversScreen) {
      if (el.querySelector("iframe[srcdoc], iframe:not([src]), iframe[src=''], iframe[src='about:blank']")) {
        return true;
      }
    }

    return false;
  }

  function sweepAll(root = document.documentElement) {
    if (!root) return;
    const nodes = root.querySelectorAll("iframe, div, section, aside");
    for (const node of nodes) {
      if (document.contains(node) && isTrapElement(node)) {
        removeTrapAndUnlockScroll(node);
      }
    }
  }

  // Sweep repeatedly on load and whenever new nodes or style/srcdoc attributes change
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "childList") {
        for (const node of m.addedNodes) {
          if (node instanceof HTMLElement) {
            if (isTrapElement(node)) {
              removeTrapAndUnlockScroll(node);
            } else {
              sweepAll(node);
            }
          }
        }
      } else if (m.type === "attributes" && m.target instanceof HTMLElement) {
        if (isTrapElement(m.target)) {
          removeTrapAndUnlockScroll(m.target);
        }
      }
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["srcdoc", "sandbox", "style", "class"],
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => sweepAll());
  } else {
    sweepAll();
  }
})();
