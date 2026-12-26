import { drawImageOnCanvas, openImageFile } from '../Image_Upload/read-image-file';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import { FrameMeasures, measureFrame } from './measure-frame';

const LONGEST_SIDES_TO_TRY = [1200, 900, 600, 400, 250];
const MAXIMUM_DATA_URL_LENGTH = 600_000;

export interface PanelFrame {
  imageDataUrl: string;
  measures: FrameMeasures;
}

// Returns the frame ready to be saved, or the reason why the file cannot be used.
export async function readFrameFile(oFile: File): Promise<PanelFrame | TranslatableText> {
  if (oFile.type !== 'image/png') return ({ panelFrame }) => panelFrame.notPng;
  const oImage = await openImageFile(oFile);
  if (oImage === null) return ({ errors }) => errors.unreadableImage;

  for (const nLongestSide of LONGEST_SIDES_TO_TRY) {
    const elCanvas = drawImageOnCanvas(oImage, nLongestSide);
    const { width, height } = elCanvas;
    const oContext = elCanvas.getContext('2d')!;
    const oReading = measureFrame(oContext.getImageData(0, 0, width, height).data, width, height);
    if (oReading.problem !== null) {
      const tProblem = oReading.problem;
      return ({ panelFrame }) => panelFrame[tProblem];
    }
    const { box, measures } = oReading;
    const oDrawnPart = oContext.getImageData(box.x, box.y, box.width, box.height);
    elCanvas.width = box.width;
    elCanvas.height = box.height;
    oContext.putImageData(oDrawnPart, 0, 0);
    const imageDataUrl = elCanvas.toDataURL('image/png');
    if (imageDataUrl.length <= MAXIMUM_DATA_URL_LENGTH) return { imageDataUrl, measures };
  }
  return ({ errors }) => errors.imageTooLarge;
}
