
import { ConversionOptions } from '../types';

/**
 * Converts a HEIC file to JPEG Blob using dynamic import of heic2any with export fallback safety.
 */
export const convertHeicToJpeg = async (file: File): Promise<Blob> => {
  // Dynamically import heic2any to avoid increasing initial bundle size for non-HEIC users
  const heicModule = await import('heic2any');
  const heic2any = heicModule.default || heicModule;
  const converted = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.8,
  });
  return Array.isArray(converted) ? converted[0] : converted;
};

/**
 * Converts a file to WebP format in the browser.
 * Uses a double-safety fallback strategy: tries memory-efficient URL.createObjectURL first,
 * and falls back to FileReader.readAsDataURL under strict CSP/sandboxed webview constraints.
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

  // Core canvas rendering helper
  const loadImageAndConvertToWebP = (imageSrc: string): Promise<{ blob: Blob; width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Canvas context could not be created'));
          return;
        }

        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob(
          (blob) => {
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
      img.onerror = () => reject(new Error('Image loading failed'));
      img.src = imageSrc;
    });
  };

  // Try 1st line of defense: URL.createObjectURL (High Performance & Low Memory)
  const objectUrl = URL.createObjectURL(workingFile);
  try {
    const result = await loadImageAndConvertToWebP(objectUrl);
    URL.revokeObjectURL(objectUrl);
    return result;
  } catch (urlError) {
    // Immediately clean up the metadata URL
    URL.revokeObjectURL(objectUrl);
    console.warn('URL.createObjectURL failed, trying 2nd line of defense (FileReader fallback):', urlError);

    // Try 2nd line of defense: FileReader.readAsDataURL (100% Compatibility Fallback)
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const dataUrl = e.target?.result as string;
          const result = await loadImageAndConvertToWebP(dataUrl);
          resolve(result);
        } catch (readerError) {
          reject(readerError);
        }
      };
      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsDataURL(workingFile);
    });
  }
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
