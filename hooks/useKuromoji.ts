"use client";

import { useEffect, useRef, useState } from "react";
import type { IpadicFeatures, Tokenizer } from "kuromoji";

interface UseKuromojiResult {
  tokens: IpadicFeatures[];
  convertText: (text: string) => void;
  updateReading: (index: number, newReading: string) => void;
  isLoading: boolean;
  error: string | null;
}

/**
 * Kuromojiを使用してテキストを形態素解析するカスタムフック
 * 
 * @returns { tokens: IpadicFeatures[], convertText: (text: string) => void, isLoading: boolean, error: string | null }
 * 
 * @example
 * const { tokens, convertText, isLoading, error } = useKuromoji();
 * 
 * // テキストを解析
 * convertText("こんにちは");
 * 
 * // 解析結果を取得
 * tokens.forEach(token => {
 *   console.log(token.surface_form, token.reading);
 * });
 */
export function useKuromoji(): UseKuromojiResult {
  const [tokens, setTokens] = useState<IpadicFeatures[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const tokenizerRef = useRef<Tokenizer | null>(null);

  useEffect(() => {
    // 初回マウント時にKuromojiを初期化（dynamic importを使用）
    const initializeKuromoji = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Kuromojiをdynamic importで読み込む
        const kuromoji = await import("kuromoji");
        
        // Kuromojiビルダーを作成（辞書パスは /public/dict を指定）
        const builder = kuromoji.builder({ dicPath: "/dict/" });

        // Tokenizerをビルド
        builder.build((err, tokenizer) => {
          if (err) {
            setError(err.message || "Kuromojiの初期化に失敗しました");
            setIsLoading(false);
            console.error("Kuromoji initialization error:", err);
            return;
          }

          // tokenizerインスタンスをrefに保存（再生成を防ぐ）
          tokenizerRef.current = tokenizer;
          setIsLoading(false);
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Kuromojiの初期化に失敗しました";
        setError(errorMessage);
        setIsLoading(false);
        console.error("Kuromoji initialization error:", err);
      }
    };

    initializeKuromoji();
  }, []); // 初回マウント時のみ実行

  /**
   * 文字列に漢字が含まれているかチェックする関数
   * 
   * @param str - チェック対象の文字列
   * @returns 漢字が含まれている場合 true
   */
  const containsKanji = (str: string): boolean => {
    // 漢字のUnicode範囲: \u4e00-\u9faf
    return /[\u4e00-\u9faf]/.test(str);
  };

  /**
   * カスタム記法 [単語](よみ) を解析する関数
   * 
   * @param text - 解析対象のテキスト
   * @returns { segments: Array<{ type: 'custom' | 'normal', text: string, surface?: string, reading?: string }> }
   */
  const parseCustomNotation = (text: string): Array<{
    type: "custom" | "normal";
    text: string;
    surface?: string;
    reading?: string;
  }> => {
    const segments: Array<{
      type: "custom" | "normal";
      text: string;
      surface?: string;
      reading?: string;
    }> = [];
    
    // カスタム記法の正規表現: [単語](よみ)
    const customNotationRegex = /\[(.*?)\]\((.*?)\)/g;
    let lastIndex = 0;
    let match;

    while ((match = customNotationRegex.exec(text)) !== null) {
      // マッチ前の通常テキストを追加
      if (match.index > lastIndex) {
        const normalText = text.slice(lastIndex, match.index);
        if (normalText) {
          segments.push({
            type: "normal",
            text: normalText,
          });
        }
      }

      // カスタム記法の部分を追加
      const surface = match[1]; // 単語部分
      const reading = match[2]; // 読み部分
      segments.push({
        type: "custom",
        text: match[0], // 全体のマッチ文字列
        surface,
        reading,
      });

      lastIndex = customNotationRegex.lastIndex;
    }

    // 残りの通常テキストを追加
    if (lastIndex < text.length) {
      const normalText = text.slice(lastIndex);
      if (normalText) {
        segments.push({
          type: "normal",
          text: normalText,
        });
      }
    }

    // カスタム記法が1つも見つからなかった場合は、全体を通常テキストとして扱う
    if (segments.length === 0) {
      segments.push({
        type: "normal",
        text: text,
      });
    }

    return segments;
  };

  /**
   * テキストを形態素解析してtokens stateを更新する関数
   * カスタム記法 [単語](よみ) をサポート
   * 
   * @param text - 解析対象のテキスト
   */
  const convertText = (text: string) => {
    // tokenizerが準備できていない場合はエラーを設定
    if (!tokenizerRef.current) {
      setError("Kuromojiがまだ初期化されていません");
      return;
    }

    // 空文字列の場合はtokensをクリア
    if (!text.trim()) {
      setTokens([]);
      return;
    }

    try {
      // Step 1: カスタム記法を解析してセグメントに分割
      const segments = parseCustomNotation(text);
      const allTokens: IpadicFeatures[] = [];

      // Step 2: 各セグメントを処理
      for (const segment of segments) {
        if (segment.type === "custom") {
          // カスタム記法の場合: ユーザー定義トークンを作成
          const userDefinedToken: IpadicFeatures = {
            word_id: -1, // ユーザー定義のため無効なID
            word_type: "USER_DEFINED",
            word_position: allTokens.length > 0 
              ? allTokens[allTokens.length - 1].word_position + 
                (allTokens[allTokens.length - 1].surface_form?.length || 0)
              : 0,
            surface_form: segment.surface || "",
            pos: "名詞",
            pos_detail_1: "一般",
            pos_detail_2: "*",
            pos_detail_3: "*",
            conjugated_type: "*",
            conjugated_form: "*",
            basic_form: segment.surface || "",
            reading: segment.reading || "",
            pronunciation: segment.reading || "",
            isUserDefined: true, // カスタム記法フラグ
          };
          allTokens.push(userDefinedToken);
        } else {
          // 通常テキストの場合: Kuromojiで解析
          const kuromojiTokens = tokenizerRef.current.tokenize(segment.text);
          allTokens.push(...kuromojiTokens);
        }
      }

      // Step 3: 全ての結果を結合して返す
      setTokens(allTokens);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "テキストの解析に失敗しました";
      setError(errorMessage);
      setTokens([]);
      console.error("Text conversion error:", err);
    }
  };

  /**
   * 特定のトークンの読み仮名を更新する関数
   * 
   * @param index - 更新対象のトークンのインデックス
   * @param newReading - 新しい読み仮名（カタカナまたはひらがな）
   */
  const updateReading = (index: number, newReading: string) => {
    setTokens((prevTokens) => {
      if (index < 0 || index >= prevTokens.length) {
        console.warn(`Invalid token index: ${index}`);
        return prevTokens;
      }

      // 新しいトークン配列を作成（イミュータブルな更新）
      const newTokens = [...prevTokens];
      newTokens[index] = {
        ...newTokens[index],
        reading: newReading.trim(),
      };

      return newTokens;
    });
  };

  return {
    tokens,
    convertText,
    updateReading,
    isLoading,
    error,
  };
}
