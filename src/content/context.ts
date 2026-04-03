import type { ElementContext } from '../shared/types.ts';
function generateSelector(el: Element): string {
  if (el.id) return `#${CSS.escape(el.id)}`;

  const parts: string[] = [];
  let current: Element | null = el;
  let depth = 0;

  while (current && current !== document.body && depth < 4) {
    let selector = current.tagName.toLowerCase();

    if (current.id) {
      selector = `#${CSS.escape(current.id)}`;
      parts.unshift(selector);
      break;
    }

    const classes = Array.from(current.classList)
      .filter(c => !c.match(/^(js-|is-|has-)/)) // skip utility prefixes
      .slice(0, 3)
      .map(c => `.${CSS.escape(c)}`)
      .join('');

    selector += classes;

    // Check if unique among siblings
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.querySelectorAll(`:scope > ${selector}`));
      if (siblings.length > 1) {
        const idx = Array.from(parent.children).indexOf(current as HTMLElement) + 1;
        selector += `:nth-child(${idx})`;
      }
    }

    parts.unshift(selector);
    current = current.parentElement;
    depth++;
  }

  return parts.join(' > ');
}

function getReactComponentName(el: Element): string | null {
  const key = Object.keys(el).find(k =>
    k.startsWith('__reactFiber') || k.startsWith('__reactInternalInstance')
  );
  if (!key) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let fiber = (el as any)[key];
  while (fiber) {
    const name: string | undefined = fiber.type?.displayName || fiber.type?.name;
    if (name && name[0] === name[0].toUpperCase() && name !== 'Fragment') return name;
    fiber = fiber.return;
  }
  return null;
}

function getVueComponentName(el: Element): string | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vue = (el as any).__vue__ || (el as any).__vueParentComponent;
  if (!vue) return null;
  return vue.type?.__name || vue.$options?.name || null;
}

export async function extract(el: Element): Promise<ElementContext> {
  const selector = generateSelector(el);
  const styles = window.getComputedStyle(el);

  const componentName = getReactComponentName(el) || getVueComponentName(el);

  return {
    selector,
    tagName: el.tagName.toLowerCase(),
    classes: Array.from(el.classList),
    id: el.id || null,
    componentName,
    computedStyles: {
      backgroundColor: styles.backgroundColor,
      color: styles.color,
      fontSize: styles.fontSize,
      fontFamily: styles.fontFamily,
      padding: styles.padding,
      margin: styles.margin,
      borderRadius: styles.borderRadius,
      border: styles.border,
    },
    innerText: (el as HTMLElement).innerText?.slice(0, 80) ?? '',
  };
}
