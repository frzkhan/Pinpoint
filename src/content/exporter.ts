import type { Annotation, PageSession } from '../shared/types.ts';

function annotationToMarkdownLines(ann: Annotation, index: number): string[] {
  const lines: string[] = [];
  lines.push(`### [${index + 1}]`);
  lines.push(`**Element:** \`${ann.context.selector}\``);

  if (ann.context.componentName) {
    lines.push(`**Component:** \`<${ann.context.componentName} />\``);
  }

  const s = ann.context.computedStyles;
  lines.push(`**Computed styles:** bg: ${s.backgroundColor} | color: ${s.color} | font: ${s.fontSize} ${s.fontFamily}`);

  if (ann.context.innerText) {
    lines.push(`**Current text:** "${ann.context.innerText.slice(0, 60)}"`);
  }

  lines.push(`\n**Fix requested:** ${ann.note}`);
  return lines;
}

export function build(session: PageSession): string {
  const lines: string[] = [];
  const date = new Date().toISOString().split('T')[0];

  lines.push(`# UI Review — ${session.url}`);
  lines.push(`Generated: ${date} | ${session.annotations.length} annotation(s)\n`);
  lines.push('---\n');

  session.annotations.forEach((ann, i) => {
    lines.push(...annotationToMarkdownLines(ann, i));
    lines.push('\n---\n');
  });

  return lines.join('\n');
}

/** Single-annotation prompt (same section format as full export). */
export function buildOne(url: string, ann: Annotation, index: number): string {
  const date = new Date().toISOString().split('T')[0];
  const lines: string[] = [
    `# UI Review — ${url}`,
    `Generated: ${date} | Annotation [${index + 1}]`,
    '',
    '---',
    '',
    ...annotationToMarkdownLines(ann, index),
    '',
    '---',
    '',
  ];
  return lines.join('\n');
}
