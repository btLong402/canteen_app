/**
 * ImageUploader Component
 * Preview ảnh trước, upload khi save (không upload ngay)
 */

'use client';

import { useState, useRef, ChangeEvent, useEffect, useImperativeHandle, forwardRef } from 'react';

export interface ImageUploaderRef {
  /** Lấy file đang pending (chưa upload) */
  getPendingFile: () => File | null;
  /** Lấy URL ảnh cũ (đã có trên storage) */
  getOldImageUrl: () => string | null;
  /** Kiểm tra có thay đổi ảnh không */
  hasChanges: () => boolean;
  /** Reset sau khi upload thành công */
  clearPendingFile: () => void;
}

interface ImageUploaderProps {
  currentImageUrl?: string;
  onFileSelect?: (file: File | null) => void;
}

export const ImageUploader = forwardRef<ImageUploaderRef, ImageUploaderProps>(
  function ImageUploader({ currentImageUrl, onFileSelect }, ref) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl || null);
    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const oldImageUrl = useRef<string | null>(currentImageUrl || null);

    // Update khi currentImageUrl thay đổi từ parent
    useEffect(() => {
      if (currentImageUrl !== oldImageUrl.current) {
        oldImageUrl.current = currentImageUrl || null;
        setPreviewUrl(currentImageUrl || null);
        setPendingFile(null);
      }
    }, [currentImageUrl]);

    // Expose methods to parent via ref
    useImperativeHandle(ref, () => ({
      getPendingFile: () => pendingFile,
      getOldImageUrl: () => oldImageUrl.current,
      hasChanges: () => pendingFile !== null,
      clearPendingFile: () => {
        setPendingFile(null);
        // Không reset previewUrl vì đã có URL mới từ upload
      },
    }));

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Vui lòng chọn file ảnh');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File ảnh không được quá 5MB');
        return;
      }

      setError(null);
      setPendingFile(file);

      // Tạo preview URL từ local file
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);

      onFileSelect?.(file);
    };

    const handleRemoveImage = () => {
      setPendingFile(null);
      setPreviewUrl(null);
      onFileSelect?.(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    const triggerFileInput = () => {
      fileInputRef.current?.click();
    };

    return (
      <div className="space-y-3">
        {/* Preview */}
        <div className="relative w-full h-40 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300">
          {previewUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              {/* Badge để biết là ảnh mới */}
              {pendingFile && (
                <span className="absolute top-2 left-2 bg-amber-500 text-white text-xs px-2 py-1 rounded">
                  Ảnh mới (chưa lưu)
                </span>
              )}
              {/* Remove button */}
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                title="Xóa ảnh"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </>
          ) : (
            <div 
              onClick={triggerFileInput}
              className="flex flex-col items-center justify-center h-full text-gray-400 cursor-pointer hover:text-gray-500 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-10 h-10 mb-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5-7l-3 3.72L9 13l-3 4h12l-4-5z" />
              </svg>
              <span className="text-sm">Click để chọn ảnh</span>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Change button (when already has image) */}
        {previewUrl && (
          <button
            type="button"
            onClick={triggerFileInput}
            className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-lg transition-colors"
          >
            📷 Đổi ảnh khác
          </button>
        )}

        {/* Error Message */}
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </div>
    );
  }
);

export default ImageUploader;
