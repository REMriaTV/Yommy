"use client";

import { useState, useEffect, useRef } from "react";
import { usePdfExtract } from "@/hooks/usePdfExtract";
import { useOcr } from "@/hooks/useOcr";
import { useKuromoji } from "@/hooks/useKuromoji";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { FileDropZone } from "@/components/features/FileDropZone";
import { RubyTextDisplay } from "@/components/features/RubyTextDisplay";
import { ControlPanel } from "@/components/features/ControlPanel";
import { HelpModal } from "@/components/features/HelpModal";
import { YommyIntroModal } from "@/components/features/YommyIntroModal";
import { YommyLogo } from "@/components/features/YommyLogo";
import { YommyLoading } from "@/components/features/YommyLoading";
import { YommySuccess } from "@/components/features/YommySuccess";
import { Loader2, Type, BookOpen, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(2);
  const [isVertical, setIsVertical] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [editedText, setEditedText] = useState<string>("");
  const [isManuallyEdited, setIsManuallyEdited] = useState<boolean>(false);
  const [manualText, setManualText] = useState<string>("");
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false); // ヘルプモーダル
  const [isIntroOpen, setIsIntroOpen] = useState<boolean>(true); // 初回表示時に自動で開く（イントロモーダル）
  const [theme, setTheme] = useState<"default" | "vitamin" | "berry" | "mint">("vitamin"); // デフォルトをビタミンに
  const [showSuccess, setShowSuccess] = useState<boolean>(false); // 処理完了時の成功メッセージ
  const prevTextRef = useRef<string>("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // テーマをbodyに適用
  useEffect(() => {
    // 既存のテーマクラスを全て削除
    document.body.classList.remove("theme-vitamin", "theme-berry", "theme-mint");
    
    // デフォルト以外の場合はテーマクラスを追加
    if (theme !== "default") {
      document.body.classList.add(`theme-${theme}`);
    }
    
    // 背景色を直接適用（確実に反映させるため）
    const bgColor = 
      theme === "vitamin" ? "rgb(247, 249, 252)" :
      theme === "berry" ? "rgb(255, 255, 255)" :
      theme === "mint" ? "rgb(241, 242, 246)" : "rgb(249, 250, 251)";
    
    document.body.style.backgroundColor = bgColor;
    document.body.style.color = `rgb(var(--text-base))`;
    
    // ルート要素にも背景色を設定
    const rootElement = document.documentElement;
    rootElement.style.backgroundColor = bgColor;
  }, [theme]);

  // フォントサイズのマッピング
  const fontSizeMap = ["text-sm", "text-base", "text-lg", "text-xl", "text-2xl"];
  const currentFontSize = fontSizeMap[fontSizeLevel] || fontSizeMap[2];

  // ファイルタイプの判定
  const isPdfFile = file?.type === "application/pdf";
  const isImageFile = file?.type.startsWith("image/");
  const isTextFile = file?.type === "text/plain";

  // Hooksの初期化（ファイルタイプに応じて分岐）
  const { text: pdfText, isLoading: isPdfLoading, error: pdfError } =
    usePdfExtract(isPdfFile ? file : null);
  const {
    text: ocrText,
    isLoading: isOcrLoading,
    progress: ocrProgress,
    error: ocrError,
  } = useOcr(
    // 生のFileオブジェクトを直接渡す（リサイズや圧縮されたデータではない）
    isImageFile ? file : null
  );
  const { tokens, convertText, updateReading, isLoading: isKuromojiLoading, error: kuromojiError } =
    useKuromoji();
  const {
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
  } = useSpeechSynthesis();

  // テキストファイルの読み込み処理
  const [textFileContent, setTextFileContent] = useState<string>("");
  const [isTextFileLoading, setIsTextFileLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isTextFile && file) {
      setIsTextFileLoading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setTextFileContent(content);
        setIsTextFileLoading(false);
      };
      reader.onerror = () => {
        setTextFileContent("");
        setIsTextFileLoading(false);
      };
      reader.readAsText(file);
    } else {
      setTextFileContent("");
      setIsTextFileLoading(false);
    }
  }, [isTextFile, file]);

  // 抽出されたテキストを統合（PDF、OCR、テキストファイル）
  const extractedText =
    isPdfFile && pdfText
      ? pdfText
      : isImageFile && ocrText
        ? ocrText
        : isTextFile && textFileContent
          ? textFileContent
          : "";

  // 実際に使用するテキスト（手動編集済みの場合は manualText を優先）
  const activeText = isManuallyEdited ? manualText : extractedText;

  // ファイルが新しくドロップされたら、手動編集フラグをリセット
  useEffect(() => {
    if (file) {
      setIsManuallyEdited(false);
      setManualText("");
      prevTextRef.current = "";
    }
  }, [file]);

  // 編集モードに入ったら、現在のテキストを編集用stateにコピー
  useEffect(() => {
    if (isEditMode) {
      // 手動編集済みの場合は manualText、そうでない場合は extractedText
      const currentText = isManuallyEdited ? manualText : extractedText;
      if (currentText) {
        setEditedText(currentText);
      }
    }
  }, [isEditMode, isManuallyEdited, manualText, extractedText]);

  // テキストが変更されたら自動的に形態素解析を実行
  // ただし、手動編集済みの場合は上書きしない
  useEffect(() => {
    // 手動編集済みの場合は、extractedText の変更を無視
    if (isManuallyEdited) {
      return;
    }

    // 編集モード中は実行しない
    if (isEditMode) {
      return;
    }

    // extractedText が変更された場合のみ実行
    if (
      extractedText &&
      extractedText.trim() !== "" &&
      extractedText !== prevTextRef.current &&
      !isKuromojiLoading
    ) {
      prevTextRef.current = extractedText;
      convertText(extractedText);
    }
  }, [extractedText, convertText, isKuromojiLoading, isEditMode, isManuallyEdited]);

  // 手動編集されたテキストが変更されたら再解析
  useEffect(() => {
    if (
      isManuallyEdited &&
      manualText &&
      manualText.trim() !== "" &&
      manualText !== prevTextRef.current &&
      !isKuromojiLoading &&
      !isEditMode
    ) {
      prevTextRef.current = manualText;
      convertText(manualText);
    }
  }, [manualText, isManuallyEdited, convertText, isKuromojiLoading, isEditMode]);

  // ファイル選択ハンドラー
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    // 新しいファイルが選択されたら、手動編集フラグをリセット
    setIsManuallyEdited(false);
    setManualText("");
    prevTextRef.current = "";
    
    // ファイルURLを生成（PDFと画像のみ）
    if (
      selectedFile.type === "application/pdf" ||
      selectedFile.type.startsWith("image/")
    ) {
      const url = URL.createObjectURL(selectedFile);
      setFileUrl(url);
    } else {
      // テキストファイルの場合はURLをクリア
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
      setFileUrl(null);
    }
  };

  // ファイルURLのクリーンアップ
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  // ファイルが変更されたらURLを更新
  useEffect(() => {
    if (!file && fileUrl) {
      URL.revokeObjectURL(fileUrl);
      setFileUrl(null);
    }
  }, [file, fileUrl]);

  // ズームイン
  const handleZoomIn = () => {
    setFontSizeLevel((prev) => Math.min(prev + 1, fontSizeMap.length - 1));
  };

  // ズームアウト
  const handleZoomOut = () => {
    setFontSizeLevel((prev) => Math.max(prev - 1, 0));
  };

  // 読み上げ開始
  const handlePlay = () => {
    // 手動編集済みの場合は manualText、そうでない場合は extractedText
    const textToSpeak = isManuallyEdited ? manualText : extractedText;
    if (textToSpeak && textToSpeak.trim() !== "") {
      speak(textToSpeak);
    }
  };

  // 印刷ハンドラー
  const handlePrint = () => {
    // 印刷処理はControlPanel内でwindow.print()が実行される
    console.log("印刷を開始します");
  };

  // 縦書き/横書き切り替えハンドラー
  const handleToggleVertical = () => {
    setIsVertical((prev) => !prev);
  };

  // 原文編集モード切り替えハンドラー
  const handleToggleEditMode = () => {
    setIsEditMode((prev) => !prev);
  };

  // 編集されたテキストを保存して再解析
  const handleSaveEditedText = () => {
    if (editedText.trim() !== "") {
      // 手動編集フラグを設定し、編集されたテキストを保存
      setIsManuallyEdited(true);
      setManualText(editedText);
      prevTextRef.current = "";
      // 編集されたテキストで再解析
      convertText(editedText);
      setIsEditMode(false);
    }
  };

  // ルビを振るボタンのハンドラー
  const handleAddRuby = () => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    // 選択範囲を取得
    const selectionStart = textarea.selectionStart;
    const selectionEnd = textarea.selectionEnd;
    const selectedText = editedText.slice(selectionStart, selectionEnd);

    // テキストが選択されていない場合
    if (!selectedText || selectedText.trim() === "") {
      alert("ルビを振りたい文字を選択してください。");
      return;
    }

    // 読みを入力してもらう
    const reading = window.prompt(
      `選択した文字「${selectedText}」の読みを入力してください:`,
      ""
    );

    // キャンセルされた場合
    if (reading === null) {
      return;
    }

    // 読みが空の場合
    if (!reading.trim()) {
      alert("読みを入力してください。");
      return;
    }

    // カスタム記法に変換: [選択テキスト](読み)
    const customNotation = `[${selectedText}](${reading.trim()})`;

    // テキストを置換
    const newText =
      editedText.slice(0, selectionStart) +
      customNotation +
      editedText.slice(selectionEnd);

    setEditedText(newText);

    // フォーカスを戻し、置換後のテキストの末尾にカーソルを移動
    setTimeout(() => {
      textarea.focus();
      const newCursorPosition =
        selectionStart + customNotation.length;
      textarea.setSelectionRange(newCursorPosition, newCursorPosition);
    }, 0);
  };

  // ローディング状態の判定
  const isLoading =
    isPdfLoading || isOcrLoading || isTextFileLoading || isKuromojiLoading;
  const hasError = pdfError || ocrError || kuromojiError;
  const hasContent = tokens.length > 0;

  // 処理完了時の成功メッセージ表示
  useEffect(() => {
    if (hasContent && !isLoading && !hasError) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 3000); // 3秒後に自動で消える
      return () => clearTimeout(timer);
    }
  }, [hasContent, isLoading, hasError]);

  // テーマに応じた背景色を取得
  const getBackgroundColor = () => {
    switch (theme) {
      case "vitamin":
        return "rgb(247, 249, 252)";
      case "berry":
        return "rgb(255, 255, 255)";
      case "mint":
        return "rgb(241, 242, 246)";
      default:
        return "rgb(249, 250, 251)";
    }
  };

  // テーマに応じたプライマリカラーを取得
  const getPrimaryColor = () => {
    switch (theme) {
      case "vitamin":
        return "rgb(255, 159, 67)"; // キャロットオレンジ #FF9F43
      case "berry":
        return "rgb(255, 107, 107)"; // サーモンベリー #FF6B6B
      case "mint":
        return "rgb(29, 209, 161)"; // フレッシュミント #1DD1A1
      default:
        return "rgb(59, 130, 246)"; // デフォルトブルー
    }
  };

  // テーマに応じたセカンダリカラーを取得
  const getSecondaryColor = () => {
    switch (theme) {
      case "vitamin":
        return "rgb(254, 202, 87)"; // カスタードクリーム #FECA57
      case "berry":
        return "rgb(84, 110, 122)"; // スレートブルー #546E7A
      case "mint":
        return "rgb(249, 202, 36)"; // レモンイエロー #F9CA24
      default:
        return "rgb(59, 130, 246)"; // デフォルトブルー
    }
  };

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundColor: getBackgroundColor(),
        color: `rgb(var(--text-base))`
      }}
    >
      {/* ヘッダー */}
      <header 
        className="print:hidden bg-white border-b shadow-sm"
        style={{
          backgroundColor: theme === "vitamin" ? "rgb(247, 249, 252)" : 
                           theme === "berry" ? "rgb(255, 255, 255)" :
                           theme === "mint" ? "rgb(241, 242, 246)" : "white"
        }}
      >
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <YommyLogo theme={theme} size="md" animate={true} />
              <div>
                <h1 
                  className="text-4xl font-bold tracking-wider flex items-center gap-2"
                  style={{ color: `rgb(var(--text-base))` }}
                >
                  <span>Yommy</span>
                </h1>
                <p 
                  className="text-sm mt-1"
                  style={{ color: `rgb(var(--text-base) / 0.7)` }}
                >
                  PDF・テキスト・画像ファイルからルビ付きテキストを生成
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* テーマ選択 */}
              <div className="flex items-center gap-2 bg-gray-50 rounded-full p-1 border border-gray-200">
                <button
                  onClick={() => setTheme("default")}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                    theme === "default"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                  title="デフォルト"
                >
                  デフォルト
                </button>
                <button
                  onClick={() => setTheme("vitamin")}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                    theme === "vitamin"
                      ? "bg-white shadow-sm"
                      : "text-gray-600 hover:text-orange-600"
                  )}
                  style={{
                    color: theme === "vitamin" ? "rgb(255, 159, 67)" : undefined
                  }}
                  title="ビタミン・ヨミー"
                >
                  ビタミン
                </button>
                <button
                  onClick={() => setTheme("berry")}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                    theme === "berry"
                      ? "bg-white shadow-sm"
                      : "text-gray-600 hover:text-pink-600"
                  )}
                  style={{
                    color: theme === "berry" ? "rgb(255, 107, 107)" : undefined
                  }}
                  title="ベリー・ヨミー"
                >
                  ベリー
                </button>
                <button
                  onClick={() => setTheme("mint")}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                    theme === "mint"
                      ? "bg-white shadow-sm"
                      : "text-gray-600 hover:text-teal-600"
                  )}
                  style={{
                    color: theme === "mint" ? "rgb(29, 209, 161)" : undefined
                  }}
                  title="ミント・ヨミー"
                >
                  ミント
                </button>
              </div>
              
              <button
                onClick={() => setIsHelpOpen(true)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 rounded-full",
                  "bg-white border border-gray-200 text-slate-700",
                  "hover:shadow-md hover:border-blue-300 hover:text-blue-600",
                  "transition-all duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                )}
              >
                <BookOpen className="w-5 h-5" />
                <span className="font-medium">使い方ガイド</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-12rem)]">
          {/* 左カラム: ファイルプレビュー */}
          <aside className="print:hidden md:w-1/2 flex flex-col">
            <div 
              className="border rounded-lg shadow-sm p-4 mb-4"
              style={{
                backgroundColor: theme === "vitamin" ? "rgb(247, 249, 252)" : 
                                 theme === "berry" ? "rgb(255, 255, 255)" :
                                 theme === "mint" ? "rgb(241, 242, 246)" : "white"
              }}
            >
              <h2 
                className="text-lg font-semibold mb-2"
                style={{ color: `rgb(var(--text-base))` }}
              >
                ファイルプレビュー
              </h2>
              <FileDropZone
                onFileSelect={handleFileSelect}
                isLoading={isPdfLoading || isOcrLoading || isTextFileLoading}
                theme={theme}
              />
            </div>
            
            <div 
              className="flex-1 border rounded-lg shadow-sm overflow-hidden"
              style={{
                backgroundColor: theme === "vitamin" ? "rgb(247, 249, 252)" : 
                                 theme === "berry" ? "rgb(255, 255, 255)" :
                                 theme === "mint" ? "rgb(241, 242, 246)" : "white"
              }}
            >
              {fileUrl ? (
                <div className="h-full overflow-auto p-4">
                  {isPdfFile ? (
                    <iframe
                      src={fileUrl}
                      className="w-full h-full min-h-[400px] border-0"
                      title="PDFプレビュー"
                    />
                  ) : isImageFile ? (
                    <img
                      src={fileUrl}
                      alt="プレビュー"
                      className="max-w-full h-auto mx-auto"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <p>プレビューはPDFと画像のみ対応しています</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <p className="text-center p-8">
                    ここにファイルをドロップ<br />
                    または上から選択してください
                  </p>
                </div>
              )}
            </div>
          </aside>

          {/* 右カラム: ルビ表示とコントロール */}
          <section className="flex-1 flex flex-col min-w-0">
            {/* コントロールパネル */}
            <div className="print:hidden mb-4">
              <ControlPanel
                isSpeaking={isSpeaking}
                isPaused={isPaused}
                voices={voices}
                selectedVoice={voice}
                rate={rate}
                onPlay={handlePlay}
                onPause={pause}
                onResume={resume}
                onStop={cancel}
                onVoiceChange={setVoice}
                onRateChange={setRate}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onPrint={handlePrint}
                onToggleVertical={handleToggleVertical}
                isVertical={isVertical}
                onToggleEditMode={handleToggleEditMode}
                isEditMode={isEditMode}
                primaryColor={getPrimaryColor()}
                disabled={!hasContent || isLoading}
              />
            </div>

            {/* ルビ付きテキスト表示 / 原文編集モード */}
            <div 
              id="print-target" 
              className="flex-1 shadow-lg rounded-lg overflow-auto"
              style={{
                backgroundColor: theme === "vitamin" ? "rgb(247, 249, 252)" : 
                                 theme === "berry" ? "rgb(255, 255, 255)" :
                                 theme === "mint" ? "rgb(241, 242, 246)" : "white"
              }}
            >
              {isEditMode ? (
                // 原文編集モード
                <div className="flex flex-col h-full p-6">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b">
                    <h3 className="text-lg font-semibold text-gray-900">
                      原文を編集
                    </h3>
                    <button
                      onClick={handleSaveEditedText}
                      disabled={!editedText.trim() || isKuromojiLoading}
                      className={cn(
                        "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                        "bg-blue-500 text-white hover:bg-blue-600",
                        "disabled:bg-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed"
                      )}
                    >
                      {isKuromojiLoading ? "再生成中..." : "保存してルビを再生成"}
                    </button>
                  </div>
                  
                  {/* 編集支援ツールバー */}
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200">
                    <button
                      onClick={handleAddRuby}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors",
                        "bg-gray-100 text-gray-700 hover:bg-gray-200",
                        "border border-gray-300"
                      )}
                      title="選択した文字にルビを振ります"
                    >
                      <Type className="w-4 h-4" />
                      <span>ルビを振る</span>
                    </button>
                  </div>

                  <textarea
                    ref={textareaRef}
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    placeholder="ここにテキストを入力または貼り付けしてください..."
                    className={cn(
                      "flex-1 w-full p-4 border border-gray-300 rounded-lg",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500",
                      "resize-none font-mono text-sm",
                      "bg-white text-gray-900"
                    )}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    OCRの誤認識を修正したり、改行を整えたりできます。文字を選択して「ルビを振る」ボタンを押すと、カスタムルビ記法を簡単に追加できます。保存すると、修正後のテキストでルビが再生成されます。
                  </p>
                </div>
              ) : isLoading ? (
                <YommyLoading
                  theme={theme}
                  message="MOGU MOGU..."
                  progress={isOcrLoading ? ocrProgress : undefined}
                />
              ) : hasError ? (
                <div className="flex flex-col items-center justify-center h-full text-red-600 p-8">
                  <p className="text-lg font-medium mb-2">エラーが発生しました</p>
                  <p className="text-sm text-gray-600">
                    {pdfError || ocrError || kuromojiError}
                  </p>
                </div>
              ) : hasContent ? (
                <div className="relative h-full">
                  {/* 成功メッセージ（一時表示） */}
                  {showSuccess && (
                    <div className="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-lg p-4 border-2 animate-in fade-in slide-in-from-top-2">
                      <YommySuccess theme={theme} message="Yummy!" />
                    </div>
                  )}
                  <RubyTextDisplay
                    tokens={tokens}
                    fontSize={currentFontSize}
                    isVertical={isVertical}
                    onUpdateReading={updateReading}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
                  <p className="text-lg font-medium mb-2">
                    ファイルを選択してください
                  </p>
                  <p className="text-sm text-center">
                    PDF、テキスト、または画像ファイルをドラッグ&ドロップするか、クリックして選択してください
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Yommyについてモーダル */}
      <YommyIntroModal 
        isOpen={isIntroOpen} 
        onClose={() => setIsIntroOpen(false)} 
        theme={theme}
      />
      
      {/* ヘルプモーダル */}
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}
