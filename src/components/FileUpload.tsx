"use client";

import { useCallback, useState, DragEvent, ChangeEvent } from "react";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number; // in MB
}

export function FileUpload({
  onFileSelect,
  accept = "video/*",
  maxSize = 100,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback(
    (file: File): boolean => {
      setError(null);

      if (!file.type.startsWith("video/")) {
        setError("Please upload a video file");
        return false;
      }

      const sizeMB = file.size / (1024 * 1024);
      if (sizeMB > maxSize) {
        setError(`File size must be less than ${maxSize}MB`);
        return false;
      }

      return true;
    },
    [maxSize]
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        if (validateFile(file)) {
          onFileSelect(file);
        }
      }
    },
    [onFileSelect, validateFile]
  );

  const handleFileInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (validateFile(file)) {
          onFileSelect(file);
        }
      }
    },
    [onFileSelect, validateFile]
  );

  return (
    <div className='w-full'>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`drop-zone relative rounded-2xl p-12 text-center cursor-pointer transition-all duration-300
          ${isDragging ? "drag-over" : ""}
          bg-surface hover:bg-surface-hover
        `}>
        <input
          type='file'
          accept={accept}
          onChange={handleFileInput}
          className='absolute inset-0 w-full h-full opacity-0 cursor-pointer'
          id='file-upload'
        />

        <div className='flex flex-col items-center gap-4'>
          {/* Upload icon */}
          <div
            className={`p-4 rounded-full bg-primary/10 transition-transform duration-300 ${
              isDragging ? "scale-110" : ""
            }`}>
            <svg
              className='w-12 h-12 text-primary'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
              strokeWidth={1.5}>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5'
              />
            </svg>
          </div>

          <div>
            <p className='text-lg font-semibold text-foreground'>
              {isDragging ? "Drop your video here" : "Drag & drop your video"}
            </p>
            <p className='mt-1 text-sm text-text-muted'>
              or <span className='text-primary hover:underline'>browse files</span>
            </p>
          </div>

          <p className='text-xs text-text-muted'>
            Supports MP4, WebM, AVI, MOV • Max {maxSize}MB
          </p>
        </div>
      </div>

      {error && (
        <div className='mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20'>
          <p className='text-sm text-red-500 flex items-center gap-2'>
            <svg
              className='w-4 h-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
