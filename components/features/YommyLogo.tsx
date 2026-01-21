"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface YommyLogoProps {
  theme?: "default" | "vitamin" | "berry" | "mint";
  size?: "sm" | "md" | "lg";
  className?: string;
  animate?: boolean;
}

/**
 * Yommyロゴ・キャラクターコンポーネント
 * 「モチ・モンスター」デザイン - ムーミンやベイマックスのような白くて丸い生き物
 * 
 * @param theme - テーマ（default/vitamin/berry/mint）- 現在は画像ベースのため未使用だが、将来の拡張のために保持
 * @param size - サイズ（sm/md/lg）
 * @param className - 追加のCSSクラス
 * @param animate - アニメーションを有効にするかどうか
 */
export function YommyLogo({ theme = "default", size = "md", className, animate = false }: YommyLogoProps) {
  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  return (
    <div className={cn(
      "relative inline-flex items-center justify-center", 
      sizeClasses[size], 
      animate && "yommy-animate",
      className
    )}>
      <Image
        src="/yommy-icon-v2.png"
        alt="Yommy - 漢字を食べる相棒"
        width={120}
        height={120}
        className="w-full h-full object-contain"
        style={{ 
          imageRendering: "auto",
          mixBlendMode: "normal"
        }}
        priority
        unoptimized={false}
      />
    </div>
  );
}
