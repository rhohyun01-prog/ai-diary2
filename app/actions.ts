"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function analyzeDiary(text: string) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.1-flash-lite-preview", 
    });

    const prompt = `
      일기 내용을 분석해서 사용자의 감성을 분석해줘.
      결과는 반드시 아래의 JSON 형식으로만 답변해줘. 다른 텍스트는 포함하지 마.
      
      {
        "emotion": "happy" | "sad" | "angry" | "surprised" | "tired",
        "analysis": "분석 결과 텍스트 (한국어로 따뜻하고 공감되는 말투로 2~3문장)"
      }

      일기 내용:
      "${text}"
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const jsonText = response.text().replace(/```json|```/g, "").trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      emotion: "tired",
      analysis: "죄송해요, 감정 분석 중에 오류가 발생했어요. 하지만 당신의 마음은 언제나 소중하답니다.",
    };
  }
}

export async function saveDiary(diary: string) {
  const scriptUrl = process.env.GOOGLE_SHEETS_URL;
  
  if (!scriptUrl) {
    throw new Error("GOOGLE_SHEETS_URL is not defined in .env.local");
  }

  try {
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ diary }),
    });

    return { success: true };
  } catch (error) {
    console.error("Save to Sheet Error:", error);
    return { success: false, error: "저장 중 서버 오류가 발생했습니다." };
  }
}

export async function getDiaries() {
  const scriptUrl = process.env.GOOGLE_SHEETS_URL;
  if (!scriptUrl) throw new Error("GOOGLE_SHEETS_URL is not defined");

  try {
    const response = await fetch(scriptUrl);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch Diaries Error:", error);
    return [];
  }
}
