"use client";

import { X, FileText, PenTool, Printer, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * 使い方ガイドを表示するモーダルコンポーネント（Notion/Apple風ミニマルデザイン）
 * 
 * @param isOpen - モーダルが開いているかどうか
 * @param onClose - モーダルを閉じるコールバック関数
 */
export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* 背景オーバーレイ（すりガラス効果） */}
      <div
        className="fixed inset-0 bg-black/10 backdrop-blur-sm z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* モーダル本体 */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-modal-title"
      >
        <div
          className={cn(
            "bg-white rounded-2xl shadow-sm max-w-3xl w-full max-h-[90vh]",
            "overflow-y-auto border border-slate-100",
            "animate-in fade-in-0 zoom-in-95 duration-300"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* ヘッダー */}
          <div className="flex items-center justify-between p-8 pb-6">
            <div>
              <h2
                id="help-modal-title"
                className="text-3xl font-sans font-semibold text-slate-800 mb-2"
              >
                使い方ガイド
              </h2>
              <p className="text-slate-500 text-sm font-sans">
                はじめての方も安心。3ステップで簡単に使えます
              </p>
            </div>
            <button
              onClick={onClose}
              className={cn(
                "p-2 rounded-full transition-colors",
                "hover:bg-slate-100",
                "focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
              )}
              aria-label="閉じる"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          {/* コンテンツ */}
          <div className="px-8 pb-8 space-y-6">
            {/* セクション1: ファイルの読み込み */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <FileText className="w-6 h-6 text-slate-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                      Step 01
                    </span>
                    <h3 className="text-lg font-semibold text-slate-800 font-sans">
                      ファイルの読み込み
                    </h3>
                  </div>
                  <p className="text-slate-500 leading-relaxed text-base mb-2 font-sans">
                    PDF、テキスト、画像をドラッグ＆ドロップ。スマホで撮った写真もOK！
                  </p>
                  <p className="text-sm text-slate-400 font-sans">
                    対応形式: PDF (.pdf)、テキスト (.txt)、画像 (.png, .jpg, .jpeg)
                  </p>
                </div>
              </div>
            </div>

            {/* セクション2: ルビの修正 */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <PenTool className="w-6 h-6 text-slate-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                      Step 02
                    </span>
                    <h3 className="text-lg font-semibold text-slate-800 font-sans">
                      ルビの修正
                    </h3>
                  </div>
                  <p className="text-slate-500 leading-relaxed text-base mb-4 font-sans">
                    ルビをクリックして修正。原文ごと直したい時は「ペンマーク」ボタン。
                  </p>
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-700 mb-2 font-sans">
                          Tips: カスタムルビ記法
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed mb-2 font-sans">
                          「<code className="bg-white px-2 py-1 rounded text-slate-700 font-mono text-xs border border-slate-200">
                            [単語](よみ)
                          </code>」と書くと、好きなルビを強制指定できます。
                        </p>
                        <p className="text-xs text-slate-400 mt-2 font-sans">
                          例: <code className="bg-white px-2 py-1 rounded text-slate-700 font-mono text-xs border border-slate-200">
                            [燈炬殿](とうこでん)
                          </code>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* セクション3: 印刷 */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <Printer className="w-6 h-6 text-slate-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                      Step 03
                    </span>
                    <h3 className="text-lg font-semibold text-slate-800 font-sans">
                      印刷
                    </h3>
                  </div>
                  <p className="text-slate-500 leading-relaxed text-base mb-2 font-sans">
                    印刷ボタンを押すと、余計な表示が消えてプリント用に整形されます。
                  </p>
                  <p className="text-sm text-slate-400 font-sans">
                    ルビ付きテキストのみが全ページにわたって印刷されます。
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* フッター */}
          <div className="p-8 pt-6 border-t border-slate-100">
            <button
              onClick={onClose}
              className={cn(
                "w-full px-6 py-4 bg-slate-900 text-white rounded-xl",
                "hover:opacity-90 transition-opacity duration-200",
                "focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2",
                "text-base font-medium font-sans"
              )}
            >
              はじめる
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
