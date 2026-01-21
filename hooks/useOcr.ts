"use client";

import { useState, useEffect } from "react";

interface UseOcrResult {
  text: string;
  isLoading: boolean;
  progress: number;
  error: string | null;
}

/**
 * Tesseract.jsを使用したOCR（光学文字認識）カスタムフック
 * 画像ファイルからテキストを抽出します
 * 
 * **精度優先設定:**
 * - 言語: jpn+eng (日本語と英語のハイブリッド) - アルファベット混在に対応
 * - PSMモード: PSM_AUTO (自動セグメンテーション)
 * - 入力: 生のFileオブジェクトを直接使用（リサイズ・圧縮なし）
 * 
 * @param file - OCR対象の画像ファイル（null許容、生のFileオブジェクト）
 * @returns { text: string, isLoading: boolean, progress: number, error: string | null }
 * 
 * @example
 * const { text, isLoading, progress, error } = useOcr(imageFile);
 * 
 * // 画像からテキストを抽出
 * console.log(text); // 抽出されたテキスト
 * console.log(progress); // 0-100の進捗率
 */
export function useOcr(file: File | null): UseOcrResult {
  const [text, setText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // ファイルがnullまたは画像ファイルでない場合は何もしない
    if (!file) {
      setText("");
      setIsLoading(false);
      setProgress(0);
      setError(null);
      return;
    }

    // 画像ファイルかチェック
    if (!file.type.startsWith("image/")) {
      setError("画像ファイルを選択してください");
      setIsLoading(false);
      return;
    }

    // OCR処理を実行
    const performOcr = async () => {
      setIsLoading(true);
      setProgress(0);
      setError(null);
      setText("");

      let worker: any = null;

      try {
        // Tesseract.jsをdynamic importで読み込む
        const { createWorker } = await import("tesseract.js");
        
        // Tesseract.jsワーカーを作成
        // 言語: jpn+eng (日本語と英語のハイブリッド) でアルファベット混在に対応
        worker = await createWorker("jpn+eng", 1, {
          logger: (m: any) => {
            // 進捗状況を更新
            if (m.status === "recognizing text") {
              const progressValue = Math.round(m.progress * 100);
              setProgress(progressValue);
            }
          },
        });

        // 精度向上のためのパラメータを設定
        // PSM_AUTO (3): 自動セグメンテーションモード（デフォルト）
        await worker.setParameters({
          tessedit_pageseg_mode: "3", // PSM_AUTO
          tessedit_char_whitelist: "", // 文字制限なし（全文字種を認識）
        });

        // OCRを実行（生のFileオブジェクトを直接渡す）
        const { data } = await worker.recognize(file);

        // 抽出されたテキストを設定
        setText(data.text);
        setProgress(100);
        setError(null);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "OCR処理中にエラーが発生しました";
        setError(errorMessage);
        setText("");
        setProgress(0);
        console.error("OCR error:", err);
      } finally {
        // ワーカーを終了
        if (worker) {
          await worker.terminate();
        }
        setIsLoading(false);
      }
    };

    performOcr();
  }, [file]);

  return {
    text,
    isLoading,
    progress,
    error,
  };
}
