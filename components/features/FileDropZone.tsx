"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Loader2 } from "lucide-react";
import { YommyLogo } from "./YommyLogo";
import { cn } from "@/lib/utils";

interface FileDropZoneProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
  theme?: "default" | "vitamin" | "berry" | "mint";
}

/**
 * PDFとテキストファイルを受け付けるドロップゾーンコンポーネント
 * 
 * @param onFileSelect - ファイルが選択されたときに呼ばれるコールバック
 * @param isLoading - 読み込み中かどうか
 */
export function FileDropZone({
  onFileSelect,
  isLoading = false,
  theme = "vitamin",
}: FileDropZoneProps) {
  const getThemeColor = () => {
    switch (theme) {
      case "vitamin":
        return "#FF9F43";
      case "berry":
        return "#FF6B6B";
      case "mint":
        return "#1DD1A1";
      default:
        return "#3B82F6";
    }
  };

  const themeColor = getThemeColor();
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/jpg": [".jpg"],
    },
    multiple: false,
    disabled: isLoading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative flex flex-col items-center justify-center w-full h-64 p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
        "hover:border-gray-400 hover:bg-gray-50",
        isDragActive && "border-blue-500 bg-blue-50",
        isLoading && "opacity-50 cursor-not-allowed"
      )}
    >
      <input {...getInputProps()} />
      
      {isLoading ? (
        <>
          <YommyLogo theme={theme} size="lg" animate={true} />
          <p 
            className="text-xl font-bold mt-4"
            style={{ color: themeColor }}
          >
            MOGU MOGU...
          </p>
          <p className="text-sm text-gray-500 mt-2">
            漢字を噛み砕いています...
          </p>
        </>
      ) : (
        <>
          <YommyLogo theme={theme} size="md" animate={false} />
          
          <p 
            className="text-lg font-bold mt-4 mb-2"
            style={{ color: themeColor }}
          >
            {isDragActive
              ? "Yommy、ご飯だよ！"
              : "Yommyにご飯をあげる"}
          </p>
          
          <p className="text-sm text-gray-600 mb-2">
            {isDragActive
              ? "ここにファイルをドロップ"
              : "ファイルをドラッグ&ドロップ"}
          </p>
          
          <p className="text-xs text-gray-500">
            またはクリックしてファイルを選択
          </p>
          
          <p className="text-xs text-gray-400 mt-2">
            PDF (.pdf)、テキスト (.txt)、画像 (.png, .jpg, .jpeg) ファイルに対応
          </p>
        </>
      )}
    </div>
  );
}
