"use client";

import { useEffect, useRef } from "react";
import {
  Play,
  Pause,
  Square,
  ZoomIn,
  ZoomOut,
  Printer,
  ArrowDown,
  ArrowRight,
  PenTool,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ControlPanelProps {
  isSpeaking: boolean;
  isPaused: boolean;
  voices?: SpeechSynthesisVoice[];
  selectedVoice?: SpeechSynthesisVoice | null;
  rate?: number;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onVoiceChange?: (voice: SpeechSynthesisVoice | null) => void;
  onRateChange?: (rate: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onPrint: () => void;
  onToggleVertical?: () => void;
  isVertical?: boolean;
  onToggleEditMode?: () => void;
  isEditMode?: boolean;
  primaryColor?: string;
  disabled?: boolean;
}

/**
 * 音声読み上げ操作、文字サイズ変更、印刷ボタンをまとめたツールバーコンポーネント
 * 
 * @param isSpeaking - 読み上げ中かどうか
 * @param isPaused - 一時停止中かどうか
 * @param voices - 利用可能な音声リスト
 * @param selectedVoice - 選択中の音声
 * @param rate - 読み上げ速度（0.5-2.0）
 * @param onPlay - 再生ボタンのクリックハンドラー
 * @param onPause - 一時停止ボタンのクリックハンドラー
 * @param onResume - 再開ボタンのクリックハンドラー
 * @param onStop - 停止ボタンのクリックハンドラー
 * @param onVoiceChange - 音声変更ハンドラー
 * @param onRateChange - 速度変更ハンドラー
 * @param onZoomIn - 拡大ボタンのクリックハンドラー
 * @param onZoomOut - 縮小ボタンのクリックハンドラー
 * @param onPrint - 印刷ボタンのクリックハンドラー
 * @param onToggleVertical - 縦書き/横書き切り替えボタンのクリックハンドラー
 * @param isVertical - 縦書きモードかどうか
 * @param onToggleEditMode - 原文編集モード切り替えボタンのクリックハンドラー
 * @param isEditMode - 原文編集モードかどうか
 * @param disabled - 操作を無効化するかどうか
 */
export function ControlPanel({
  isSpeaking,
  isPaused,
  voices = [],
  selectedVoice = null,
  rate = 1.0,
  onPlay,
  onPause,
  onResume,
  onStop,
  onVoiceChange,
  onRateChange,
  onZoomIn,
  onZoomOut,
  onPrint,
  onToggleVertical,
  isVertical = false,
  onToggleEditMode,
  isEditMode = false,
  primaryColor = "rgb(59, 130, 246)",
  disabled = false,
}: ControlPanelProps) {
  const sliderRef = useRef<HTMLInputElement>(null);
  const styleIdRef = useRef<string>(`rate-slider-style-${primaryColor.replace(/[^a-zA-Z0-9]/g, '-')}`);

  // スライダーのサムにテーマ色を適用
  useEffect(() => {
    // 既存のスタイルを削除
    const existingStyle = document.getElementById(styleIdRef.current);
    if (existingStyle) {
      existingStyle.remove();
    }

    // 新しいスタイルを追加
    const style = document.createElement("style");
    style.id = styleIdRef.current;
    style.textContent = `
      .rate-slider-thumb-${primaryColor.replace(/[^a-zA-Z0-9]/g, '-')}::-webkit-slider-thumb {
        background-color: ${primaryColor} !important;
      }
      .rate-slider-thumb-${primaryColor.replace(/[^a-zA-Z0-9]/g, '-')}::-moz-range-thumb {
        background-color: ${primaryColor} !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      const styleToRemove = document.getElementById(styleIdRef.current);
      if (styleToRemove) {
        styleToRemove.remove();
      }
    };
  }, [primaryColor]);

  const handlePrint = () => {
    window.print();
    onPrint();
  };

  return (
    <div className="print:hidden flex flex-col gap-4 p-4 bg-white border rounded-lg shadow-sm">
      {/* 音声設定セクション */}
      {(onVoiceChange || onRateChange) && (
        <div className="flex items-center gap-4 pb-2 border-b border-gray-200">
          {/* 声の選択 */}
          {onVoiceChange && voices.length > 0 && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 whitespace-nowrap">
                声:
              </label>
              <select
                value={selectedVoice ? selectedVoice.voiceURI : ""}
                onChange={(e) => {
                  const selectedVoiceURI = e.target.value;
                  const selected = voices.find(
                    (v) => v.voiceURI === selectedVoiceURI
                  );
                  onVoiceChange(selected || null);
                }}
                disabled={disabled}
                className={cn(
                  "px-3 py-1.5 text-sm border rounded-lg bg-white",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500",
                  "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                )}
              >
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 速さスライダー */}
          {onRateChange && (
            <div className="flex items-center gap-2 flex-1">
              <label className="text-sm text-gray-600 whitespace-nowrap">
                速さ:
              </label>
              <div className="flex-1 relative">
                <input
                  ref={sliderRef}
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={rate}
                  onChange={(e) => onRateChange(parseFloat(e.target.value))}
                  disabled={disabled}
                  className={cn(
                    "w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer",
                    `rate-slider-thumb-${primaryColor.replace(/[^a-zA-Z0-9]/g, '-')}`,
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer",
                    "[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-0"
                  )}
                />
              </div>
              <span className="text-sm text-gray-600 w-12 text-right">
                {rate.toFixed(1)}×
              </span>
            </div>
          )}
        </div>
      )}

      {/* メインコントロール */}
      <div className="flex items-center justify-between gap-4">
        {/* 左側: 音声操作 */}
        <div className="flex items-center gap-2">
          {/* 再生/一時停止/再開ボタン */}
          {!isSpeaking ? (
            <button
              onClick={onPlay}
              disabled={disabled}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
                "text-white",
                "disabled:bg-gray-300 disabled:cursor-not-allowed disabled:hover:bg-gray-300"
              )}
              style={{
                backgroundColor: disabled ? undefined : primaryColor,
              }}
              aria-label="再生"
            >
              <Play className="w-5 h-5" />
            </button>
          ) : isPaused ? (
            <button
              onClick={onResume}
              disabled={disabled}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
                "bg-green-500 text-white hover:bg-green-600",
                "disabled:bg-gray-300 disabled:cursor-not-allowed disabled:hover:bg-gray-300"
              )}
              aria-label="再開"
            >
              <Play className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={onPause}
              disabled={disabled}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
                "bg-yellow-500 text-white hover:bg-yellow-600",
                "disabled:bg-gray-300 disabled:cursor-not-allowed disabled:hover:bg-gray-300"
              )}
              aria-label="一時停止"
            >
              <Pause className="w-5 h-5" />
            </button>
          )}

          {/* 停止ボタン */}
          <button
            onClick={onStop}
            disabled={disabled || !isSpeaking}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
              "bg-red-500 text-white hover:bg-red-600",
              "disabled:bg-gray-300 disabled:cursor-not-allowed disabled:hover:bg-gray-300"
            )}
            aria-label="停止"
          >
            <Square className="w-5 h-5" />
          </button>
        </div>

        {/* 右側: 表示設定（ズーム/縦横切り替え/印刷） */}
        <div className="flex items-center gap-2">
          {/* ズームアウト */}
          <button
            onClick={onZoomOut}
            disabled={disabled}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
              "bg-gray-100 text-gray-700 hover:bg-gray-200",
              "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-100"
            )}
            aria-label="縮小"
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          {/* ズームイン */}
          <button
            onClick={onZoomIn}
            disabled={disabled}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
              "bg-gray-100 text-gray-700 hover:bg-gray-200",
              "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-100"
            )}
            aria-label="拡大"
          >
            <ZoomIn className="w-5 h-5" />
          </button>

          {/* 区切り線 */}
          <div className="w-px h-8 bg-gray-300" />

          {/* 縦書き/横書き切り替えボタン */}
          {onToggleVertical && (
            <button
              onClick={onToggleVertical}
              disabled={disabled}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
                isVertical
                  ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-100"
              )}
              aria-label={isVertical ? "横書きに切り替え" : "縦書きに切り替え"}
            >
              {isVertical ? (
                <ArrowRight className="w-5 h-5" />
              ) : (
                <ArrowDown className="w-5 h-5" />
              )}
            </button>
          )}

          {/* 区切り線 */}
          <div className="w-px h-8 bg-gray-300" />

          {/* 原文編集モード切り替えボタン */}
          {onToggleEditMode && (
            <button
              onClick={onToggleEditMode}
              disabled={disabled}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
                isEditMode
                  ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-100"
              )}
              aria-label={isEditMode ? "編集モードを終了" : "原文を編集"}
              title={isEditMode ? "編集モードを終了" : "原文を編集"}
            >
              <PenTool className="w-5 h-5" />
            </button>
          )}

          {/* 区切り線 */}
          {onToggleEditMode && <div className="w-px h-8 bg-gray-300" />}

          {/* 印刷ボタン */}
          <button
            onClick={handlePrint}
            disabled={disabled}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
              "bg-gray-100 text-gray-700 hover:bg-gray-200",
              "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-100"
            )}
            aria-label="印刷"
          >
            <Printer className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
