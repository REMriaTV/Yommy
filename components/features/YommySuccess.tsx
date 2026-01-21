"use client";

import { YommyLogo } from "./YommyLogo";
import { cn } from "@/lib/utils";

interface YommySuccessProps {
  theme?: "default" | "vitamin" | "berry" | "mint";
  message?: string;
}

/**
 * Yommyの処理完了画面コンポーネント
 * 「Yummy!（ごちそうさま！）」メッセージ付き
 * 
 * @param theme - テーマ（default/vitamin/berry/mint）
 * @param message - カスタムメッセージ（デフォルト: "Yummy!"）
 */
export function YommySuccess({ 
  theme = "berry", 
  message = "Yummy!"
}: YommySuccessProps) {
  // Berryテーマ固定
  const berryColor = "#FDA4AF"; // サーモンピンク（メイン）
  
  return (
    <div className="flex flex-col items-center justify-center p-4">
      {/* Yommyロゴ（小さめ、成功アニメーション付き） */}
      <div className="mb-3 yommy-success-animate">
        <YommyLogo theme="berry" size="md" animate={false} />
      </div>
      
      {/* メッセージ */}
      <div className="text-center">
        <p 
          className="text-xl font-bold"
          style={{ color: berryColor }}
        >
          {message}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          ごちそうさま！
        </p>
      </div>
      
    </div>
  );
}
