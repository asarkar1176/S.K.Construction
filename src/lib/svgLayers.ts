import DOMPurify from 'dompurify';

export interface SvgLayerInfo {
  index: number;
  id: string;
  name: string;
  visible: boolean;
  primaryFill: string;
  primaryStroke: string;
}

export interface SvgTextNodeInfo {
  index: number;
  text: string;
  fill: string;
}

export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== 'string') return '';
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true },
    ADD_ATTR: ['data-layer-name', 'viewBox', 'preserveAspectRatio'],
  });
}

function parseSvgDocument(svgString: string): { doc: Document; svgEl: SVGSVGElement } | null {
  const clean = sanitizeSvg(svgString);
  if (!clean) return null;
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  if (!svgEl || doc.querySelector('parsererror')) return null;
  return { doc, svgEl };
}

function serializeSvgDocument(svgEl: SVGSVGElement): string {
  const serializer = new XMLSerializer();
  const raw = serializer.serializeToString(svgEl);
  return sanitizeSvg(raw);
}

export function inspectSvg(svgString: string): {
  sanitizedSvg: string;
  layers: SvgLayerInfo[];
  texts: SvgTextNodeInfo[];
  palette: string[];
} {
  const sanitizedSvg = sanitizeSvg(svgString);
  const parsed = parseSvgDocument(sanitizedSvg);
  if (!parsed) {
    return { sanitizedSvg, layers: [], texts: [], palette: [] };
  }

  const { svgEl } = parsed;
  const topGroups = Array.from(svgEl.children).filter(
    (el): el is SVGGElement => el.tagName.toLowerCase() === 'g'
  );

  const layers: SvgLayerInfo[] = topGroups.map((group, idx) => {
    const id = group.getAttribute('id') || `layer-${idx + 1}`;
    const name =
      group.getAttribute('data-layer-name') ||
      group.getAttribute('aria-label') ||
      id.replace(/^layer[-_]?/i, '').replace(/[-_]/g, ' ') ||
      `Layer ${idx + 1}`;
    const display = group.getAttribute('display');
    const visibility = group.getAttribute('visibility');
    const visible = display !== 'none' && visibility !== 'hidden';

    const firstFilled = group.querySelector('[fill]:not([fill="none"])') || group;
    const firstStroked = group.querySelector('[stroke]:not([stroke="none"])') || group;
    const primaryFill = firstFilled.getAttribute('fill') || '';
    const primaryStroke = firstStroked.getAttribute('stroke') || '';

    return {
      index: idx,
      id,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      visible,
      primaryFill: primaryFill.startsWith('#') ? primaryFill : '',
      primaryStroke: primaryStroke.startsWith('#') ? primaryStroke : '',
    };
  });

  const textElements = Array.from(svgEl.querySelectorAll('text'));
  const texts: SvgTextNodeInfo[] = textElements.map((el, idx) => ({
    index: idx,
    text: el.textContent ?? '',
    fill: el.getAttribute('fill') || '#FFFFFF',
  }));

  const colorSet = new Set<string>();
  svgEl.querySelectorAll('[fill], [stroke]').forEach((el) => {
    const f = el.getAttribute('fill');
    const s = el.getAttribute('stroke');
    if (f && /^#[0-9a-fA-F]{3,8}$/.test(f)) colorSet.add(f.toUpperCase());
    if (s && /^#[0-9a-fA-F]{3,8}$/.test(s)) colorSet.add(s.toUpperCase());
  });

  return {
    sanitizedSvg,
    layers,
    texts,
    palette: Array.from(colorSet),
  };
}

export function toggleSvgLayer(svgString: string, layerIndex: number): string {
  const parsed = parseSvgDocument(svgString);
  if (!parsed) return sanitizeSvg(svgString);
  const groups = Array.from(parsed.svgEl.children).filter(
    (el) => el.tagName.toLowerCase() === 'g'
  );
  const target = groups[layerIndex];
  if (!target) return sanitizeSvg(svgString);

  const isHidden =
    target.getAttribute('display') === 'none' || target.getAttribute('visibility') === 'hidden';
  if (isHidden) {
    target.removeAttribute('display');
    target.removeAttribute('visibility');
  } else {
    target.setAttribute('display', 'none');
  }
  return serializeSvgDocument(parsed.svgEl);
}

export function moveSvgLayer(
  svgString: string,
  layerIndex: number,
  direction: 'up' | 'down'
): string {
  const parsed = parseSvgDocument(svgString);
  if (!parsed) return sanitizeSvg(svgString);
  const groups = Array.from(parsed.svgEl.children).filter(
    (el) => el.tagName.toLowerCase() === 'g'
  );
  const target = groups[layerIndex];
  if (!target) return sanitizeSvg(svgString);

  if (direction === 'up' && layerIndex > 0) {
    const prev = groups[layerIndex - 1];
    parsed.svgEl.insertBefore(target, prev);
  } else if (direction === 'down' && layerIndex < groups.length - 1) {
    const next = groups[layerIndex + 1];
    parsed.svgEl.insertBefore(next, target);
  }
  return serializeSvgDocument(parsed.svgEl);
}

export function updateSvgText(svgString: string, textIndex: number, newCopy: string): string {
  const parsed = parseSvgDocument(svgString);
  if (!parsed) return sanitizeSvg(svgString);
  const textElements = Array.from(parsed.svgEl.querySelectorAll('text'));
  const target = textElements[textIndex];
  if (!target) return sanitizeSvg(svgString);
  target.textContent = newCopy;
  return serializeSvgDocument(parsed.svgEl);
}

export function recolorSvgToken(svgString: string, oldHex: string, newHex: string): string {
  const parsed = parseSvgDocument(svgString);
  if (!parsed) return sanitizeSvg(svgString);
  const normalizedOld = oldHex.toUpperCase();
  parsed.svgEl.querySelectorAll('[fill], [stroke]').forEach((el) => {
    const f = el.getAttribute('fill');
    const s = el.getAttribute('stroke');
    if (f && f.toUpperCase() === normalizedOld) {
      el.setAttribute('fill', newHex);
    }
    if (s && s.toUpperCase() === normalizedOld) {
      el.setAttribute('stroke', newHex);
    }
  });
  return serializeSvgDocument(parsed.svgEl);
}

export function downloadSvgFile(svgString: string, filename = 'sk-construction-graphic.svg') {
  const clean = sanitizeSvg(svgString);
  const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
