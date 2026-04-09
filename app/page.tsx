"use client";

import { useState, useEffect } from "react";
import { Sparkles, BookOpen } from "lucide-react";

const emotions = [
  { id: "happy", emoji: "😊", label: "행복" },
  { id: "sad", emoji: "😢", label: "슬픔" },
  { id: "angry", emoji: "😠", label: "분노" },
  { id: "surprised", emoji: "😲", label: "놀람" },
  { id: "tired", emoji: "😴", label: "피곤" },
];

import { analyzeDiary } from "./actions";

export default function Home() {
  const [diary, setDiary] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    const months = date.getMonth() + 1;
    const days = date.getDate();
    return `${months}월 ${days}일`;
  };

  const formatDay = (date: Date) => {
    const days = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    return days[date.getDay()];
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("ko-KR", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleAnalyze = async () => {
    if (!diary.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeDiary(diary);
      setAnalysisResult(result.analysis);
      setSelectedEmotion(result.emotion);
    } catch (error) {
      console.error(error);
      setAnalysisResult("분석 중 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!mounted) {
    return <div className="min-h-screen bg-[#F4F7FA]" />; // Render an empty shell or loading state during SSR
  }

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#2D3436] font-sans p-4 md:p-12 pb-24">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <header className="flex justify-between items-start pt-4 px-4">
          <div className="space-y-2">
            <h1 className="text-6xl font-black tracking-tighter text-[#1e293b]">
              {formatDate(currentTime)}
            </h1>
            <div className="flex items-center gap-2 text-zinc-400 font-semibold text-lg">
              <span>{formatDay(currentTime)}</span>
              <span>•</span>
              <span>{formatTime(currentTime)}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-2xl shadow-sm border border-zinc-100 text-sm font-bold text-indigo-600 hover:bg-zinc-50 transition-all hover:shadow-md active:scale-95">
              <BookOpen size={18} />
              일기 목록
            </button>
            <h2 className="text-2xl font-black text-[#1e293b] tracking-tight">오늘의 일기 회고</h2>
          </div>
        </header>

        {/* Diary Input Area */}
        <div className="relative bg-white rounded-[45px] shadow-2xl shadow-indigo-100/40 p-10 min-h-[450px] flex flex-col border border-white transition-all hover:shadow-indigo-200/50">
          <textarea
            value={diary}
            onChange={(e) => setDiary(e.target.value)}
            className="w-full flex-1 resize-none border-none outline-none text-2xl leading-relaxed text-[#475569] placeholder:text-zinc-200 font-medium"
            placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
          />
          <div className="flex justify-end mt-6">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !diary.trim()}
              className={`group flex items-center gap-3 px-10 py-5 rounded-3xl font-black text-xl transition-all transform active:scale-95 shadow-xl ${
                isAnalyzing || !diary.trim()
                  ? "bg-zinc-100 text-zinc-300 cursor-not-allowed shadow-none"
                  : "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] shadow-indigo-200"
              }`}
            >
              <Sparkles className={`${isAnalyzing ? "animate-spin" : "group-hover:rotate-12 transition-transform"}`} size={24} />
              {isAnalyzing ? "분석 중..." : "AI 분석하기"}
            </button>
          </div>
        </div>

        {/* Sentiment Emoji Area */}
        <div className="bg-white/40 backdrop-blur-xl rounded-[50px] p-10 border border-white/60 flex justify-around items-center gap-4 transition-all overflow-hidden shadow-inner-lg">
          {emotions.map((emotion) => (
            <div
              key={emotion.id}
              className={`relative flex flex-col items-center gap-3 transition-all duration-700 ease-out ${
                selectedEmotion === emotion.id 
                  ? "scale-125 opacity-100 translate-y-[-8px]" 
                  : selectedEmotion 
                    ? "grayscale opacity-10 scale-90 blur-[1px]" 
                    : "grayscale opacity-25"
              }`}
            >
              <div className={`text-6xl md:text-7xl transition-all ${selectedEmotion === emotion.id ? "drop-shadow-[0_10px_10px_rgba(79,70,229,0.3)]" : ""}`}>
                {emotion.emoji}
              </div>
              {selectedEmotion === emotion.id && (
                <div className="flex flex-col items-center animate-in zoom-in fade-in duration-500">
                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 mb-1" />
                  <span className="text-sm font-black text-indigo-600 uppercase tracking-widest">
                    {emotion.label}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* AI Analysis Result Area Area */}
        {analysisResult && (
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[50px] p-12 text-white shadow-2xl shadow-indigo-200 animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl text-white">
                <Sparkles size={28} />
              </div>
              <h3 className="text-3xl font-black tracking-tight">AI 일기 감성 분석 결과</h3>
            </div>
            <div className="relative">
              <div className="absolute -left-6 top-0 bottom-0 w-1 bg-white/20 rounded-full" />
              <p className="text-2xl leading-relaxed font-medium text-indigo-50 pl-6">
                {analysisResult}
              </p>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Pretendard:wght@100;400;700;900&display=swap');
        body {
          font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', sans-serif;
        }
      `}</style>
    </div>
  );
}
