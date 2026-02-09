
import { GoogleGenAI, Type } from "@google/genai";

// 브라우저 환경에서 process.env가 없을 경우를 대비한 안전한 접근
const getApiKey = () => {
  try {
    return (globalThis as any).process?.env?.API_KEY || "";
  } catch {
    return "";
  }
};

export const generateSelfIntro = async (
  keyword: string, 
  userContext: string
): Promise<string> => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    당신은 전문적인 채용 컨설턴트입니다. 남이섬(나미나라공화국) 입사 지원자를 위해 자기소개서 초안을 작성해주세요.
    
    지원자 인재상 키워드: ${keyword} (정직함, 부지런함, 창의와 도전, 나눔과 배려, 전문성 등)
    지원자 추가 맥락: ${userContext}
    
    작성 가이드:
    1. 남이섬의 자연 친화적이고 문화적인 이미지를 반영할 것.
    2. 정중하고 신뢰감 있는 어조(하십시오체)를 사용할 것.
    3. 구체적인 역량과 남이섬에 기여할 수 있는 방안을 포함할 것.
    4. 분량은 약 500자 내외로 작성할 것.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      },
    });

    return response.text || "초안 생성에 실패했습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
