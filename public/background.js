/*global chrome */
let knownDomains = [];

const loadBlockedDomains = async () => {
   try {
      const url = chrome.runtime.getURL("rules.json");
      const res = await fetch(url);
      const rules = await res.json();
      knownDomains = rules[0]?.condition?.requestDomains || [];
   } catch (err) {
      console.log(`Error: ${err}`);
   }
}

loadBlockedDomains();

chrome.webNavigation.onCreatedNavigationTarget.addListener(async (details) => {
   const ruleset = await chrome.declarativeNetRequest.getEnabledRulesets();
   if (!ruleset.includes("block-ads"))
      return;
   if (details.sourceTabId === -1 || !details.url)
      return;

   if (knownDomains.length === 0){
      await loadBlockedDomains();
   }

   try {
      const childTab = new URL(details.url).hostname.replace(/^www\./, "");
      const sourcetabId = await chrome.tabs.get(details.sourceTabId);
      const sourceTab = new URL(sourcetabId.url).hostname.replace(/^www\./, "");

      const knownAdDomain = knownDomains.some((domain) =>
         childTab === domain || childTab.endsWith(`.${domain}`));

      const susAdDomains = childTab !== sourceTab && (/\bpop(up|under)?\b|adserver|doubleclick|redirect/i).test(details.url);

      if (knownAdDomain || susAdDomains) {
         chrome.tabs.remove(details.tabId);
      }
   } catch (err) {
      // console.log(`Error: ${err}`);
   }
})
