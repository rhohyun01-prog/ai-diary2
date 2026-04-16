"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, Calendar } from "lucide-react";

interface DiaryEntry {
  id: string;
  content: string;
  emotion: string;
  analysis: string;
  timestamp: string;
}

const emotions: Record<string, string> = {
  happy: "😊",
  sad: "😢",
  angry: "😠",
  surprised: "😲",
  tired: "😴",
};

export default function ListPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("diary-entries");
    if (saved) {
      setEntries(JSON.parse(saved));
    }
  }, []);

  const handleDelete = (id: string) => {
    if (confirm("이 일기를 삭제하시겠습니까?")) {
      const updated = entries.filter((entry) => entry.id !== id);
      setEntries(updated);
      localStorage.setItem("diary-entries", JSON.stringify(updated));
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  };

  if (!mounted) {
    return <div className="min-h-screen bg-[#F4F7FA]" />;
  }

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#2D3436] font-sans p-4 md:p-12 pb-24">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="flex justify-between items-center pt-4 px-4">
          <Link 
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-2xl shadow-sm border border-zinc-100 text-sm font-bold text-indigo-600 hover:bg-zinc-50 transition-all hover:shadow-md active:scale-95"
          >
            <ArrowLeft size={18} />
            돌아가기
          </Link>
          <h1 className="text-4xl font-black tracking-tighter text-[#1e293b]">일기 목록</h1>
        </header>

        <div className="space-y-6">
          {entries.length === 0 ? (
            <div className="bg-white rounded-[45px] p-20 text-center shadow-xl shadow-indigo-100/30 border border-white">
              <p className="text-2xl font-medium text-zinc-300">작성된 일기가 없습니다.</p>
              <Link href="/" className="inline-block mt-8 text-indigo-500 font-bold hover:underline">
                첫 일기 작성하러 가기
              </Link>
            </div>
          ) : (
            entries.map((entry) => (
              <div 
                key={entry.id}
                className="bg-white rounded-[40px] shadow-xl shadow-indigo-100/20 p-8 border border-white hover:shadow-indigo-100/40 transition-all group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <span className="text-5xl">{emotions[entry.emotion] || "😶"}</span>
                    <div>
                      <div className="flex items-center gap-2 text-zinc-400 font-bold mb-1">
                        <Calendar size={16} />
                        {formatDate(entry.timestamp)}
                      </div>
                      <h3 className="text-lg font-black text-indigo-600 uppercase tracking-widest">
                        {entry.emotion}
                      </h3>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(entry.id)}
                    className="p-3 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <p className="text-xl leading-relaxed text-[#475569] font-medium line-clamp-3">
                    {entry.content}
                  </p>
                  <div className="bg-indigo-50/50 rounded-3xl p-6 border border-indigo-100/50">
                    <p className="text-indigo-700/80 font-medium italic">
                      "{entry.analysis}"
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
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
