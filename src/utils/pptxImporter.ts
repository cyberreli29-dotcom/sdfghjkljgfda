import JSZip from 'jszip';
import { BLUEPRINT_LIMITS } from './validation';

const DEFAULT_SLIDE_CX = 12_192_000; // 16:9 widescreen EMUs (960px * 12700)
const DEFAULT_SLIDE_CY = 6_858_000;

export interface ParsedPptxTextBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  fontSizePt: number;
  bold: boolean;
  colorHex: string;
  fillHex: string | null;
}

export interface ParsedPptxImageBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  dataUrl: string;
}

export interface ParsedPptxSlide {
  slideNumber: number;
  title: string;
  aspectRatio: number;
  backgroundColor: string;
  textBlocks: ParsedPptxTextBlock[];
  images: ParsedPptxImageBlock[];
}

export interface ParsedPptxDeck {
  aspectRatio: number;
  slides: ParsedPptxSlide[];
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec) || 32))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) =>
      String.fromCharCode(Number.parseInt(hex, 16) || 32)
    );
}

function extractAttr(tag: string, attrName: string): string | null {
  const esc = attrName.replace(/[:.]/g, '\\$&');
  const re = new RegExp(`(?:^|\\s)${esc}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = re.exec(tag);
  return m ? decodeXmlEntities(m[1] ?? m[2] ?? '') : null;
}

function resolveZipRelativePath(baseDir: string, target: string): string {
  const cleanTarget = target.replace(/^\/+/, '');
  if (target.startsWith('/')) {
    return cleanTarget;
  }
  const parts = (baseDir ? `${baseDir}/${cleanTarget}` : cleanTarget).split('/');
  const resolved: string[] = [];
  for (const seg of parts) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      resolved.pop();
    } else {
      resolved.push(seg);
    }
  }
  return resolved.join('/');
}

function parseRelationships(relsXml: string): Map<string, string> {
  const map = new Map<string, string>();
  const relRe = /<Relationship\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = relRe.exec(relsXml)) !== null) {
    const id = extractAttr(match[0], 'Id');
    const target = extractAttr(match[0], 'Target');
    if (id && target) {
      map.set(id, target);
    }
  }
  return map;
}

function guessImageMime(pathName: string): string {
  const lower = pathName.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

function parseBoxXfrm(
  xmlFragment: string,
  slideCx: number,
  slideCy: number
): { x: number; y: number; w: number; h: number } | null {
  const offMatch = /<a:off\b[^>]*>/i.exec(xmlFragment);
  const extMatch = /<a:ext\b[^>]*>/i.exec(xmlFragment);
  if (!offMatch || !extMatch) return null;

  const xEmu = Number(extractAttr(offMatch[0], 'x') ?? 0);
  const yEmu = Number(extractAttr(offMatch[0], 'y') ?? 0);
  const cxEmu = Number(extractAttr(extMatch[0], 'cx') ?? 0);
  const cyEmu = Number(extractAttr(extMatch[0], 'cy') ?? 0);

  if (!Number.isFinite(cxEmu) || !Number.isFinite(cyEmu) || cxEmu <= 0 || cyEmu <= 0) {
    return null;
  }

  return {
    x: Math.max(0, Math.min(0.95, xEmu / slideCx)),
    y: Math.max(0, Math.min(0.95, yEmu / slideCy)),
    w: Math.max(0.04, Math.min(1, cxEmu / slideCx)),
    h: Math.max(0.04, Math.min(1, cyEmu / slideCy)),
  };
}

function normalizeHexColor(val: string | null): string | null {
  if (!val) return null;
  const clean = val.trim().replace(/^#/, '');
  return /^[0-9a-fA-F]{6}$/.test(clean) ? `#${clean}` : null;
}

function extractTagBlocks(xml: string, tagName: string): string[] {
  const blocks: string[] = [];
  const openToken = `<${tagName}`;
  const closeToken = `</${tagName}>`;
  let cursor = 0;

  while (cursor < xml.length) {
    const start = xml.indexOf(openToken, cursor);
    if (start === -1) break;
    const afterOpen = xml[start + openToken.length];
    if (afterOpen && !/[\s>]/.test(afterOpen)) {
      cursor = start + openToken.length;
      continue;
    }

    let depth = 0;
    let scan = start;
    let end = -1;
    while (scan < xml.length) {
      const nextOpen = xml.indexOf(openToken, scan);
      const nextClose = xml.indexOf(closeToken, scan);
      if (nextClose === -1) break;

      if (nextOpen !== -1 && nextOpen < nextClose) {
        const ch = xml[nextOpen + openToken.length];
        if (!ch || /[\s>]/.test(ch)) {
          depth += 1;
        }
        scan = nextOpen + openToken.length;
      } else {
        depth -= 1;
        scan = nextClose + closeToken.length;
        if (depth <= 0) {
          end = scan;
          break;
        }
      }
    }

    if (end === -1) break;
    blocks.push(xml.slice(start, end));
    cursor = end;
  }
  return blocks;
}

function isDarkColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export async function parsePptxPresentation(
  input: ArrayBuffer | Uint8Array,
  maxSlides = BLUEPRINT_LIMITS.NOTE_PAGES_MAX
): Promise<ParsedPptxDeck> {
  const zip = await JSZip.loadAsync(input);

  const presXml = (await zip.file('ppt/presentation.xml')?.async('string')) || '';
  const presRelsXml =
    (await zip.file('ppt/_rels/presentation.xml.rels')?.async('string')) || '';

  let slideCx = DEFAULT_SLIDE_CX;
  let slideCy = DEFAULT_SLIDE_CY;
  const sldSzMatch = /<p:sldSz\b[^>]*>/i.exec(presXml);
  if (sldSzMatch) {
    const cx = Number(extractAttr(sldSzMatch[0], 'cx') ?? 0);
    const cy = Number(extractAttr(sldSzMatch[0], 'cy') ?? 0);
    if (cx > 0 && cy > 0) {
      slideCx = cx;
      slideCy = cy;
    }
  }
  const aspectRatio = Number((slideCx / slideCy).toFixed(4)) || 1.7778;

  const presRels = parseRelationships(presRelsXml);
  const slidePaths: string[] = [];
  const sldIdRe = /<p:sldId\b[^>]*>/gi;
  let sldIdMatch: RegExpExecArray | null;
  while ((sldIdMatch = sldIdRe.exec(presXml)) !== null) {
    const rId = extractAttr(sldIdMatch[0], 'r:id') || extractAttr(sldIdMatch[0], 'id');
    const relTarget = rId ? presRels.get(rId) : null;
    if (relTarget) {
      const normalized = resolveZipRelativePath('ppt', relTarget);
      if (!slidePaths.includes(normalized)) {
        slidePaths.push(normalized);
      }
    }
  }

  // Fallback to lexicographical slide files if presentation.xml lacked explicit list
  if (slidePaths.length === 0) {
    const found = Object.keys(zip.files)
      .filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p))
      .sort((a, b) => {
        const na = Number(/slide(\d+)\.xml/i.exec(a)?.[1] || 0);
        const nb = Number(/slide(\d+)\.xml/i.exec(b)?.[1] || 0);
        return na - nb;
      });
    slidePaths.push(...found);
  }

  const limitedPaths = slidePaths.slice(0, maxSlides);
  const slides: ParsedPptxSlide[] = [];

  for (let i = 0; i < limitedPaths.length; i++) {
    const slidePath = limitedPaths[i];
    const slideXml = (await zip.file(slidePath)?.async('string')) || '';
    if (!slideXml) continue;

    const slideFileName = slidePath.split('/').pop() || '';
    const slideDir = slidePath.includes('/')
      ? slidePath.slice(0, slidePath.lastIndexOf('/'))
      : 'ppt/slides';
    const relsPath = `${slideDir}/_rels/${slideFileName}.rels`;
    const slideRelsXml = (await zip.file(relsPath)?.async('string')) || '';
    const slideRels = parseRelationships(slideRelsXml);

    // Background color if specified
    let backgroundColor = '#ffffff';
    const bgMatch = /<p:bg>[\s\S]*?<a:srgbClr\b[^>]*val=["']([0-9a-fA-F]{6})["']/i.exec(
      slideXml
    );
    if (bgMatch?.[1]) {
      backgroundColor = `#${bgMatch[1]}`;
    }

    // Embedded images (<p:pic>)
    const images: ParsedPptxImageBlock[] = [];
    const picBlocks = extractTagBlocks(slideXml, 'p:pic');
    for (const pic of picBlocks) {
      const blipMatch = /<a:blip\b[^>]*>/i.exec(pic);
      const embedId = blipMatch
        ? extractAttr(blipMatch[0], 'r:embed') || extractAttr(blipMatch[0], 'embed')
        : null;
      const relTarget = embedId ? slideRels.get(embedId) : null;
      if (!relTarget) continue;

      const mediaPath = resolveZipRelativePath(slideDir, relTarget);
      const mediaEntry = zip.file(mediaPath);
      if (!mediaEntry) continue;

      const mime = guessImageMime(mediaPath);
      const b64 = await mediaEntry.async('base64');
      const box = parseBoxXfrm(pic, slideCx, slideCy) ?? {
        x: 0.08,
        y: 0.14,
        w: 0.84,
        h: 0.72,
      };
      images.push({
        ...box,
        dataUrl: `data:${mime};base64,${b64}`,
      });
    }

    // Text shapes (<p:sp>)
    const textBlocks: ParsedPptxTextBlock[] = [];
    const spBlocks = extractTagBlocks(slideXml, 'p:sp');
    for (const sp of spBlocks) {
      const paragraphs = extractTagBlocks(sp, 'a:p');
      const lines: string[] = [];
      let detectedSzHundredths = 0;
      let bold = false;
      let textColorHex: string | null = null;

      for (const pXml of paragraphs) {
        const textRuns: string[] = [];
        const tRe = /<a:t\b[^>]*>([\s\S]*?)<\/a:t>/gi;
        let tMatch: RegExpExecArray | null;
        while ((tMatch = tRe.exec(pXml)) !== null) {
          textRuns.push(decodeXmlEntities(tMatch[1]));
        }
        const combined = textRuns.join('').trim();
        if (combined) {
          lines.push(combined);
        }

        if (!detectedSzHundredths) {
          const rPrMatch = /<a:rPr\b[^>]*>/i.exec(pXml);
          if (rPrMatch) {
            const szAttr = Number(extractAttr(rPrMatch[0], 'sz') ?? 0);
            if (szAttr > 0) detectedSzHundredths = szAttr;
            if (extractAttr(rPrMatch[0], 'b') === '1') bold = true;
          }
        }
        if (!textColorHex) {
          const clrMatch = /<a:rPr\b[\s\S]*?<a:srgbClr\b[^>]*val=["']([0-9a-fA-F]{6})["']/i.exec(
            pXml
          );
          if (clrMatch?.[1]) {
            textColorHex = `#${clrMatch[1]}`;
          }
        }
      }

      if (lines.length === 0) continue;

      const spPrBlock = extractTagBlocks(sp, 'p:spPr')[0] || '';
      const box = parseBoxXfrm(spPrBlock || sp, slideCx, slideCy) ?? {
        x: 0.06,
        y: textBlocks.length === 0 ? 0.07 : Math.min(0.82, 0.2 + textBlocks.length * 0.16),
        w: 0.88,
        h: 0.18,
      };

      const shapeFillMatch = /<a:solidFill>[\s\S]*?<a:srgbClr\b[^>]*val=["']([0-9a-fA-F]{6})["']/i.exec(
        spPrBlock
      );
      const fillHex = shapeFillMatch ? normalizeHexColor(shapeFillMatch[1]) : null;
      const defaultInk =
        fillHex && isDarkColor(fillHex)
          ? '#ffffff'
          : isDarkColor(backgroundColor)
          ? '#f8fafc'
          : '#0b2545';

      textBlocks.push({
        ...box,
        lines,
        fontSizePt:
          detectedSzHundredths > 0
            ? Math.max(10, Math.min(44, Math.round(detectedSzHundredths / 100)))
            : box.y < 0.2 && lines.length <= 2
            ? 24
            : 15,
        bold: bold || (box.y < 0.2 && lines.length <= 2),
        colorHex: textColorHex || defaultInk,
        fillHex,
      });
    }

    const titleCandidate = textBlocks[0]?.lines[0] || `Folie ${i + 1}`;
    slides.push({
      slideNumber: i + 1,
      title: titleCandidate.slice(0, 70),
      aspectRatio,
      backgroundColor,
      textBlocks,
      images,
    });
  }

  return { aspectRatio, slides };
}

function loadImgElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const wrapped: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      wrapped.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) wrapped.push(line);
  return wrapped;
}

export interface RenderedPptxSlidePage {
  slideNumber: number;
  title: string;
  aspectRatio: number;
  backgroundDataUrl: string;
}

/**
 * Renders parsed PPTX slides onto crisp 16:9 / 4:3 Canvas images compressed cleanly
 * under Firestore `NOTE_BG_MAX_CHARS` so students can annotate straight over every slide.
 */
export async function renderParsedPptxSlidesToDataUrls(
  deck: ParsedPptxDeck,
  onProgress?: (current: number, total: number) => void
): Promise<RenderedPptxSlidePage[]> {
  const out: RenderedPptxSlidePage[] = [];
  const baseWidth = 1280;
  const baseHeight = Math.round(baseWidth / Math.max(0.6, deck.aspectRatio));

  const canvas = document.createElement('canvas');
  canvas.width = baseWidth;
  canvas.height = baseHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D wird in diesem Browser nicht unterstützt.');
  }

  for (let i = 0; i < deck.slides.length; i++) {
    const slide = deck.slides[i];
    onProgress?.(i + 1, deck.slides.length);

    ctx.save();
    ctx.fillStyle = slide.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, baseWidth, baseHeight);

    // Draw embedded images first
    for (const imgBlock of slide.images) {
      const imgEl = await loadImgElement(imgBlock.dataUrl);
      if (!imgEl) continue;
      const dx = imgBlock.x * baseWidth;
      const dy = imgBlock.y * baseHeight;
      const dw = imgBlock.w * baseWidth;
      const dh = imgBlock.h * baseHeight;
      const imgAspect = imgEl.naturalWidth / Math.max(1, imgEl.naturalHeight);
      const boxAspect = dw / Math.max(1, dh);

      let drawW = dw;
      let drawH = dh;
      if (imgAspect > boxAspect) {
        drawH = dw / imgAspect;
      } else {
        drawW = dh * imgAspect;
      }
      ctx.drawImage(
        imgEl,
        dx + (dw - drawW) / 2,
        dy + (dh - drawH) / 2,
        drawW,
        drawH
      );
    }

    // Draw text shapes cleanly with word-wrapping
    for (const tb of slide.textBlocks) {
      const bx = tb.x * baseWidth;
      const by = tb.y * baseHeight;
      const bw = Math.max(120, tb.w * baseWidth);
      const bh = tb.h * baseHeight;

      if (tb.fillHex) {
        ctx.fillStyle = tb.fillHex;
        ctx.fillRect(bx, by, bw, bh);
      }

      const fontPx = Math.round(tb.fontSizePt * (baseWidth / 720));
      const lineHeight = Math.round(fontPx * 1.32);
      ctx.font = `${tb.bold ? '700' : '500'} ${fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = tb.colorHex || '#0b2545';
      ctx.textBaseline = 'top';

      let cursorY = by + 6;
      const maxY = by + Math.max(bh, lineHeight * 2);
      for (const rawLine of tb.lines) {
        const wrappedLines = wrapCanvasText(ctx, rawLine, bw - 12);
        for (const wLine of wrappedLines) {
          if (cursorY + lineHeight > maxY + lineHeight) break;
          ctx.fillText(wLine, bx + 6, cursorY);
          cursorY += lineHeight;
        }
      }
    }

    // Subtle footer marker on imported slides
    ctx.fillStyle = isDarkColor(slide.backgroundColor || '#ffffff')
      ? 'rgba(255,255,255,0.45)'
      : 'rgba(15,23,42,0.38)';
    ctx.font = '600 16px monospace';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`Folie ${slide.slideNumber}`, baseWidth - 96, baseHeight - 14);
    ctx.restore();

    let quality = 0.78;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > BLUEPRINT_LIMITS.NOTE_BG_MAX_CHARS && quality > 0.32) {
      quality -= 0.12;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    out.push({
      slideNumber: slide.slideNumber,
      title: slide.title,
      aspectRatio: slide.aspectRatio,
      backgroundDataUrl: dataUrl,
    });
  }

  return out;
}
