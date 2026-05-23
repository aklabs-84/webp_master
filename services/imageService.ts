
import { ConversionOptions } from '../types';

/**
 * Converts a HEIC file to JPEG Blob using dynamic import of heic2any.
 */
export const convertHeicToJpeg = async (file: File): Promise<Blob> => {
  // Dynamically import heic2any to avoid increasing initial bundle size for non-HEIC users
  const heic2any = (await import('heic2any')).default;
  const converted = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.8,
  });
  return Array.isArray(converted) ? converted[0] : converted;
};

/**
 * Converts a file to WebP format in the browser.
 */
export const convertFileToWebP = async (
  file: File,
  options: ConversionOptions
): Promise<{ blob: Blob; width: number; height: number }> => {
  let workingFile: File | Blob = file;

  // 1. Check if the file is HEIC/HEIF
  const isHeic = 
    file.name.toLowerCase().endsWith('.heic') || 
    file.name.toLowerCase().endsWith('.heif') || 
    file.type === 'image/heic' || 
    file.type === 'image/heif';

  if (isHeic) {
    try {
      workingFile = await convertHeicToJpeg(file);
    } catch (error) {
      console.error('HEIC to JPEG conversion failed:', error);
      throw new Error('HEIC 이미지 변환 중 오류가 발생했습니다.');
    }
  }

  return new Promise((resolve, reject) => {
    // 2. Use URL.createObjectURL for memory-efficient loading instead of FileReader.readAsDataURL
    const objectUrl = URL.createObjectURL(workingFile);
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Canvas context could not be created'));
        return;
      }

      ctx.drawImage(img, 0, 0);
      
      canvas.toBlob(
        (blob) => {
          // Immediately revoke the object URL to free browser memory
          URL.revokeObjectURL(objectUrl);
          
          if (blob) {
            resolve({
              blob,
              width: img.width,
              height: img.height,
            });
          } else {
            reject(new Error('Conversion to WebP failed'));
          }
        },
        'image/webp',
        options.quality
      );
    };

    img.onerror = () => {
      // Immediately revoke on error as well
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image loading failed'));
    };

    img.src = objectUrl;
  });
};

/**
 * Utility to format byte sizes.
 */
export const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};
