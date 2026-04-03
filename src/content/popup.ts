import type { ElementContext } from '../shared/types.ts';

type PopupCallbacks = {
  onSave: (note: string, context: ElementContext) => Promise<void>;
  onCancel: () => void;
};

export class Popup {
  private el: HTMLDivElement | null = null;
  private shadow: ShadowRoot;
  private currentContext: ElementContext | null = null;

  constructor(shadow: ShadowRoot) {
    this.shadow = shadow;
  }

  open(context: ElementContext, anchorEl: Element, callbacks: PopupCallbacks): void {
    this.close();
    this.currentContext = context;

    this.el = document.createElement('div');
    this.el.className = 'pp-popup';
    this.el.innerHTML = this.renderHTML(context);

    this.shadow.appendChild(this.el);
    this.position(anchorEl);
    this.bindEvents(callbacks);

    // Focus textarea
    setTimeout(() => {
      (this.el?.querySelector('.pp-textarea') as HTMLTextAreaElement)?.focus();
    }, 50);
  }

  close(): void {
    this.el?.remove();
    this.el = null;
    this.currentContext = null;
  }

  isOpen(): boolean {
    return this.el !== null;
  }

  private renderHTML(_context: ElementContext): string {
    return `
      <div class="pp-popup-header">
        <span class="pp-popup-title">Add annotation</span>
        <button class="pp-close-btn" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="4" y1="4" x2="12" y2="12"/>
            <line x1="12" y1="4" x2="4" y2="12"/>
          </svg>
        </button>
      </div>
      <div class="pp-divider"></div>

      <textarea class="pp-textarea" placeholder="Describe the fix…" rows="3"></textarea>

      <div class="pp-popup-actions">
        <button class="pp-btn pp-btn-secondary pp-cancel-btn">Cancel</button>
        <button class="pp-btn pp-btn-primary pp-save-btn">Save</button>
      </div>
    `;
  }

  private bindEvents(callbacks: PopupCallbacks): void {
    if (!this.el) return;

    // Close / cancel
    const closeBtn = this.el.querySelector('.pp-close-btn');
    const cancelBtn = this.el.querySelector('.pp-cancel-btn');
    closeBtn?.addEventListener('click', () => { this.close(); callbacks.onCancel(); });
    cancelBtn?.addEventListener('click', () => { this.close(); callbacks.onCancel(); });

    // Save
    const saveBtn = this.el.querySelector('.pp-save-btn');
    const textarea = this.el.querySelector('.pp-textarea') as HTMLTextAreaElement;

    const doSave = async () => {
      const note = textarea.value.trim();
      if (!note) {
        textarea.style.borderColor = 'var(--pp-blocker-text)';
        textarea.focus();
        return;
      }
      if (this.currentContext) {
        saveBtn?.setAttribute('disabled', '');
        saveBtn!.textContent = 'Saving…';
        try {
          await callbacks.onSave(note, this.currentContext);
        } catch (err) {
          console.error('[Pinpoint] Save failed:', err);
          saveBtn?.removeAttribute('disabled');
          saveBtn!.textContent = 'Save';
          return;
        }
      }
      this.close();
    };

    saveBtn?.addEventListener('click', doSave);

    textarea.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        doSave();
      }
      if (e.key === 'Escape') {
        this.close();
        callbacks.onCancel();
      }
    });
  }

  private position(anchorEl: Element): void {
    if (!this.el) return;
    const rect = anchorEl.getBoundingClientRect();
    const popupW = 320;
    const popupH = 300; // approximate

    let top = rect.bottom + 8;
    let left = rect.left;

    // Flip if off bottom
    if (top + popupH > window.innerHeight - 16) {
      top = rect.top - popupH - 8;
    }
    // Clamp to viewport
    top = Math.max(8, Math.min(top, window.innerHeight - popupH - 8));
    left = Math.max(8, Math.min(left, window.innerWidth - popupW - 8));

    this.el.style.top = `${top}px`;
    this.el.style.left = `${left}px`;
  }
}
