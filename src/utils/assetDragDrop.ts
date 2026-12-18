import type { ResolvedPowerPointSlide } from './unitSlides';

export const DRAG_ASSET_MIME = 'application/x-3bt1-asset';

export interface MitschriftDraggedAsset {
  kind: 'image' | 'slide';
  title: string;
  imageUrl?: string;
  slide?: ResolvedPowerPointSlide;
  unitTitle?: string;
  subjectLabel?: string;
}

export function serializeDraggedAsset(asset: MitschriftDraggedAsset): string {
  return JSON.stringify(asset);
}

export function parseDraggedAsset(dataTransfer: DataTransfer | null | undefined): MitschriftDraggedAsset | null {
  if (!dataTransfer) return null;
  const rawCustom = dataTransfer.getData(DRAG_ASSET_MIME);
  if (rawCustom) {
    try {
      const parsed = JSON.parse(rawCustom) as MitschriftDraggedAsset;
      if (parsed && (parsed.kind === 'image' || parsed.kind === 'slide') && typeof parsed.title === 'string') {
        return parsed;
      }
    } catch {
      // Ignore malformed drag payload
    }
  }
  const uriList = dataTransfer.getData('text/uri-list') || dataTransfer.getData('text/plain');
  if (uriList && (/^https?:\/\//i.test(uriList) || uriList.startsWith('/') || uriList.startsWith('data:image/'))) {
    return {
      kind: 'image',
      title: 'Eingefügtes Bild',
      imageUrl: uriList.trim(),
    };
  }
  return null;
}

export function attachDraggedAssetToEvent(
  e: { dataTransfer: DataTransfer },
  asset: MitschriftDraggedAsset
): void {
  const payload = serializeDraggedAsset(asset);
  e.dataTransfer.effectAllowed = 'copy';
  e.dataTransfer.setData(DRAG_ASSET_MIME, payload);
  e.dataTransfer.setData('text/plain', asset.imageUrl || asset.title);
}
