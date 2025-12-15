/**
 * Storage Service
 * Upload và xóa ảnh trên Firebase Storage
 */

import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { getFirebaseStorage, getFirebaseAuth } from '@/lib/firebase';

interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Upload file lên Firebase Storage
 * @param file - File cần upload
 * @param folder - Thư mục lưu trữ (VD: 'menu/lunch/2')
 * @returns URL của file đã upload
 */
export async function uploadImage(file: File, folder: string): Promise<UploadResult> {
  try {
    const auth = getFirebaseAuth();
    if (!auth?.currentUser) {
      return { success: false, error: 'Bạn cần đăng nhập lại để upload ảnh' };
    }

    const storage = getFirebaseStorage();
    if (!storage) {
      return { success: false, error: 'Firebase Storage chưa được khởi tạo' };
    }

    // Generate unique filename
    const timestamp = Date.now();
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `${timestamp}.${extension}`;
    const storagePath = `${folder}/${filename}`;
    
    const storageRef = ref(storage, storagePath);

    // Upload
    await uploadBytes(storageRef, file);
    
    // Get download URL
    const url = await getDownloadURL(storageRef);

    return { success: true, url };
  } catch (error) {
    console.error('Upload error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Upload thất bại' 
    };
  }
}

/**
 * Xóa ảnh cũ từ Firebase Storage
 * @param imageUrl - URL đầy đủ của ảnh (từ getDownloadURL)
 */
export async function deleteImage(imageUrl: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!imageUrl) {
      return { success: true }; // Không có ảnh để xóa
    }

    const storage = getFirebaseStorage();
    if (!storage) {
      return { success: false, error: 'Firebase Storage chưa được khởi tạo' };
    }

    // Extract path from URL
    // URL format: https://firebasestorage.googleapis.com/v0/b/{bucket}/o/{encoded_path}?...
    // hoặc: https://storage.googleapis.com/...
    const pathMatch = imageUrl.match(/\/o\/(.+?)\?/);
    if (!pathMatch) {
      console.warn('Cannot extract path from URL:', imageUrl);
      return { success: true }; // Không thể parse, bỏ qua
    }

    const encodedPath = pathMatch[1];
    const decodedPath = decodeURIComponent(encodedPath);
    
    const storageRef = ref(storage, decodedPath);
    await deleteObject(storageRef);

    console.log('Deleted old image:', decodedPath);
    return { success: true };
  } catch (error) {
    // Nếu file không tồn tại, coi như thành công
    if (error instanceof Error && error.message.includes('object-not-found')) {
      console.log('Old image not found, skipping delete');
      return { success: true };
    }
    
    console.error('Delete error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Xóa ảnh thất bại' 
    };
  }
}

/**
 * Upload ảnh mới và xóa ảnh cũ (nếu có)
 * @param file - File mới cần upload
 * @param folder - Thư mục lưu trữ
 * @param oldImageUrl - URL ảnh cũ cần xóa (optional)
 */
export async function replaceImage(
  file: File,
  folder: string,
  oldImageUrl?: string | null
): Promise<UploadResult> {
  // 1. Upload ảnh mới trước
  const uploadResult = await uploadImage(file, folder);
  
  if (!uploadResult.success) {
    return uploadResult;
  }

  // 2. Xóa ảnh cũ sau khi upload thành công
  if (oldImageUrl) {
    const deleteResult = await deleteImage(oldImageUrl);
    if (!deleteResult.success) {
      console.warn('Failed to delete old image, but new image uploaded successfully');
      // Không return error vì ảnh mới đã upload thành công
    }
  }

  return uploadResult;
}
