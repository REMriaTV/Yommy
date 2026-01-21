"use client";

import { YommyLogo } from "./YommyLogo";
import { cn } from "@/lib/utils";

interface YommyLoadingProps {
  theme?: "default" | "vitamin" | "berry" | "mint";
  message?: string;
  progress?: number;
}

/**
 * Yommyのローディング画面コンポーネント
 * 「MOGU MOGU...（モグモグ）」アニメーション付き
 * 
 * @param theme - テーマ（default/vitamin/berry/mint）
 * @param message - カスタムメッセージ（デフォルト: "MOGU MOGU..."）
 * @param progress - 進捗率（0-100、オプション）
 */
export function YommyLoading({ 
  theme = "berry", 
  message = "MOGU MOGU...",
  progress 
}: YommyLoadingProps) {
  // Berryテーマ固定
  const berryColor = "#FDA4AF"; // サーモンピンク（メイン）
  
  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      {/* Yommyロゴ（大きく、アニメーション付き） */}
      <div className="mb-6">
        <YommyLogo theme="berry" size="lg" animate={true} />
      </div>
      
      {/* メッセージ */}
      <div className="text-center mb-4">
        <p 
          className="text-2xl font-bold mb-2"
          style={{ color: berryColor }}
        >
          {message}
        </p>
        <p className="text-sm text-gray-500">
          漢字を噛み砕いています...
        </p>
      </div>
      
      {/* 進捗バー（オプション） */}
      {progress !== undefined && (
        <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-300 rounded-full"
            style={{
              width: `${progress}%`,
              backgroundColor: berryColor
            }}
          />
        </div>
      )}
      
    </div>
  );
}
