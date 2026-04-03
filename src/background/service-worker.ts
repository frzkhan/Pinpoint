import { getSession, addAnnotation, removeAnnotation, clearSession, getAllSessions } from '../shared/storage.ts';
import type { Message } from '../shared/types.ts';

chrome.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then(result => sendResponse(result))
    .catch(err => {
      console.error('[Pinpoint background] Error:', err);
      sendResponse({ error: String(err) });
    });
  return true; // keep channel open for async response
});

async function handleMessage(message: Message, sender: chrome.runtime.MessageSender): Promise<unknown> {
  switch (message.type) {
    case 'GET_SESSION':
      return getSession(message.url!);

    case 'SAVE_ANNOTATION':
      await addAnnotation(message.url!, message.annotation!);
      notifyContentScript(message.url!, sender.tab?.id);
      return { ok: true };

    case 'REMOVE_ANNOTATION':
      await removeAnnotation(message.url!, message.id!);
      notifyContentScript(message.url!, sender.tab?.id);
      return { ok: true };

    case 'CLEAR_SESSION':
      await clearSession(message.url!);
      notifyContentScript(message.url!, sender.tab?.id);
      return { ok: true };

    case 'GET_ALL_SESSIONS':
      return getAllSessions();

    default:
      return { error: 'Unknown message type' };
  }
}

function notifyContentScript(url: string, senderTabId?: number): void {
  if (senderTabId) {
    chrome.tabs.sendMessage(senderTabId, { type: 'SESSION_UPDATED', url }).catch(() => {});
  }
}

// Keyboard shortcut commands
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  if (command === 'toggle-picker') {
    chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PICKER' }).catch(() => {});
  } else if (command === 'toggle-sidebar') {
    chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' }).catch(() => {});
  }
});

// Toggle picker on extension icon click
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PICKER' });
  } catch {
    // Content script not yet injected — inject it first, then toggle
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['src/content/index.ts'],
    });
    // Give the content script a moment to initialize, then send toggle
    setTimeout(() => {
      chrome.tabs.sendMessage(tab.id!, { type: 'TOGGLE_PICKER' }).catch(() => {});
    }, 300);
  }
});
