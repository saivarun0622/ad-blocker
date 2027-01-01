/*global chrome */
let knownDomains = [];
const spawnedChildTabs = new Map(); // Tracks childTabId -> sourceHost

const loadBlockedDomains = async () => {
  try {
    const url = chrome.runtime.getURL("rules.json");
    const res = await fetch(url);
    const rules = await res.json();
    knownDomains = rules[0]?.condition?.requestDomains || [];
  } catch (err) {
    console.log(`Error: ${err}`);
  }
};

loadBlockedDomains();

async function checkAndCloseIfSpam(tabId, targetUrl, sourceHost) {
  if (!targetUrl || targetUrl === "about:blank") return;

  try {
    const parsed = new URL(targetUrl);
    if (!parsed.protocol.startsWith("http")) return;

    const childHost = parsed.hostname.replace(/^www\./, "");

    // Allow same-site navigation (e.g., clicking a movie thread on 1tamilmv.ch)
    if (childHost === sourceHost || childHost.endsWith(`.${sourceHost}`)) {
      spawnedChildTabs.delete(tabId);
      return;
    }

    if (knownDomains.length === 0) {
      await loadBlockedDomains();
    }

    const isKnownAd = knownDomains.some(
      (domain) => childHost === domain || childHost.endsWith(`.${domain}`)
    );

    const hasAdKeywords =
      /(\bpop(up|under)?\b|adserver|doubleclick|redirect|bet|casino|1xbet|parimatch|melbet|clickadu|propeller)/i.test(
        targetUrl
      );

    if (isKnownAd || hasAdKeywords) {
      spawnedChildTabs.delete(tabId);
      chrome.tabs.remove(tabId);
    }
  } catch {
    // Ignore invalid/transitional URLs
  }
}

// 1. Record every tab spawned by a webpage (even if it starts as about:blank!)
chrome.webNavigation.onCreatedNavigationTarget.addListener(async (details) => {
  const ruleset = await chrome.declarativeNetRequest.getEnabledRulesets();
  if (!ruleset.includes("block-ads")) return;
  if (details.sourceTabId === -1) return;

  try {
    const sourceTab = await chrome.tabs.get(details.sourceTabId);
    const sourceHost = new URL(sourceTab.url).hostname.replace(/^www\./, "");

    // Remember this child tab so we can catch delayed about:blank -> ad redirects
    spawnedChildTabs.set(details.tabId, sourceHost);

    if (details.url) {
      await checkAndCloseIfSpam(details.tabId, details.url, sourceHost);
    }
  } catch {
    // Ignore internal pages
  }
});

// 2. Catch tabs that started as about:blank and redirected a split-second later
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (!spawnedChildTabs.has(tabId) || !changeInfo.url) return;

  const ruleset = await chrome.declarativeNetRequest.getEnabledRulesets();
  if (!ruleset.includes("block-ads")) return;

  const sourceHost = spawnedChildTabs.get(tabId);
  await checkAndCloseIfSpam(tabId, changeInfo.url, sourceHost);
});

chrome.tabs.onRemoved.addListener((tabId) => {
  spawnedChildTabs.delete(tabId);
});
