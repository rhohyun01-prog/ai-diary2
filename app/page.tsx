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

import { analyzeDiary, saveDiary, getDiaries } from "./actions";
import { X, Calendar as CalendarIcon, Clock } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [diary, setDiary] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // List Modal State
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [sheetEntries, setSheetEntries] = useState<any[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isViewingHistory, setIsViewingHistory] = useState(false);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isViewingHistory) return;

    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, [isViewingHistory]);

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

      // Save to localStorage
      const newEntry = {
        id: Date.now().toString(),
        content: diary,
        emotion: result.emotion,
        analysis: result.analysis,
        timestamp: new Date().toISOString(),
      };
      
      const existingEntries = JSON.parse(localStorage.getItem("diary-entries") || "[]");
      localStorage.setItem("diary-entries", JSON.stringify([newEntry, ...existingEntries]));
    } catch (error) {
      console.error(error);
      setAnalysisResult("분석 중 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!diary.trim()) return;
    
    setIsSaving(true);
    try {
      const result = await saveDiary(diary);
      
      if (result.success) {
        alert("구글 시트에 성공적으로 저장되었습니다!");
      } else {
        alert(result.error || "저장 중 오류가 발생했습니다. .env.local 설정을 확인해주세요.");
      }
    } catch (error) {
      console.error("Save Error:", error);
      alert("서버 통신 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenList = async () => {
    setIsListModalOpen(true);
    setIsLoadingList(true);
    try {
      const data = await getDiaries();
      setSheetEntries(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleSelectEntry = (entry: any) => {
    setDiary(entry.diary);
    setCurrentTime(new Date(entry.datetime));
    setIsViewingHistory(true);
    setIsListModalOpen(false);
    setAnalysisResult(null);
    setSelectedEmotion(null);
  };

  const handleNewDiary = () => {
    setDiary("");
    setCurrentTime(new Date());
    setIsViewingHistory(false);
    setAnalysisResult(null);
    setSelectedEmotion(null);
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
            <button
              onClick={handleOpenList}
              className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-2xl shadow-sm border border-zinc-100 text-sm font-bold text-indigo-600 hover:bg-zinc-50 transition-all hover:shadow-md active:scale-95"
            >
              <BookOpen size={18} />
              일기 목록 (클라우드)
            </button>
            <button
              onClick={handleNewDiary}
              className="text-sm font-bold text-indigo-400 hover:text-indigo-600 transition-colors"
            >
              새 일기 쓰기
            </button>
            <h2 className="text-2xl font-black text-[#1e293b] tracking-tight">오늘의 일기 회고</h2>
          </div>
        </header>

        {isViewingHistory && (
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-3xl flex items-center justify-between">
            <p className="text-amber-800 font-medium">과거의 기록을 불러왔습니다.</p>
            <button 
              onClick={handleNewDiary}
              className="bg-amber-200 text-amber-900 px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-amber-300 transition-colors"
            >
              현재 일기로 돌아가기
            </button>
          </div>
        )}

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
            <button
              onClick={handleSave}
              disabled={isSaving || !diary.trim()}
              className={`flex items-center gap-3 px-10 py-5 rounded-3xl font-black text-xl transition-all transform active:scale-95 shadow-xl ml-4 ${
                isSaving || !diary.trim()
                  ? "bg-zinc-100 text-zinc-300 cursor-not-allowed shadow-none"
                  : "bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-[1.02] shadow-emerald-200"
              }`}
            >
              <BookOpen className={`${isSaving ? "animate-bounce" : ""}`} size={24} />
              {isSaving ? "저장 중..." : "구글 시트 저장"}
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

      {/* Diary List Modal */}
      {isListModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" 
            onClick={() => setIsListModalOpen(false)}
          />
          <div className="relative bg-[#F4F7FA] w-full max-w-2xl max-h-[80vh] rounded-[45px] shadow-3xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-white flex justify-between items-center bg-white/50">
              <div>
                <h2 className="text-3xl font-black tracking-tight text-[#1e293b]">내 기록 보관함</h2>
                <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest mt-1">Cloud History</p>
              </div>
              <button 
                onClick={() => setIsListModalOpen(false)}
                className="p-3 hover:bg-white rounded-2xl transition-all active:scale-90"
              >
                <X size={24} className="text-zinc-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
              {isLoadingList ? (
                <div className="h-64 flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                  <p className="font-bold text-zinc-400">구글 시트에서 기록을 찾는 중...</p>
                </div>
              ) : sheetEntries.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-4 text-zinc-100">
                    <BookOpen size={40} />
                  </div>
                  <p className="text-xl font-bold text-zinc-300 italic">아직 구름 위로 보낸 일기가 없어요.</p>
                </div>
              ) : (
                sheetEntries.map((entry, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectEntry(entry)}
                    className="w-full text-left bg-white p-6 rounded-[35px] border border-transparent hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-100/30 transition-all active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-3 mb-3 text-sm font-black">
                      <div className="flex items-center gap-1.5 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        <CalendarIcon size={14} />
                        {new Date(entry.datetime).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1.5 text-zinc-400">
                        <Clock size={14} />
                        {new Date(entry.datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <p className="text-lg text-[#475569] font-medium line-clamp-2 leading-relaxed group-hover:text-[#1e293b] transition-colors">
                      {entry.diary}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Pretendard:wght@100;400;700;900&display=swap');
        body {
          font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', sans-serif;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E1;
        }
      `}</style>
    </div>
  );
}
