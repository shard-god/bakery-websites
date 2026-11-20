import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './config';

export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
}

/**
 * Uploads a dessert photo to Firebase Storage with size and MIME type checks.
 * In Setup / Demo Mode, reads file as an Object URL.
 */
export async function uploadDessertImage(file: File): Promise<UploadResult> {
  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error('Invalid file type: Please upload an image file (PNG, JPG, WebP).');
  }

  // Validate file size (max 5 MB)
  const MAX_SIZE_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error('Image too large: Please upload an image under 5MB.');
  }

  // Sanitize filename
  const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const uniqueFileName = `${Date.now()}_${cleanName}`;

  if (isFirebaseConfigured() && storage) {
    try {
      const storageRef = ref(storage, `desserts/${uniqueFileName}`);
      const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type,
      });
      const downloadUrl = await getDownloadURL(snapshot.ref);
      return {
        url: downloadUrl,
        fileName: uniqueFileName,
        size: file.size,
      };
    } catch (err: any) {
      console.error('Firebase Storage upload failed:', err);
      throw new Error(`Upload failed: ${err.message || 'Please check Firebase Storage permissions.'}`);
    }
  }

  // Setup / Demo Mode fallback: Generate local object URL or Data URL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        url: reader.result as string,
        fileName: uniqueFileName,
        size: file.size,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.readAsDataURL(file);
  });
}
