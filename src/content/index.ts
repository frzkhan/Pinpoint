import { PINPOINT_LOADED_FLAG, PINPOINT_ROOT_ID } from '../shared/constants.ts';
import { normalizeUrl } from '../shared/storage.ts';
import type { Annotation, PageSession } from '../shared/types.ts';
import { Fab } from './fab.ts';
import { Overlay } from './overlay.ts';
import { Picker } from './picker.ts';
import { Popup } from './popup.ts';
import { Sidebar } from './sidebar.ts';
import { SHADOW_STYLES } from './styles.ts';
import { extract } from './context.ts';

// Guard against double injection
declare global {
  interface Window {
    [key: string]: unknown;
  }
}
if ((window as Window)[PINPOINT_LOADED_FLAG]) {
  // Already loaded — skip
} else {
  (window as Window)[PINPOINT_LOADED_FLAG] = true;
  init().catch(err => console.error('[Pinpoint]', err));
}

async function init(): Promise<void> {
  const pageUrl = normalizeUrl(window.location.href);

  // Create shadow root container
  const host = document.createElement('div');
  host.id = PINPOINT_ROOT_ID;
  host.style.all = 'initial'; // reset any page styles
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'closed' });

  // Inject styles into shadow root
  const styleEl = document.createElement('style');
  styleEl.textContent = SHADOW_STYLES;
  shadow.appendChild(styleEl);

  // Create toast element (inside shadow)
  const toast = createToast(shadow);

  // Instantiate modules
  const overlay = new Overlay();
  const popup = new Popup(shadow);
  const sidebar = new Sidebar(shadow);

  // FAB must be created before any async work so it always renders
  let session: PageSession | null = null;

  const fab = new Fab(shadow, {
    onTogglePicker: () => {
      if (picker.isActive()) {
        picker.deactivate();
        fab.setActive(false);
      } else {
        popup.close();
        picker.activate();
        fab.setActive(true);
      }
    },
    onToggleSidebar: () => {
      sidebar.toggle();
      refreshSidebar();
    },
  });

  const picker = new Picker(overlay, {
    onElementSelected: async (el) => {
      fab.setActive(false);
      const context = await extract(el);
      popup.open(context, el, {
        onSave: async (note, ctx) => {
          const annotation: Annotation = {
            id: crypto.randomUUID(),
            createdAt: Date.now(),
            note,
            context: ctx,
            resolved: false,
          };
          await sendMessage({ type: 'SAVE_ANNOTATION', url: pageUrl, annotation });
          session = await sendMessage({ type: 'GET_SESSION', url: pageUrl });
          fab.updateBadge(session?.annotations.length ?? 0);
          refreshSidebar();
          // showToast(toast, '✓ Annotation saved');
        },
        onCancel: () => {
          // Optionally re-activate picker
        },
      });
    },
    onCancel: () => {
      fab.setActive(false);
    },
  });

  // Prevent picker from selecting Pinpoint's own elements
  picker.addIgnoredRoot(host);

  // Load initial session (after FAB is mounted so a failure doesn't prevent render)
  try {
    session = await sendMessage<PageSession | null>({ type: 'GET_SESSION', url: pageUrl });
  } catch {
    // Service worker not yet active — session stays null, will retry on next action
  }
  fab.updateBadge(session?.annotations.length ?? 0);

  // Sidebar callbacks
  function refreshSidebar(): void {
    if (!sidebar.isOpen()) return;
    sidebar.render(session, {
      onRemove: async (id) => {
        await sendMessage({ type: 'REMOVE_ANNOTATION', url: pageUrl, id });
        session = await sendMessage({ type: 'GET_SESSION', url: pageUrl });
        fab.updateBadge(session?.annotations.length ?? 0);
        refreshSidebar();
        showToast(toast, 'Annotation removed');
      },
      onClear: async () => {
        await sendMessage({ type: 'CLEAR_SESSION', url: pageUrl });
        session = null;
        fab.updateBadge(0);
        refreshSidebar();
        showToast(toast, 'All annotations cleared');
      },
      onScrollToElement: (selector) => {
        try {
          const el = document.querySelector(selector);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            overlay.flash(el);
          }
        } catch {
          // Invalid selector — ignore
        }
      },
    });
  }


  // Listen for messages from background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'SESSION_UPDATED' && message.url === pageUrl) {
      sendMessage<PageSession | null>({ type: 'GET_SESSION', url: pageUrl }).then((s) => {
        session = s;
        fab.updateBadge(s?.annotations.length ?? 0);
        refreshSidebar();
      });
    }
    if (message.type === 'TOGGLE_PICKER') {
      if (picker.isActive()) {
        picker.deactivate();
        fab.setActive(false);
      } else {
        popup.close();
        picker.activate();
        fab.setActive(true);
      }
    }
    if (message.type === 'TOGGLE_SIDEBAR') {
      sidebar.toggle();
      refreshSidebar();
    }
  });
}

async function sendMessage<T>(message: object): Promise<T> {
  try {
    return await chrome.runtime.sendMessage(message) as T;
  } catch (err) {
    console.warn('[Pinpoint] sendMessage failed:', err);
    throw err;
  }
}

function createToast(shadow: ShadowRoot): HTMLDivElement {
  const toast = document.createElement('div');
  toast.className = 'pp-toast';
  shadow.appendChild(toast);
  return toast;
}

function showToast(toast: HTMLDivElement, message: string, duration = 2500): void {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}
