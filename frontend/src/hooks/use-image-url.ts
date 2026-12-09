"use client";

import { useEffect, useState } from "react";

export function useImageUrl(file?: File, currentUrl?: string | null) {
  const [preview, setPreview] = useState<{ file: File; url: string }>();

  useEffect(() => {
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview({ file, url: reader.result as string });
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  const fileUrl = preview?.file === file ? preview?.url : undefined;
  return fileUrl ?? currentUrl;
}
