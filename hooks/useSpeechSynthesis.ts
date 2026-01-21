"use client";

import { useEffect, useState, useRef, useCallback } from "react";

interface UseSpeechSynthesisResult {
  isSpeaking: boolean;
  isPaused: boolean;
  voices: SpeechSynthesisVoice[];
  voice: SpeechSynthesisVoice | null;
  rate: number;
  setVoice: (voice: SpeechSynthesisVoice | null) => void;
  setRate: (rate: number) => void;
  speak: (text: string) => void;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
}

/**
 * Web Speech APIを使用した音声読み上げカスタムフック（機能強化版）
 * 声の選択と読み上げ速度の調整が可能
 * 
 * @returns { isSpeaking: boolean, isPaused: boolean, voices: SpeechSynthesisVoice[], voice: SpeechSynthesisVoice | null, rate: number, setVoice: (voice: SpeechSynthesisVoice | null) => void, setRate: (rate: number) => void, speak: (text: string) => void, pause: () => void, resume: () => void, cancel: () => void }
 * 
 * @example
 * const { isSpeaking, voices, voice, rate, setVoice, setRate, speak, pause, resume, cancel } = useSpeechSynthesis();
 * 
 * // 声を選択
 * setVoice(voices.find(v => v.lang.startsWith('ja')));
 * 
 * // 速度を設定（1.5倍速）
 * setRate(1.5);
 * 
 * // テキストを読み上げ
 * speak("こんにちは、世界！");
 */
export function useSpeechSynthesis(): UseSpeechSynthesisResult {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoiceState] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRateState] = useState<number>(1.0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 日本語音声を優先的に取得する関数
  const selectJapaneseVoice = useCallback(
    (availableVoices: SpeechSynthesisVoice[]) => {
      // 日本語音声を探す（優先順位: ja-JP > ja）
      const japaneseVoice =
        availableVoices.find((v) => v.lang.startsWith("ja-JP")) ||
        availableVoices.find((v) => v.lang.startsWith("ja"));

      if (japaneseVoice) {
        setVoiceState(japaneseVoice);
      } else if (availableVoices.length > 0) {
        // 日本語音声が見つからない場合はデフォルト音声を使用
        setVoiceState(availableVoices[0]);
      }
    },
    []
  );

  // 音声リストの読み込みを監視
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }

    // 音声リストを取得する関数
    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      
      // voiceURIを基準に重複を除外
      const uniqueVoicesMap = new Map<string, SpeechSynthesisVoice>();
      allVoices.forEach((v) => {
        if (!uniqueVoicesMap.has(v.voiceURI)) {
          uniqueVoicesMap.set(v.voiceURI, v);
        }
      });
      const uniqueVoices = Array.from(uniqueVoicesMap.values());
      
      // 日本語（ja / ja-JP）のみにフィルタリング
      const japaneseVoices = uniqueVoices.filter((v) =>
        v.lang.startsWith("ja")
      );
      
      setVoices(japaneseVoices);

      // 初回のみ日本語音声を自動選択
      if (!voice && japaneseVoices.length > 0) {
        selectJapaneseVoice(japaneseVoices);
      } else if (voice) {
        // 既に選択されている音声が新しいリストに存在するか確認
        const currentVoiceExists = japaneseVoices.some(
          (v) => v.voiceURI === voice.voiceURI
        );
        if (!currentVoiceExists && japaneseVoices.length > 0) {
          // 選択中の音声が存在しない場合は、日本語音声または最初の音声を選択
          selectJapaneseVoice(japaneseVoices);
        }
      }
    };

    // 初回読み込み
    loadVoices();

    // onvoiceschangedイベントを監視（音声リストが非同期でロードされるため）
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, [voice, selectJapaneseVoice]);

  // クリーンアップ関数：ページ遷移や再レンダリング時に読み上げを停止
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /**
   * 声を設定する関数
   */
  const setVoice = useCallback((newVoice: SpeechSynthesisVoice | null) => {
    setVoiceState(newVoice);
  }, []);

  /**
   * 読み上げ速度を設定する関数（0.5 ~ 2.0）
   */
  const setRate = useCallback((newRate: number) => {
    const clampedRate = Math.max(0.5, Math.min(2.0, newRate));
    setRateState(clampedRate);
  }, []);

  /**
   * テキストを読み上げる
   * 実行前に必ずcancel()を呼んで既存の読み上げを停止する
   */
  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        console.warn("SpeechSynthesis is not supported in this browser");
        return;
      }

      // 既存の読み上げを停止
      window.speechSynthesis.cancel();

      if (!text.trim()) {
        return;
      }

      // 新しいUtteranceを作成
      const utterance = new SpeechSynthesisUtterance(text);

      // 音声を設定（確実にセットする）
      if (voice) {
        // 現在のvoicesリストから該当する音声を再取得（参照の整合性を保つ）
        const currentVoices = window.speechSynthesis.getVoices();
        const matchingVoice = currentVoices.find(
          (v) => v.voiceURI === voice.voiceURI
        );
        
        if (matchingVoice) {
          utterance.voice = matchingVoice;
          utterance.lang = matchingVoice.lang;
        } else {
          // 音声が見つからない場合は、日本語音声を探す
          const japaneseVoice =
            currentVoices.find((v) => v.lang.startsWith("ja-JP")) ||
            currentVoices.find((v) => v.lang.startsWith("ja"));
          
          if (japaneseVoice) {
            utterance.voice = japaneseVoice;
            utterance.lang = japaneseVoice.lang;
          } else {
            utterance.lang = "ja-JP";
          }
        }
      } else {
        // voiceが設定されていない場合は、日本語音声を探す
        const currentVoices = window.speechSynthesis.getVoices();
        const japaneseVoice =
          currentVoices.find((v) => v.lang.startsWith("ja-JP")) ||
          currentVoices.find((v) => v.lang.startsWith("ja"));
        
        if (japaneseVoice) {
          utterance.voice = japaneseVoice;
          utterance.lang = japaneseVoice.lang;
        } else {
          utterance.lang = "ja-JP";
        }
      }

      // 読み上げ速度を設定
      utterance.rate = rate;

      // イベントハンドラーを設定
      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        utteranceRef.current = null;
      };

      utterance.onerror = (event) => {
        console.error("SpeechSynthesis error:", event);
        setIsSpeaking(false);
        setIsPaused(false);
        utteranceRef.current = null;
      };

      // Utteranceをrefに保存
      utteranceRef.current = utterance;

      // 読み上げを開始
      window.speechSynthesis.speak(utterance);
    },
    [voice, rate]
  );

  /**
   * 読み上げを一時停止
   */
  const pause = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }

    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  /**
   * 読み上げを再開
   */
  const resume = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }

    if (window.speechSynthesis.speaking && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  /**
   * 読み上げを停止
   */
  const cancel = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }

    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    utteranceRef.current = null;
  }, []);

  return {
    isSpeaking,
    isPaused,
    voices,
    voice,
    rate,
    setVoice,
    setRate,
    speak,
    pause,
    resume,
    cancel,
  };
}
