import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { parsePptxPresentation } from './pptxImporter';

async function buildMockPptxBuffer(): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>`
  );

  zip.file(
    'ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
    <p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <p:sldIdLst>
        <p:sldId id="256" r:id="rId2"/>
        <p:sldId id="257" r:id="rId1"/>
      </p:sldIdLst>
      <p:sldSz cx="12192000" cy="6858000"/>
    </p:presentation>`
  );

  zip.file(
    'ppt/_rels/presentation.xml.rels',
    `<?xml version="1.0" encoding="UTF-8"?>
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Type="slide" Target="slides/slide2.xml"/>
      <Relationship Id="rId2" Type="slide" Target="slides/slide1.xml"/>
    </Relationships>`
  );

  zip.file(
    'ppt/slides/slide1.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
    <p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <p:cSld>
        <p:bg><p:bgPr><a:solidFill><a:srgbClr val="0B2545"/></a:solidFill></p:bgPr></p:bg>
        <p:spTree>
          <p:sp>
            <p:spPr><a:xfrm><a:off x="609600" y="342900"/><a:ext cx="10972800" cy="1000000"/></a:xfrm></p:spPr>
            <p:txBody>
              <a:p><a:r><a:rPr sz="3200" b="1"/><a:t>Zellaufbau &amp; Organellen</a:t></a:r></a:p>
            </p:txBody>
          </p:sp>
          <p:pic>
            <p:blipFill><a:blip r:embed="rIdImg1"/></p:blipFill>
            <p:spPr><a:xfrm><a:off x="609600" y="1800000"/><a:ext cx="6096000" cy="3429000"/></a:xfrm></p:spPr>
          </p:pic>
        </p:spTree>
      </p:cSld>
    </p:sld>`
  );

  zip.file(
    'ppt/slides/_rels/slide1.xml.rels',
    `<?xml version="1.0" encoding="UTF-8"?>
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rIdImg1" Type="image" Target="../media/diagram1.png"/>
    </Relationships>`
  );

  // Tiny valid 1x1 PNG pixel
  const tinyPngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  zip.file('ppt/media/diagram1.png', tinyPngBase64, { base64: true });

  zip.file(
    'ppt/slides/slide2.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
    <p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
      <p:cSld>
        <p:spTree>
          <p:sp>
            <p:spPr><a:xfrm><a:off x="609600" y="342900"/><a:ext cx="10000000" cy="1200000"/></a:xfrm></p:spPr>
            <p:txBody>
              <a:p><a:r><a:t>Mitochondrien = Kraftwerk</a:t></a:r></a:p>
            </p:txBody>
          </p:sp>
        </p:spTree>
      </p:cSld>
    </p:sld>`
  );

  return zip.generateAsync({ type: 'uint8array' });
}

describe('pptxImporter (PowerPoint archive XML & media parsing)', () => {
  it('resolves presentation slide order, dimensions, text entities, background colors, and media images', async () => {
    const buffer = await buildMockPptxBuffer();
    const deck = await parsePptxPresentation(buffer);

    assert.ok(Math.abs(deck.aspectRatio - 16 / 9) < 0.01);
    assert.equal(deck.slides.length, 2);

    const s1 = deck.slides[0];
    assert.equal(s1.slideNumber, 1);
    assert.equal(s1.backgroundColor, '#0B2545');
    assert.equal(s1.title, 'Zellaufbau & Organellen');
    assert.equal(s1.textBlocks[0].bold, true);
    assert.equal(s1.textBlocks[0].fontSizePt, 32);
    assert.equal(s1.images.length, 1);
    assert.ok(s1.images[0].dataUrl.startsWith('data:image/png;base64,'));

    const s2 = deck.slides[1];
    assert.equal(s2.slideNumber, 2);
    assert.equal(s2.title, 'Mitochondrien = Kraftwerk');
    assert.equal(s2.backgroundColor, '#ffffff');
  });
});
