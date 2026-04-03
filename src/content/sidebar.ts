import type { Annotation, PageSession } from '../shared/types.ts';
import { build as buildPrompt, buildOne } from './exporter.ts';

type SidebarCallbacks = {
  onRemove: (id: string) => void;
  onClear: () => void;
  onScrollToElement: (selector: string) => void;
};

export class Sidebar {
  private el: HTMLDivElement;
  private shadow: ShadowRoot;
  private open = false;

  constructor(shadow: ShadowRoot) {
    this.shadow = shadow;
    this.el = document.createElement('div');
    this.el.className = 'pp-sidebar';
    this.shadow.appendChild(this.el);
  }

  render(session: PageSession | null, callbacks: SidebarCallbacks): void {
    const url = session?.url ?? normalizeCurrentUrl();
    const annotations = session?.annotations ?? [];
    const shortUrl = url.replace(/^https?:\/\//, '').slice(0, 40);
    const count = annotations.length;

    this.el.innerHTML = `
      <div class="pp-sidebar-header">
        <div class="pp-sidebar-title-row">
          <span class="pp-sidebar-title">Pinpoint</span>
          <button class="pp-close-btn pp-sidebar-close" aria-label="Close sidebar">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="4" y1="4" x2="12" y2="12"/>
              <line x1="12" y1="4" x2="4" y2="12"/>
            </svg>
          </button>
        </div>
        <div class="pp-sidebar-url" title="${url}">${shortUrl}</div>
        <div class="pp-sidebar-count">${count} annotation${count !== 1 ? 's' : ''}</div>
      </div>

      <div class="pp-sidebar-list">
        ${count === 0 ? this.renderEmpty() : annotations.map((ann, i) => this.renderItem(ann, i)).join('')}
      </div>

      <div class="pp-sidebar-footer">
        <button class="pp-btn pp-btn-secondary pp-clear-btn" ${count === 0 ? 'disabled' : ''}>Clear all</button>
        <button class="pp-btn pp-btn-primary pp-export-btn" ${count === 0 ? 'disabled' : ''}>Copy prompt ↗</button>
      </div>
    `;

    // Close button
    this.el.querySelector('.pp-sidebar-close')?.addEventListener('click', () => this.toggle());

    // Annotation item clicks
    this.el.querySelectorAll('.pp-annotation-item').forEach(item => {
      const selector = item.getAttribute('data-selector') ?? '';
      item.addEventListener('click', (e) => {
        const removeBtn = (e.target as Element).closest('.pp-annotation-remove');
        if (removeBtn) {
          e.stopPropagation();
          const id = removeBtn.getAttribute('data-id') ?? '';
          callbacks.onRemove(id);
          return;
        }
        const copyBtn = (e.target as Element).closest('.pp-annotation-copy');
        if (copyBtn) {
          e.stopPropagation();
          e.preventDefault();
          const id = copyBtn.getAttribute('data-id') ?? '';
          const idx = Number(copyBtn.getAttribute('data-index') ?? '0');
          const ann = annotations.find(a => a.id === id);
          if (!ann) return;
          const text = buildOne(url, ann, idx);
          void copyAnnotationText(text, copyBtn as HTMLButtonElement);
          return;
        }
        callbacks.onScrollToElement(selector);
      });
    });

    // Clear all
    this.el.querySelector('.pp-clear-btn')?.addEventListener('click', () => {
      if (confirm('Remove all annotations for this page?')) {
        callbacks.onClear();
      }
    });

    // Export
    this.el.querySelector('.pp-export-btn')?.addEventListener('click', async () => {
      if (!session) return;
      const prompt = buildPrompt(session);
      try {
        await navigator.clipboard.writeText(prompt);
        this.showExportSuccess();
      } catch {
        // Fallback: create a textarea and copy
        const ta = document.createElement('textarea');
        ta.value = prompt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        this.showExportSuccess();
      }
    });
  }

  private renderEmpty(): string {
    return `
      <div class="pp-empty-state">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="3"/>
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
        </svg>
        <p>No annotations yet.<br>Click the Pinpoint button to start selecting elements.</p>
      </div>
    `;
  }

  private renderItem(ann: Annotation, index: number): string {
    const shortSelector = ann.context.selector.length > 28
      ? ann.context.selector.slice(0, 28) + '…'
      : ann.context.selector;
    const shortNote = ann.note.length > 80 ? ann.note.slice(0, 80) + '…' : ann.note;

    const copyIcon = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
      </svg>`;

    return `
      <div class="pp-annotation-item" data-selector="${escapeHtml(ann.context.selector)}" data-id="${ann.id}">
        <div class="pp-annotation-item-header">
          <span class="pp-annotation-selector" title="${escapeHtml(ann.context.selector)}">[${index + 1}] ${escapeHtml(shortSelector)}</span>
        </div>
        <div class="pp-annotation-note">${escapeHtml(shortNote)}</div>
        <div class="pp-annotation-actions">
          <button type="button" class="pp-annotation-copy" data-id="${ann.id}" data-index="${index}" aria-label="Copy annotation prompt">${copyIcon}</button>
          <button type="button" class="pp-annotation-remove" data-id="${ann.id}" aria-label="Remove annotation">✕</button>
        </div>
      </div>
    `;
  }

  private showExportSuccess(): void {
    const btn = this.el.querySelector('.pp-export-btn') as HTMLButtonElement | null;
    if (!btn) return;
    const original = btn.textContent;
    btn.textContent = '✓ Copied!';
    btn.style.background = '#1a7a3a';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
    }, 2000);
  }

  toggle(): void {
    this.open = !this.open;
    this.el.classList.toggle('open', this.open);
  }

  show(): void {
    this.open = true;
    this.el.classList.add('open');
  }

  hide(): void {
    this.open = false;
    this.el.classList.remove('open');
  }

  isOpen(): boolean {
    return this.open;
  }
}

function normalizeCurrentUrl(): string {
  return window.location.origin + window.location.pathname;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function copyAnnotationText(text: string, btn: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  const original = btn.innerHTML;
  btn.innerHTML = '✓';
  btn.classList.add('pp-annotation-copy-done');
  setTimeout(() => {
    btn.innerHTML = original;
    btn.classList.remove('pp-annotation-copy-done');
  }, 1600);
}
