import JSZip from 'jszip';
import { compressCanvasToDataUrl } from './imageCompress';
import type { ResolvedPowerPointSlide } from './unitSlides';
import { BLUEPRINT_LIMITS } from './validation';

const SLIDE_CX_EMU = 12_192_000; // 16:9 widescreen
const SLIDE_CY_EMU = 6_858_000;

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeFileSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[ä]/g, 'ae')
      .replace(/[ö]/g, 'oe')
      .replace(/[ü]/g, 'ue')
      .replace(/[ß]/g, 'ss')
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'praesentation'
  );
}

function loadImgElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderResolvedSlideToCanvas(
  slide: ResolvedPowerPointSlide,
  unitTitle: string,
  subjectLabel: string
): Promise<HTMLCanvasElement> {
  const width = 1280;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D wird nicht unterstützt.');
  }

  // If this slide is purely an original image slide with no extra chapter list
  if (slide.kind === 'image' && slide.imageUrl) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    const img = await loadImgElement(slide.imageUrl);
    if (img) {
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const canvasAspect = width / height;
      let dw = width;
      let dh = height;
      if (imgAspect > canvasAspect) {
        dh = width / imgAspect;
      } else {
        dw = height * imgAspect;
      }
      ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
      return canvas;
    }
  }

  // Structured crisp 16:9 chapter slide layout
  ctx.fillStyle = '#f8fbfa';
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = '#0b2545';
  ctx.fillRect(0, 0, width, 118);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(0, 118, width, 6);

  ctx.fillStyle = '#5eead4';
  ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `${subjectLabel.toUpperCase()} · ${unitTitle} · FOLIE ${slide.slideNumber}`,
    52,
    22
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
  const titleLines = wrapLines(ctx, slide.title, width - 104).slice(0, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, 52, 50 + i * 36);
  });

  const hasSideImage = Boolean(slide.imageUrl);
  const loadedSideImg = slide.imageUrl ? await loadImgElement(slide.imageUrl) : null;
  const contentMaxW = hasSideImage && loadedSideImg ? 700 : width - 104;
  let cursorY = 152;

  if (slide.subtitle || slide.caption) {
    const sub = slide.subtitle || slide.caption || '';
    ctx.fillStyle = '#0f766e';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    for (const line of wrapLines(ctx, sub, contentMaxW).slice(0, 2)) {
      ctx.fillText(line, 52, cursorY);
      cursorY += 30;
    }
    cursorY += 12;
  }

  ctx.fillStyle = '#0b2545';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  for (const bullet of slide.bullets.slice(0, 5)) {
    if (cursorY > 560) break;
    // Teal bullet dot
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.arc(62, cursorY + 13, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    const bLines = wrapLines(ctx, bullet, contentMaxW - 34).slice(0, 3);
    for (const bl of bLines) {
      if (cursorY > 575) break;
      ctx.fillText(bl, 82, cursorY);
      cursorY += 30;
    }
    cursorY += 10;
  }

  if (slide.memoryHook && cursorY < 625) {
    const hookY = Math.max(cursorY + 8, 575);
    ctx.fillStyle = '#ecfdf5';
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 2;
    ctx.fillRect(52, hookY, contentMaxW, 84);
    ctx.strokeRect(52, hookY, contentMaxW, 84);
    ctx.fillStyle = '#0f766e';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    for (const hl of wrapLines(ctx, `Merksatz: ${slide.memoryHook}`, contentMaxW - 32).slice(0, 2)) {
      ctx.fillText(hl, 68, hookY + 16 + (hl.startsWith('Merksatz:') ? 0 : 26));
    }
  }

  if (loadedSideImg) {
    const imgBoxX = 788;
    const imgBoxY = 154;
    const imgBoxW = 440;
    const imgBoxH = 480;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.fillRect(imgBoxX, imgBoxY, imgBoxW, imgBoxH);
    ctx.strokeRect(imgBoxX, imgBoxY, imgBoxW, imgBoxH);

    const imgAspect = loadedSideImg.naturalWidth / Math.max(1, loadedSideImg.naturalHeight);
    const boxAspect = imgBoxW / imgBoxH;
    let dw = imgBoxW - 24;
    let dh = imgBoxH - 24;
    if (imgAspect > boxAspect) {
      dh = dw / imgAspect;
    } else {
      dw = dh * imgAspect;
    }
    ctx.drawImage(
      loadedSideImg,
      imgBoxX + (imgBoxW - dw) / 2,
      imgBoxY + (imgBoxH - dh) / 2,
      dw,
      dh
    );
  }

  ctx.fillStyle = '#64748b';
  ctx.font = '600 15px monospace';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`3BT1 PowerPoint · Folie ${slide.slideNumber}`, 52, height - 20);

  return canvas;
}

export async function renderResolvedSlideToDataUrl(
  slide: ResolvedPowerPointSlide,
  unitTitle: string,
  subjectLabel: string,
  maxChars: number = BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
): Promise<{ dataUrl: string; aspectRatio: number }> {
  const canvas = await renderResolvedSlideToCanvas(slide, unitTitle, subjectLabel);
  const dataUrl = compressCanvasToDataUrl(canvas, maxChars);
  return {
    dataUrl,
    aspectRatio: Number((canvas.width / canvas.height).toFixed(4)) || 1.7778,
  };
}

export interface PptxMediaAsset {
  bytes: Uint8Array;
  ext: 'png' | 'jpg';
  mime: 'image/png' | 'image/jpeg';
}

export async function buildPptxArrayBuffer(
  slides: readonly ResolvedPowerPointSlide[],
  unitTitle: string,
  subjectLabel: string,
  mediaBySlideId?: ReadonlyMap<string, PptxMediaAsset>
): Promise<Uint8Array> {
  const zip = new JSZip();

  const slideContentTypes: string[] = [];
  const presRels: string[] = [];
  const presSlideIds: string[] = [];

  for (let i = 0; i < slides.length; i++) {
    const sl = slides[i];
    const num = i + 1;
    const rId = `rId${num}`;
    const sldId = 256 + num;
    const media = mediaBySlideId?.get(sl.id);

    slideContentTypes.push(
      `<Override PartName="/ppt/slides/slide${num}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    );
    presRels.push(
      `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${num}.xml"/>`
    );
    presSlideIds.push(`<p:sldId id="${sldId}" r:id="${rId}"/>`);

    const isImageOnly = sl.kind === 'image' && Boolean(media);
    const hasSideMedia = !isImageOnly && Boolean(media);

    const picXml = media
      ? `<p:pic>
          <p:nvPicPr>
            <p:cNvPr id="${10 + num}" name="FolieBild${num}"/>
            <p:cNvPicPr/>
            <p:nvPr/>
          </p:nvPicPr>
          <p:blipFill>
            <a:blip r:embed="rIdImg"/>
            <a:stretch><a:fillRect/></a:stretch>
          </p:blipFill>
          <p:spPr>
            <a:xfrm>
              <a:off x="${isImageOnly ? 0 : 7500000}" y="${isImageOnly ? 0 : 1460000}"/>
              <a:ext cx="${isImageOnly ? SLIDE_CX_EMU : 4200000}" cy="${isImageOnly ? SLIDE_CY_EMU : 4600000}"/>
            </a:xfrm>
            <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          </p:spPr>
        </p:pic>`
      : '';

    const textParagraphs = [
      ...(sl.subtitle
        ? [
            `<a:p><a:r><a:rPr sz="1800" b="1"><a:solidFill><a:srgbClr val="0F766E"/></a:solidFill></a:rPr><a:t>${escapeXml(
              sl.subtitle
            )}</a:t></a:r></a:p>`,
          ]
        : []),
      ...sl.bullets.map(
        (b) =>
          `<a:p><a:r><a:rPr sz="1600"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill></a:rPr><a:t>• ${escapeXml(
            b
          )}</a:t></a:r></a:p>`
      ),
      ...(sl.memoryHook
        ? [
            `<a:p><a:r><a:rPr sz="1500" b="1"><a:solidFill><a:srgbClr val="0F766E"/></a:solidFill></a:rPr><a:t>Merksatz: ${escapeXml(
              sl.memoryHook
            )}</a:t></a:r></a:p>`,
          ]
        : []),
    ].join('');

    const textWidthEmu = hasSideMedia ? 6600000 : 10900000;
    const textShapesXml = !isImageOnly
      ? `<p:sp>
          <p:nvSpPr>
            <p:cNvPr id="${100 + num}" name="Titel${num}"/>
            <p:cNvSpPr/>
            <p:nvPr/>
          </p:nvSpPr>
          <p:spPr>
            <a:xfrm><a:off x="520000" y="260000"/><a:ext cx="11150000" cy="960000"/></a:xfrm>
            <a:solidFill><a:srgbClr val="0B2545"/></a:solidFill>
          </p:spPr>
          <p:txBody>
            <a:bodyPr/>
            <a:lstStyle/>
            <a:p><a:r><a:rPr sz="2600" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:rPr><a:t>${escapeXml(
              sl.title
            )}</a:t></a:r></a:p>
          </p:txBody>
        </p:sp>
        ${
          textParagraphs
            ? `<p:sp>
                <p:nvSpPr>
                  <p:cNvPr id="${200 + num}" name="Inhalt${num}"/>
                  <p:cNvSpPr/>
                  <p:nvPr/>
                </p:nvSpPr>
                <p:spPr>
                  <a:xfrm><a:off x="520000" y="1460000"/><a:ext cx="${textWidthEmu}" cy="4800000"/></a:xfrm>
                </p:spPr>
                <p:txBody>
                  <a:bodyPr/>
                  <a:lstStyle/>
                  ${textParagraphs}
                </p:txBody>
              </p:sp>`
            : ''
        }`
      : `<!-- Hidden searchable title for importer -->
        <p:sp>
          <p:nvSpPr><p:cNvPr id="${100 + num}" name="Titel${num}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
          <p:spPr><a:xfrm><a:off x="200000" y="6400000"/><a:ext cx="11600000" cy="360000"/></a:xfrm></p:spPr>
          <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="1100"/><a:t>${escapeXml(
            sl.title
          )}</a:t></a:r></a:p></a:txBody>
        </p:sp>`;

    const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="F8FBFA"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      ${picXml}
      ${textShapesXml}
    </p:spTree>
  </p:cSld>
</p:sld>`;

    zip.file(`ppt/slides/slide${num}.xml`, slideXml);

    if (media) {
      const mediaFilename = `slide_${num}.${media.ext}`;
      zip.file(`ppt/media/${mediaFilename}`, media.bytes);
      zip.file(
        `ppt/slides/_rels/slide${num}.xml.rels`,
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdImg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mediaFilename}"/>
</Relationships>`
      );
    }
  }

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  ${slideContentTypes.join('\n  ')}
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
  );

  zip.file(
    'ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  data-subject="${escapeXml(subjectLabel)}"
  data-title="${escapeXml(unitTitle)}">
  <p:sldIdLst>
    ${presSlideIds.join('\n    ')}
  </p:sldIdLst>
  <p:sldSz cx="${SLIDE_CX_EMU}" cy="${SLIDE_CY_EMU}"/>
</p:presentation>`
  );

  zip.file(
    'ppt/_rels/presentation.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${presRels.join('\n  ')}
</Relationships>`
  );

  return zip.generateAsync({ type: 'uint8array' });
}

function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Canvas Export fehlgeschlagen.'));
      },
      mime,
      quality
    );
  });
}

export async function exportSingleSlidePng(
  slide: ResolvedPowerPointSlide,
  unitTitle: string,
  subjectLabel: string
): Promise<void> {
  const canvas = await renderResolvedSlideToCanvas(slide, unitTitle, subjectLabel);
  const blob = await canvasToBlob(canvas, 'image/png');
  const slug = sanitizeFileSlug(`${unitTitle}_folie_${slide.slideNumber}`);
  triggerBrowserDownload(blob, `${slug}.png`);
}

export async function exportSlidesAsZip(
  slides: readonly ResolvedPowerPointSlide[],
  unitTitle: string,
  subjectLabel: string,
  onProgress?: (cur: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  for (let i = 0; i < slides.length; i++) {
    const sl = slides[i];
    onProgress?.(i + 1, slides.length);
    const canvas = await renderResolvedSlideToCanvas(sl, unitTitle, subjectLabel);
    const blob = await canvasToBlob(canvas, 'image/png');
    const pad = String(sl.slideNumber).padStart(2, '0');
    zip.file(`Folie_${pad}_${sanitizeFileSlug(sl.title)}.png`, blob);
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerBrowserDownload(zipBlob, `${sanitizeFileSlug(unitTitle)}_folien.zip`);
}

export async function exportSlidesAsPptx(
  slides: readonly ResolvedPowerPointSlide[],
  unitTitle: string,
  subjectLabel: string,
  onProgress?: (cur: number, total: number) => void
): Promise<void> {
  const mediaMap = new Map<string, PptxMediaAsset>();
  for (let i = 0; i < slides.length; i++) {
    const sl = slides[i];
    onProgress?.(i + 1, slides.length);
    if (sl.imageUrl) {
      try {
        const res = await fetch(sl.imageUrl);
        if (res.ok) {
          const buf = new Uint8Array(await res.arrayBuffer());
          const lower = sl.imageUrl.toLowerCase();
          const isPng = lower.endsWith('.png');
          mediaMap.set(sl.id, {
            bytes: buf,
            ext: isPng ? 'png' : 'jpg',
            mime: isPng ? 'image/png' : 'image/jpeg',
          });
          continue;
        }
      } catch {
        // Fallback to rasterized canvas slide
      }
    }
    if (sl.kind === 'image') {
      const canvas = await renderResolvedSlideToCanvas(sl, unitTitle, subjectLabel);
      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.88);
      mediaMap.set(sl.id, {
        bytes: new Uint8Array(await blob.arrayBuffer()),
        ext: 'jpg',
        mime: 'image/jpeg',
      });
    }
  }

  const pptxBytes = await buildPptxArrayBuffer(slides, unitTitle, subjectLabel, mediaMap);
  const pptxCopy = new Uint8Array(pptxBytes);
  const blob = new Blob([pptxCopy], {
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  });
  triggerBrowserDownload(blob, `${sanitizeFileSlug(unitTitle)}.pptx`);
}
