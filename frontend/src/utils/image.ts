/**
 * Center-crop any video frame or HTMLImageElement to a 1024x1024 JPEG Blob
 * so webcam captures and uploaded photos always match aspect ratio.
 */
export async function normalizeTo1024Jpeg(
  source: HTMLVideoElement | HTMLImageElement,
  mirrorHorizontally = false,
): Promise<Blob> {
  const targetSize = 1024;
  const srcWidth =
    source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const srcHeight =
    source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;

  if (!srcWidth || !srcHeight) {
    throw new Error('Image source has zero dimensions.');
  }

  const cropSize = Math.min(srcWidth, srcHeight);
  const sx = (srcWidth - cropSize) / 2;
  const sy = (srcHeight - cropSize) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetSize, targetSize);

  ctx.save();
  if (mirrorHorizontally) {
    ctx.translate(targetSize, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, sx, sy, cropSize, cropSize, 0, 0, targetSize, targetSize);
  ctx.restore();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode normalized JPEG.'));
        }
      },
      'image/jpeg',
      0.92,
    );
  });
}

export function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

export function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load caricature image.'));
    img.src = src;
  });
}
