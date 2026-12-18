import type { MitschriftImageLayer, MitschriftPage, WorksheetTextBox } from '../types';
import { compressImageFile } from './imageCompress';
import { computeDroppedImageBox } from './imageLayerTransform';
import { BLUEPRINT_LIMITS } from './validation';

export interface ClipboardPastePayload {
  kind: 'image' | 'text';
  imageFile?: File;
  text?: string;
}

export function extractClipboardPastePayload(
  data: DataTransfer | null | undefined
): ClipboardPastePayload | null {
  if (!data) return null;

  const items = data.items ? Array.from(data.items) : [];
  for (const item of items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        return { kind: 'image', imageFile: file };
      }
    }
  }

  const files = data.files ? Array.from(data.files) : [];
  const imageFile = files.find((f) => f.type.startsWith('image/'));
  if (imageFile) {
    return { kind: 'image', imageFile };
  }

  const text = data.getData('text/plain')?.trim();
  if (text) {
    return { kind: 'text', text };
  }

  return null;
}

export async function pastePayloadIntoMitschriftPage(input: {
  payload: ClipboardPastePayload;
  page: MitschriftPage;
  penColor: string;
}): Promise<{
  imageLayer?: MitschriftImageLayer;
  textBox?: WorksheetTextBox;
}> {
  if (input.payload.kind === 'image' && input.payload.imageFile) {
    if (input.page.images.length >= BLUEPRINT_LIMITS.NOTE_IMAGES_MAX) {
      throw new Error(
        `Maximal ${BLUEPRINT_LIMITS.NOTE_IMAGES_MAX} Bilder pro Tafelbild-Seite möglich.`
      );
    }
    const dataUrl = await compressImageFile(
      input.payload.imageFile,
      BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
    );
    const box = computeDroppedImageBox(
      null,
      null,
      1.35,
      input.page.images.length,
      input.page.aspectRatio
    );
    return {
      imageLayer: {
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...box,
        dataUrl,
      },
    };
  }

  if (input.payload.kind === 'text' && input.payload.text) {
    if (input.page.textBoxes.length >= BLUEPRINT_LIMITS.NOTE_TEXTBOXES_MAX) {
      throw new Error('Maximale Anzahl an Textfeldern auf dieser Seite erreicht.');
    }
    const offset = (input.page.textBoxes.length % 5) * 0.06;
    return {
      textBox: {
        id: `tb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: 0.08,
        y: Math.min(0.84, 0.12 + offset),
        text: input.payload.text.slice(0, 600),
        color: input.penColor || '#0b2545',
        fontSizeRatio: 0.019,
      },
    };
  }

  return {};
}
