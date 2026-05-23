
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
 * Highly compatible, memory-safe, and yields to the main thread to prevent mobile lag.
 * Implements an automatic high-speed retry strategy to overcome GPU/Thread initialization latency on mobile devices.
 */
export const convertFileToWebP = async (
  file: File,
  options: ConversionOptions
): Promise<{ blob: Blob; width: number; height: number }> => {
  
  // Inner helper to execute the core conversion logic with custom yield timing
  const executeConversion = async (retryCount = 0): Promise<{ blob: Blob; width: number; height: number }> => {
    let workingFile: File | Blob = file;

    // 1. Yield to the main thread (allows browser GC, font load, and GPU initialization to breathe)
    // Give slightly longer breathing room on retry to ensure mobile hardware warming up is complete
    const yieldTime = retryCount > 0 ? 150 : 80;
    await new Promise((resolve) => setTimeout(resolve, yieldTime));

    // 2. Check if the file is HEIC/HEIF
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
        throw new Error('HEIC 이미지 디코딩에 실패했습니다. (손상된 파일이거나 변환 지연)');
      }
    }

    // 3. 100% compatible FileReader base64 strategy
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Safe check for image dimension load errors using naturalWidth/naturalHeight
          const width = img.naturalWidth || img.width;
          const height = img.naturalHeight || img.height;

          if (width === 0 || height === 0) {
            reject(new Error('이미지 해상도 정보를 파악할 수 없습니다.'));
            return;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            reject(new Error('캔버스 2D 컨텍스트 생성에 실패했습니다.'));
            return;
          }

          ctx.drawImage(img, 0, 0);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve({
                  blob,
                  width,
                  height,
                });
              } else {
                reject(new Error('WebP 변환 압축에 실패했습니다. (브라우저 메모리 부족)'));
              }
            },
            'image/webp',
            options.quality
          );
        };
        
        img.onerror = () => reject(new Error('이미지 디코딩 로드에 실패했습니다. (손상된 리소스)'));
        img.src = e.target?.result as string;
      };
      
      reader.onerror = () => reject(new Error('파일 데이터 리딩에 실패했습니다.'));
      reader.readAsDataURL(workingFile);
    });
  };

  // Execute with up to 1 automatic high-speed retry to transparently resolve mobile GPU/thread lag
  try {
    return await executeConversion(0);
  } catch (firstError) {
    console.warn('First conversion attempt failed. Retrying transparently with warm-up buffer...', firstError);
    try {
      return await executeConversion(1); // Auto-retry with increased 150ms yielding buffer
    } catch (secondError) {
      // Propagate original/refined error if the second attempt fails as well
      throw secondError;
    }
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
