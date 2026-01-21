"use client";

import { X, Sparkles, Heart, Users } from "lucide-react";
import { YommyLogo } from "./YommyLogo";
import { cn } from "@/lib/utils";

interface YommyIntroModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: "default" | "vitamin" | "berry" | "mint";
}

/**
 * Yommyの世界観を紹介するイントロダクションモーダル
 * 初回訪問時に表示されるウェルカムメッセージ
 * 
 * @param isOpen - モーダルが開いているかどうか
 * @param onClose - モーダルを閉じるコールバック関数
 * @param theme - テーマ（default/vitamin/berry/mint）
 */
export function YommyIntroModal({ isOpen, onClose, theme = "vitamin" }: YommyIntroModalProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* オーバーレイ */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" 
        onClick={onClose} 
        aria-hidden="true" 
      />
      
      {/* モーダル */}
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4" 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="yommy-intro-title"
      >
        <div
          className={cn(
            "bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh]",
            "overflow-y-auto border border-slate-100",
            "animate-in fade-in-0 zoom-in-95 duration-300"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* ヘッダー */}
          <div className="sticky top-0 bg-white border-b border-slate-100 p-6 pb-4 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <YommyLogo theme={theme} size="md" animate={false} />
                <div>
                  <h2 
                    id="yommy-intro-title" 
                    className="text-3xl font-bold text-slate-800 mb-1"
                  >
                    Yommy（ヨミー）について
                  </h2>
                  <p className="text-sm text-slate-500">
                    難解な漢字をパクパク食べて、読みやすくしてくれる相棒
                  </p>
                </div>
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
          </div>

          {/* コンテンツ */}
          <div className="p-6 space-y-6">
            {/* タッチライン */}
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl p-6 border border-orange-100">
              <div className="flex items-center gap-3 mb-3">
                <Sparkles className="w-6 h-6 text-orange-500" />
                <h3 className="text-xl font-bold text-slate-800">タッチライン</h3>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-semibold text-slate-700">
                  「Make Japanese Yummy!」
                </p>
                <p className="text-base text-slate-600">
                  日本語を「おいしく」読もう！
                </p>
                <p className="text-lg font-semibold text-slate-700 mt-4">
                  「漢字、ムシャムシャ、読みやすく。」
                </p>
              </div>
            </div>

            {/* キャラクター設定 */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Heart className="w-6 h-6 text-slate-600" />
                <h3 className="text-xl font-bold text-slate-800">Yommyって何？</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-base text-slate-700 mb-2">
                    Yommyは、<strong>言葉の森に住む、字を食べるのが大好きな小さい妖精</strong>です。
                  </p>
                  <p className="text-sm text-slate-600">
                    ただの「ツール」ではなく、そこにいる「生き物」として、あなたの相棒になってくれます。
                  </p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                    <h4 className="font-semibold text-slate-800 mb-2">🍽️ 食いしん坊</h4>
                    <p className="text-sm text-slate-600">
                      難しい漢字（画数が多い文字）が大好物
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                    <h4 className="font-semibold text-slate-800 mb-2">✨ おせっかい</h4>
                    <p className="text-sm text-slate-600">
                      漢字を見ると、つい上に「ルビ」という食べカス（ふりかけ）を残してしまう
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                    <h4 className="font-semibold text-slate-800 mb-2">💪 働き者</h4>
                    <p className="text-sm text-slate-600">
                      先生たちの忙しさを知っていて、大量のPDFを渡されると目を輝かせて喜ぶ
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* UXストーリー */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-slate-600" />
                <h3 className="text-xl font-bold text-slate-800">使い方のストーリー</h3>
              </div>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <span className="text-orange-600 font-bold text-sm">1</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800 mb-1">Before（入力）</h4>
                    <p className="text-sm text-slate-600 mb-2">
                      「あ〜、この資料、漢字だらけで生徒が読めないな…」
                    </p>
                    <p className="text-sm text-slate-500 italic">
                      → 「Yommy、ご飯だよ！」（PDFやテキストをドラッグ＆ドロップ）
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <span className="text-orange-600 font-bold text-sm">2</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800 mb-1">Process（処理中）</h4>
                    <p className="text-sm text-slate-600 mb-2">
                      Yommyが<strong className="text-orange-600">「MOGU MOGU...（モグモグ）」</strong>と漢字を噛み砕く
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <span className="text-orange-600 font-bold text-sm">3</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800 mb-1">After（出力）</h4>
                    <p className="text-sm text-slate-600 mb-2">
                      <strong className="text-orange-600">「Yummy!（ごちそうさま！）」</strong>という吹き出しと共に、ルビが振られた読みやすいデータが出てくる
                    </p>
                    <p className="text-sm text-slate-500 italic">
                      → 先生：「よし、Yommyのおかげで準備完了！」
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 日常会話の例 */}
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-3">日常会話での浸透イメージ</h3>
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <div className="space-y-2 text-sm">
                  <p className="text-slate-700">
                    <strong>👨‍🏫 先生A:</strong> 「来週の留学生向けのプリント、まだ漢字のまま？」
                  </p>
                  <p className="text-slate-700">
                    <strong>👩‍🏫 先生B:</strong> 「あ、大丈夫です。あとで<strong className="text-orange-600">Yommyに食べさせとく</strong>んで！」
                  </p>
                  <p className="text-slate-700">
                    <strong>👨‍🏫 先生A:</strong> 「おっけー、Yommyによろしく」
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* フッター */}
          <div className="sticky bottom-0 bg-white border-t border-slate-100 p-6 pt-4">
            <button
              onClick={onClose}
              className={cn(
                "w-full px-6 py-4 bg-slate-900 text-white rounded-xl",
                "hover:opacity-90 transition-opacity duration-200",
                "focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2",
                "text-base font-medium font-sans"
              )}
            >
              Yommyと一緒に始める
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
