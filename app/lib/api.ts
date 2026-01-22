// src/lib/api.ts

export async function sendChatMessage(message: string, history: any[] = []) {
  const BACKEND_URL = "https://harishvithal-gemini-backend.hf.space/chat";

  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    
    // Log it here once so you can see it in the console
    console.log("✅ API Success:", data);
    
    return data;
  } catch (error) {
    console.error("❌ API Error:", error);
    throw error;
  }
}