type FabCallbacks = {
  onTogglePicker: () => void;
  onToggleSidebar: () => void;
};

const isMac = /mac/i.test(navigator.platform);

export class Fab {
  private el: HTMLDivElement;
  private pickerBtn: HTMLButtonElement;
  private sidebarBtn: HTMLButtonElement;
  private badge: HTMLSpanElement;
  private dragOffset = { x: 0, y: 0 };
  private dragging = false;
  private dragMoved = false;

  constructor(shadow: ShadowRoot, callbacks: FabCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'pp-bar';

    // Crosshair button — toggle picker
    this.pickerBtn = document.createElement('button');
    this.pickerBtn.className = 'pp-bar-btn pp-picker-btn';
    this.pickerBtn.setAttribute('aria-label', 'Toggle element picker');
    this.pickerBtn.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
      </svg>
      <span class="pp-bar-tooltip">${isMac ? '⌥⇧S' : 'Alt+Shift+S'}</span>
    `;

    // Sidebar button — toggle sidebar
    this.sidebarBtn = document.createElement('button');
    this.sidebarBtn.className = 'pp-bar-btn pp-sidebar-btn';
    this.sidebarBtn.setAttribute('aria-label', 'Toggle sidebar');
    this.sidebarBtn.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <line x1="15" y1="3" x2="15" y2="21"/>
      </svg>
      <span class="pp-bar-tooltip">${isMac ? '⌥⇧P' : 'Alt+Shift+P'}</span>
    `;

    this.badge = document.createElement('span');
    this.badge.className = 'pp-bar-badge';
    this.badge.style.display = 'none';

    this.el.appendChild(this.pickerBtn);
    this.el.appendChild(this.sidebarBtn);
    this.el.appendChild(this.badge);

    // Drag handling on the bar itself
    this.el.addEventListener('mousedown', (e) => this.onMouseDown(e));

    this.pickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!this.dragMoved) callbacks.onTogglePicker();
    });

    this.sidebarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!this.dragMoved) callbacks.onToggleSidebar();
    });

    shadow.appendChild(this.el);
  }

  private onMouseDown(e: MouseEvent): void {
    if (e.button !== 0) return;
    // Prevent page from seeing the mousedown (closes dropdowns, etc.)
    e.stopPropagation();
    this.dragMoved = false;
    this.dragOffset.x = e.clientX - this.el.getBoundingClientRect().left;
    this.dragOffset.y = e.clientY - this.el.getBoundingClientRect().top;

    const onMove = (me: MouseEvent) => {
      if (!this.dragging && Math.hypot(me.clientX - (e.clientX), me.clientY - (e.clientY)) > 3) {
        this.dragging = true;
        this.dragMoved = true;
      }
      if (this.dragging) {
        const dx = me.clientX - this.dragOffset.x;
        const dy = me.clientY - this.dragOffset.y;
        const right = window.innerWidth - dx - this.el.offsetWidth;
        const bottom = window.innerHeight - dy - this.el.offsetHeight;
        this.el.style.right = `${Math.max(0, Math.min(right, window.innerWidth - this.el.offsetWidth))}px`;
        this.el.style.bottom = `${Math.max(0, Math.min(bottom, window.innerHeight - this.el.offsetHeight))}px`;
        this.el.style.left = 'auto';
        this.el.style.top = 'auto';
        this.el.style.transform = 'none';
      }
    };

    const onUp = () => {
      this.dragging = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  setActive(active: boolean): void {
    this.pickerBtn.classList.toggle('active', active);
    this.pickerBtn.setAttribute('aria-pressed', String(active));
  }

  updateBadge(count: number): void {
    if (count > 0) {
      this.badge.textContent = count > 99 ? '99+' : String(count);
      this.badge.style.display = 'flex';
    } else {
      this.badge.style.display = 'none';
    }
  }
}
