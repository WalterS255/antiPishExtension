// background.js
const lastResults = {}; // memoria simple en worker

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === "STORE_RESULT" && sender.tab) {
    lastResults[sender.tab.id] = msg.result;
  }
});
