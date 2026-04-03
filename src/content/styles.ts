export const SHADOW_STYLES = `
:host {
  --pp-accent: #5a6eff;
  --pp-accent-light: rgba(90, 110, 255, 0.12);
  --pp-bg: #ffffff;
  --pp-bg-secondary: #f5f5f5;
  --pp-text: #111111;
  --pp-text-muted: #666666;
  --pp-border: rgba(0,0,0,0.1);
  --pp-radius: 10px;
  --pp-shadow: 0 4px 20px rgba(0,0,0,0.15);
  --pp-font: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --pp-mono: 'SF Mono', 'Fira Code', monospace;
  --pp-blocker-bg: #fff0f0;
  --pp-blocker-text: #cc3333;
  --pp-polish-bg: #fffbe6;
  --pp-polish-text: #b37400;
  --pp-nice-bg: #f0fff4;
  --pp-nice-text: #1a7a3a;
}

@media (prefers-color-scheme: dark) {
  :host {
    --pp-bg: #1a1a1a;
    --pp-bg-secondary: #2a2a2a;
    --pp-text: #f0f0f0;
    --pp-text-muted: #999999;
    --pp-border: rgba(255,255,255,0.1);
  }
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* FAB */
.pp-bar {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 1px;
  background: #111;
  border-radius: 100px;
  padding: 3px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.25);
  z-index: 999999;
  user-select: none;
  touch-action: none;
  cursor: grab;
  transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1), padding 0.25s cubic-bezier(0.2, 0, 0, 1);
}


.pp-bar:active {
  cursor: grabbing;
}

.pp-bar-btn {
  width: 28px;
  height: 28px;
  border-radius: 100px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.pp-bar-btn:hover {
  background: rgba(255,255,255,0.1);
}

.pp-bar-btn.active {
  background: var(--pp-accent);
}

.pp-bar-btn svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.pp-bar-btn {
  position: relative;
}

.pp-bar-tooltip {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  background: #222;
  color: #ccc;
  font-family: var(--pp-font);
  font-size: 10px;
  white-space: nowrap;
  padding: 3px 6px;
  border-radius: 4px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s;
}

.pp-bar-btn:hover .pp-bar-tooltip {
  opacity: 1;
}

.pp-bar-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #e53e3e;
  color: #fff;
  font-family: var(--pp-font);
  font-size: 9px;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 99px;
  padding: 0 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

/* Popup */
.pp-popup {
  position: fixed;
  background: var(--pp-bg);
  border: 1px solid var(--pp-border);
  border-radius: var(--pp-radius);
  box-shadow: var(--pp-shadow);
  padding: 16px;
  width: 320px;
  z-index: 999999;
  font-family: var(--pp-font);
  color: var(--pp-text);
}

.pp-popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.pp-popup-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--pp-text);
}

.pp-close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--pp-text-muted);
  padding: 2px;
  display: flex;
  align-items: center;
  border-radius: 4px;
  transition: background 0.15s;
}

.pp-close-btn:hover {
  background: var(--pp-bg-secondary);
}

.pp-divider {
  height: 1px;
  background: var(--pp-border);
  margin-bottom: 12px;
}

.pp-textarea {
  width: 100%;
  min-height: 80px;
  padding: 8px 10px;
  border: 1.5px solid var(--pp-border);
  border-radius: 6px;
  background: var(--pp-bg);
  color: var(--pp-text);
  font-family: var(--pp-font);
  font-size: 13px;
  resize: vertical;
  outline: none;
  margin-bottom: 12px;
  transition: border-color 0.15s;
}

.pp-textarea:focus {
  border-color: var(--pp-accent);
}

.pp-textarea::placeholder {
  color: var(--pp-text-muted);
}

.pp-popup-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.pp-btn {
  padding: 7px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-family: var(--pp-font);
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s;
}

.pp-btn-secondary {
  background: var(--pp-bg-secondary);
  color: var(--pp-text);
}

.pp-btn-secondary:hover {
  background: var(--pp-border);
}

.pp-btn-primary {
  background: var(--pp-accent);
  color: #fff;
}

.pp-btn-primary:hover {
  opacity: 0.9;
}

/* Sidebar */
.pp-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  width: 320px;
  background: var(--pp-bg);
  border-left: 1px solid var(--pp-border);
  box-shadow: -4px 0 20px rgba(0,0,0,0.1);
  z-index: 999998;
  font-family: var(--pp-font);
  color: var(--pp-text);
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 0.25s ease;
}

.pp-sidebar.open {
  transform: translateX(0);
}

.pp-sidebar-header {
  padding: 16px;
  border-bottom: 1px solid var(--pp-border);
  flex-shrink: 0;
}

.pp-sidebar-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.pp-sidebar-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--pp-text);
}

.pp-sidebar-url {
  font-size: 11px;
  color: var(--pp-text-muted);
  font-family: var(--pp-mono);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pp-sidebar-count {
  font-size: 12px;
  color: var(--pp-text-muted);
  margin-top: 4px;
}

.pp-sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.pp-annotation-item {
  padding: 10px 52px 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--pp-border);
  margin-bottom: 8px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  position: relative;
}

.pp-annotation-item:hover {
  border-color: var(--pp-accent);
  background: var(--pp-accent-light);
}

.pp-annotation-item-header {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 4px;
}

.pp-annotation-selector {
  font-family: var(--pp-mono);
  font-size: 11px;
  color: var(--pp-text-muted);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.6;
}

.pp-annotation-note {
  font-size: 12px;
  color: var(--pp-text);
  line-height: 1.4;
  margin-top: 4px;
}

.pp-annotation-actions {
  position: absolute;
  top: 6px;
  right: 8px;
  display: none;
  flex-direction: row;
  align-items: center;
  gap: 2px;
}

.pp-annotation-item:hover .pp-annotation-actions {
  display: flex;
}

.pp-annotation-copy,
.pp-annotation-remove {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--pp-text-muted);
  padding: 4px;
  border-radius: 4px;
  line-height: 1;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pp-annotation-copy:hover,
.pp-annotation-remove:hover {
  color: var(--pp-accent);
  background: var(--pp-accent-light);
}

.pp-annotation-remove:hover {
  color: var(--pp-blocker-text);
  background: var(--pp-blocker-bg);
}

.pp-annotation-copy-done {
  color: var(--pp-nice-text) !important;
  font-weight: 600;
  font-size: 12px !important;
}

.pp-sidebar-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--pp-border);
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.pp-sidebar-footer .pp-btn {
  flex: 1;
  text-align: center;
}

.pp-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  color: var(--pp-text-muted);
  gap: 8px;
}

.pp-empty-state svg {
  opacity: 0.3;
}

.pp-empty-state p {
  font-size: 13px;
  line-height: 1.5;
}

/* Toast */
.pp-toast {
  position: fixed;
  bottom: 80px;
  right: 24px;
  background: #1a1a1a;
  color: #fff;
  padding: 10px 16px;
  border-radius: 8px;
  font-family: var(--pp-font);
  font-size: 13px;
  box-shadow: var(--pp-shadow);
  z-index: 999999;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.2s, transform 0.2s;
  pointer-events: none;
}

.pp-toast.show {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-color-scheme: dark) {
  .pp-toast {
    background: #f0f0f0;
    color: #1a1a1a;
  }
}
`;
