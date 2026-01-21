"use client";

import { useState, useRef, useEffect } from "react";
import type { IpadicFeatures } from "kuromoji";
import { cn } from "@/lib/utils";

interface RubyTextDisplayProps {
  tokens: IpadicFeatures[];
  fontSize?: string;
  isVertical?: boolean;
  onUpdateReading?: (index: number, newReading: string) => void;
}

/**
 * カタカナをひらがなに変換するヘルパー関数
 * Unicode値の差分（-96）を使用して変換
 * 
 * @param str - カタカナ文字列
 * @returns ひらがなに変換された文字列
 */
function katakanaToHiragana(str: string): string {
  return str.replace(/[\u30A1-\u30F6]/g, (char) => {
    // カタカナ（\u30A1-\u30F6）をひらがな（\u3041-\u3096）に変換
    return String.fromCharCode(char.charCodeAt(0) - 96);
  });
}

/**
 * 文字列に漢字が含まれているかチェックする関数
 * 
 * @param str - チェック対象の文字列
 * @returns 漢字が含まれている場合 true
 */
function containsKanji(str: string): boolean {
  // 漢字のUnicode範囲: \u4e00-\u9faf
  return /[\u4e00-\u9faf]/.test(str);
}

/**
 * ひらがなをカタカナに変換するヘルパー関数
 * 
 * @param str - ひらがな文字列
 * @returns カタカナに変換された文字列
 */
function hiraganaToKatakana(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (char) => {
    // ひらがな（\u3041-\u3096）をカタカナ（\u30A1-\u30F6）に変換
    return String.fromCharCode(char.charCodeAt(0) + 96);
  });
}

/**
 * 送り仮名を分離する関数
 * surface_formとreadingを末尾から比較して、送り仮名部分を分離します
 * 
 * @param surfaceForm - 表記（例: "生まれる"）
 * @param reading - 読み（カタカナ、例: "ウマレル"）
 * @returns { kanjiPart: string, readingPart: string, okurigana: string } | null
 * 
 * @example
 * separateOkurigana("生まれる", "ウマレル")
 * // => { kanjiPart: "生", readingPart: "う", okurigana: "まれる" }
 */
function separateOkurigana(
  surfaceForm: string,
  reading: string
): {
  kanjiPart: string;
  readingPart: string;
  okurigana: string;
} | null {
  // カタカナをひらがなに変換
  const hiraganaReading = katakanaToHiragana(reading);
  
  // 末尾から1文字ずつ比較
  let surfaceIndex = surfaceForm.length - 1;
  let readingIndex = hiraganaReading.length - 1;
  let matchCount = 0;

  // 末尾から一致する文字数をカウント
  while (
    surfaceIndex >= 0 &&
    readingIndex >= 0 &&
    surfaceForm[surfaceIndex] === hiraganaReading[readingIndex]
  ) {
    matchCount++;
    surfaceIndex--;
    readingIndex--;
  }

  // 送り仮名部分を取得
  const okurigana = surfaceForm.slice(surfaceForm.length - matchCount);
  
  // 漢字部分と読み部分を取得
  const kanjiPart = surfaceForm.slice(0, surfaceForm.length - matchCount);
  const readingPart = hiraganaReading.slice(0, hiraganaReading.length - matchCount);

  // 分離が有効かチェック
  // 1. 漢字部分が存在し、漢字を含んでいること
  // 2. 読み部分が存在すること
  // 3. 送り仮名部分が存在すること（オプション）
  if (
    kanjiPart &&
    readingPart &&
    containsKanji(kanjiPart) &&
    kanjiPart !== readingPart
  ) {
    return {
      kanjiPart,
      readingPart,
      okurigana,
    };
  }

  // 分離できない場合はnullを返す
  return null;
}

/**
 * Kuromojiの解析結果をルビ付きで表示するコンポーネント
 * 学校の教科書風のデザインで表示
 * 
 * @param tokens - 形態素解析結果のトークン配列
 * @param fontSize - フォントサイズクラス（例: "text-lg"）
 * @param isVertical - 縦書きモードかどうか
 * @param onUpdateReading - 読み仮名を更新するコールバック関数
 */
export function RubyTextDisplay({
  tokens,
  fontSize = "text-lg",
  isVertical = false,
  onUpdateReading,
}: RubyTextDisplayProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const [popoverPosition, setPopoverPosition] = useState<{ x: number; y: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 編集モードに入ったら入力フィールドにフォーカス
  useEffect(() => {
    if (editingIndex !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingIndex]);

  // クリックイベントを外部に伝播させない
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        editingIndex !== null &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        // 外部クリックで編集をキャンセル
        setEditingIndex(null);
        setPopoverPosition(null);
      }
    };

    if (editingIndex !== null) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [editingIndex]);

  // ルビをクリックした時のハンドラー
  const handleRubyClick = (
    event: React.MouseEvent<HTMLElement>,
    index: number,
    currentReading: string
  ) => {
    event.preventDefault();
    event.stopPropagation();

    // クリック位置を取得
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setPopoverPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    });

    // 現在の読み仮名をカタカナからひらがなに変換して表示
    const hiraganaReading = katakanaToHiragana(currentReading);
    setEditValue(hiraganaReading);
    setEditingIndex(index);
  };

  // 読み仮名を保存
  const handleSaveReading = () => {
    if (editingIndex !== null && editValue.trim() && onUpdateReading) {
      // ひらがなをカタカナに変換して保存（Kuromojiはカタカナを期待）
      const katakanaReading = hiraganaToKatakana(editValue.trim());
      onUpdateReading(editingIndex, katakanaReading);
      setEditingIndex(null);
      setPopoverPosition(null);
    }
  };

  // Enterキーで保存
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSaveReading();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setEditingIndex(null);
      setPopoverPosition(null);
    }
  };

  if (tokens.length === 0) {
    return (
      <div className={cn("text-gray-400 italic", fontSize)}>
        テキストがありません
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className={cn(
          // 基本スタイル: 白い紙の上に印字されたプリント風
          "bg-white shadow-sm p-10 md:p-16",
          "max-w-4xl mx-auto",
          // テキストスタイル: 教科書風の読みやすさ
          "whitespace-pre-wrap break-words",
          "leading-[3.5rem] tracking-wider",
          // 縦書きモード
          isVertical && "writing-vertical-rl overflow-x-auto min-h-screen",
          // 印刷時のスタイル
          "print:text-black print:border-none print:p-0 print:shadow-none",
          fontSize
        )}
        style={isVertical ? { writingMode: "vertical-rl" } : undefined}
      >
        {tokens.map((token, index) => {
          const reading = token.reading || "";
          const surfaceForm = token.surface_form || "";
          const isUserDefined = (token as any).isUserDefined === true;
          
          // ページ区切りテキストの検出（PDFのページ区切り）
          const isPageBreak = /^----------------\s*第\s*\d+\s*ページ\s*----------------$/.test(
            surfaceForm.trim()
          );
          
          // ユーザー定義トークン（カスタム記法）の場合は無条件でルビを表示
          if (isUserDefined && reading && reading.trim() !== "") {
            const hiraganaReading = katakanaToHiragana(reading);
            return (
              <ruby
                key={index}
                className={cn(
                  "mx-0.5 cursor-pointer transition-colors",
                  "hover:bg-blue-50 hover:rounded",
                  editingIndex === index && "bg-blue-100 rounded"
                )}
                onClick={(e) => handleRubyClick(e, index, reading)}
                title="クリックして読み仮名を編集"
              >
                {surfaceForm}
                <rt className="text-xs text-gray-600 print:text-black">
                  {hiraganaReading}
                </rt>
              </ruby>
            );
          }
          
          // 漢字が含まれているかチェック
          const hasKanji = containsKanji(surfaceForm);
          
          // ルビを表示する条件:
          // 1. 漢字が含まれている
          // 2. readingが存在する
          // 3. readingとsurface_formが異なる
          const shouldShowRuby =
            hasKanji &&
            reading &&
            reading !== surfaceForm &&
            reading.trim() !== "";

          if (shouldShowRuby) {
            // 送り仮名を分離
            const separated = separateOkurigana(surfaceForm, reading);

            // 漢字部分と送り仮名部分が分離できた場合
            if (separated) {
              const { kanjiPart, readingPart, okurigana } = separated;
              return (
                <span key={index} className="mx-0.5">
                  <ruby
                    className={cn(
                      "cursor-pointer transition-colors",
                      "hover:bg-blue-50 hover:rounded",
                      editingIndex === index && "bg-blue-100 rounded"
                    )}
                    onClick={(e) => handleRubyClick(e, index, reading)}
                    title="クリックして読み仮名を編集"
                  >
                    {kanjiPart}
                    <rt className="text-xs text-gray-600 print:text-black">
                      {readingPart}
                    </rt>
                  </ruby>
                  {okurigana}
                </span>
              );
            }

            // 分離できない場合は従来通り全体にルビを振る
            const hiraganaReading = katakanaToHiragana(reading);
            return (
              <ruby
                key={index}
                className={cn(
                  "mx-0.5 cursor-pointer transition-colors",
                  "hover:bg-blue-50 hover:rounded",
                  editingIndex === index && "bg-blue-100 rounded"
                )}
                onClick={(e) => handleRubyClick(e, index, reading)}
                title="クリックして読み仮名を編集"
              >
                {surfaceForm}
                <rt className="text-xs text-gray-600 print:text-black">
                  {hiraganaReading}
                </rt>
              </ruby>
            );
          }

          // ページ区切りテキストの場合は特別なスタイルを適用
          if (isPageBreak) {
            return (
              <div
                key={index}
                className="page-break-marker print:page-break-before-always my-4 py-2 text-center text-gray-500 border-t border-b border-gray-300 print:border-gray-500 print:text-black"
                style={{
                  pageBreakBefore: "always",
                }}
              >
                {surfaceForm}
              </div>
            );
          }

          // ルビなしの場合はそのまま表示
          return <span key={index}>{surfaceForm}</span>;
        })}
      </div>

      {/* 編集用ポップオーバー */}
      {editingIndex !== null && popoverPosition && (
        <div
          className="fixed z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-3"
          style={{
            left: `${popoverPosition.x}px`,
            top: `${popoverPosition.y}px`,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="読み仮名を入力"
              className={cn(
                "px-2 py-1 text-sm border border-gray-300 rounded",
                "focus:outline-none focus:ring-2 focus:ring-blue-500",
                "min-w-[120px]"
              )}
            />
            <button
              onClick={handleSaveReading}
              className={cn(
                "px-3 py-1 text-sm bg-blue-500 text-white rounded",
                "hover:bg-blue-600 transition-colors"
              )}
            >
              保存
            </button>
            <button
              onClick={() => {
                setEditingIndex(null);
                setPopoverPosition(null);
              }}
              className={cn(
                "px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded",
                "hover:bg-gray-300 transition-colors"
              )}
            >
              キャンセル
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
