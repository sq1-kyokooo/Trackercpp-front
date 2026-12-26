// Browsers give localStorage about 5 million characters for everything, matches included. Uploaded
// images are therefore reduced until they fit in the length each caller allows.

export async function openImageFile(oFile: File): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(oFile);
  } catch {
    return null; // Not an image, or a format this browser cannot read
  }
}

// Never enlarges: a small image keeps its own size.
export function drawImageOnCanvas(oImage: ImageBitmap, nLongestSide: number): HTMLCanvasElement {
  const nScale = Math.min(1, nLongestSide / Math.max(oImage.width, oImage.height));
  const elCanvas = document.createElement('canvas');
  elCanvas.width = Math.max(1, Math.round(oImage.width * nScale));
  elCanvas.height = Math.max(1, Math.round(oImage.height * nScale));
  const oContext = elCanvas.getContext('2d')!;
  oContext.imageSmoothingQuality = 'high';
  oContext.drawImage(oImage, 0, 0, elCanvas.width, elCanvas.height);
  return elCanvas;
}

export function convertDataUrlToBlob(tDataUrl: string): Blob {
  const [tHeader, tBase64] = tDataUrl.split(',');
  const aBytes = Uint8Array.from(atob(tBase64), (tCharacter) => tCharacter.charCodeAt(0));
  return new Blob([aBytes], { type: tHeader.slice('data:'.length, tHeader.indexOf(';')) });
}
