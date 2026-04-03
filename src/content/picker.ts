import type { Overlay } from './overlay.ts';

type PickerCallbacks = {
  onElementSelected: (el: Element) => void;
  onCancel: () => void;
};

export class Picker {
  private active = false;
  private overlay: Overlay;
  private callbacks: PickerCallbacks;
  private hovered: Element | null = null;
  private mouseoverHandler: (e: MouseEvent) => void;
  private clickHandler: (e: MouseEvent) => void;
  private keydownHandler: (e: KeyboardEvent) => void;
  private ignoredRoots: Element[] = [];

  constructor(overlay: Overlay, callbacks: PickerCallbacks) {
    this.overlay = overlay;
    this.callbacks = callbacks;

    this.mouseoverHandler = (e: MouseEvent) => {
      // Use elementFromPoint to get the topmost visual element at the cursor,
      // so we correctly target dropdown items even if pointer-events are unusual.
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || this.isIgnored(target)) return;
      this.hovered = target;
      this.overlay.highlight(target);
    };

    this.clickHandler = (e: MouseEvent) => {
      const target = e.target as Element;
      if (this.isIgnored(target)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      this.deactivate();
      this.callbacks.onElementSelected(target);
    };

    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.deactivate();
        this.callbacks.onCancel();
        return;
      }
      // Enter or Space selects the currently hovered element —
      // use this when a click would close a dropdown or other ephemeral UI.
      if ((e.key === 'Enter' || e.key === ' ') && this.hovered) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const target = this.hovered;
        this.deactivate();
        this.callbacks.onElementSelected(target);
      }
    };
  }

  addIgnoredRoot(el: Element): void {
    this.ignoredRoots.push(el);
  }

  private isIgnored(el: Element): boolean {
    return this.ignoredRoots.some(root => root.contains(el) || root === el);
  }

  activate(): void {
    if (this.active) return;
    this.active = true;
    document.body.style.cursor = 'crosshair';
    document.addEventListener('mouseover', this.mouseoverHandler, { capture: true });
    document.addEventListener('click', this.clickHandler, { capture: true });
    window.addEventListener('keydown', this.keydownHandler, { capture: true });
  }

  deactivate(): void {
    if (!this.active) return;
    this.active = false;
    this.hovered = null;
    document.body.style.cursor = '';
    document.removeEventListener('mouseover', this.mouseoverHandler, { capture: true });
    document.removeEventListener('click', this.clickHandler, { capture: true });
    window.removeEventListener('keydown', this.keydownHandler, { capture: true });
    this.overlay.clear();
  }

  isActive(): boolean {
    return this.active;
  }
}
