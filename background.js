// background.js
chrome.action.onClicked.addListener((tab) => {
  if (!tab || typeof tab.id === 'undefined') return;

  // Inject the content script into the active tab, then send the message
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['scripts/content.js']
  }).then(() => {
    chrome.tabs.sendMessage(tab.id, { action: 'start_roulette' });
  }).catch((err) => {
    console.error('Failed to inject content script:', err);
  });
});