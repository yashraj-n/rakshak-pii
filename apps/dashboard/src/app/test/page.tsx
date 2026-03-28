'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export default function TestPage() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const setImageFromFile = useCallback((file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      return url;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      setImageFromFile(file);
    },
    [setImageFromFile],
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-[640px] space-y-8">
        <div>
          <label
            htmlFor="text"
            className="block text-base font-semibold text-gray-700 mb-3"
          >
            Text
          </label>

          <textarea
            id="text"
            rows={10}
            placeholder="Enter something..."
            className="w-full px-4 py-3 rounded-2xl border border-gray-300
                       focus:outline-none focus:ring-2 focus:ring-blue-500
                       focus:border-blue-500 transition-all duration-200
                       text-lg text-gray-800 placeholder-gray-400 resize-none"
          />
        </div>

        <div>
          <p className="block text-base font-semibold text-gray-700 mb-3">
            Image
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-hidden
            onChange={(e) => {
              setImageFromFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            className={[
              'rounded-2xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-colors',
              isDragging
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100',
            ].join(' ')}
          >
            <p className="pointer-events-none text-gray-700 font-medium">
              Drag and drop an image here
            </p>
            <p className="pointer-events-none text-sm text-gray-500 mt-2">
              or click to choose a file
            </p>
          </div>

          {previewUrl ? (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-600 mb-2">Preview</p>
              <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Dropped image preview"
                  className="max-h-[360px] w-full object-contain"
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
