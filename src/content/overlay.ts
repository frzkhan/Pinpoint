import { Z_INDEX_OVERLAY } from '../shared/constants.ts';

export class Overlay {
  private el: HTMLDivElement;
  private current: Element | null = null;
  private scrollListener: () => void;
  private resizeObserver: ResizeObserver;

  constructor() {
    this.el = document.createElement('div');
    this.el.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: ${Z_INDEX_OVERLAY};
      border: 2px dashed #5a6eff;
      background: rgba(90, 110, 255, 0.08);
      border-radius: 3px;
      display: none;
      transition: none;
    `;
    document.body.appendChild(this.el);

    this.scrollListener = () => this.reposition();
    this.resizeObserver = new ResizeObserver(() => this.reposition());

    window.addEventListener('scroll', this.scrollListener, { passive: true });
    window.addEventListener('resize', this.scrollListener, { passive: true });
  }

  highlight(el: Element): void {
    this.current = el;
    this.resizeObserver.disconnect();
    this.resizeObserver.observe(el);
    this.reposition();
    this.el.style.display = 'block';
  }

  clear(): void {
    this.el.style.display = 'none';
    this.resizeObserver.disconnect();
    this.current = null;
  }

  flash(el: Element): void {
    this.highlight(el);
    this.el.style.border = '2px solid #5a6eff';
    this.el.style.background = 'rgba(90,110,255,0.15)';
    let count = 0;
    const interval = setInterval(() => {
      count++;
      this.el.style.opacity = count % 2 === 0 ? '1' : '0.3';
      if (count >= 6) {
        clearInterval(interval);
        this.el.style.opacity = '1';
        setTimeout(() => this.clear(), 400);
      }
    }, 200);
  }

  private reposition(): void {
    if (!this.current) return;
    const rect = this.current.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    this.el.style.top = `${rect.top}px`;
    this.el.style.left = `${rect.left}px`;
    this.el.style.width = `${rect.width}px`;
    this.el.style.height = `${rect.height}px`;
  }

  destroy(): void {
    this.el.remove();
    this.resizeObserver.disconnect();
    window.removeEventListener('scroll', this.scrollListener);
    window.removeEventListener('resize', this.scrollListener);
  }
}
