from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from geminiagent import GeminiAgent, GeminiResponse # Import your logic

# 1. Initialize FastAPI and your Agent
app = FastAPI(title="Gemini Clone API")
agent = GeminiAgent()

# 2. Setup CORS (Crucial for Next.js connection)
# This allows your frontend (port 3000) to talk to this backend (port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Define the Request Schema
class ChatRequest(BaseModel):
    message: str
    history: List[dict] = [] # Optional: send previous chat history from frontend

@app.post("/chat", response_model=GeminiResponse)
async def chat_endpoint(request: ChatRequest):
    # COMMIT: Preparing the full history including the system prompt
    full_history = [{"role": "system", "content": agent.system_prompt}]
    
    # COMMIT: Adding previous messages and the new user message
    for msg in request.history:
        full_history.append({"role": msg["role"], "content": msg["content"]})

    # Add the NEW current message
    full_history.append({"role": "user", "content": request.message})
    
    # COMMIT: Get structured response from your Agent class
    result = await agent.get_response(full_history)
    
    if not result:
        raise HTTPException(status_code=500, detail="Agent failed to process request")
    
    return result

if __name__ == "__main__":
    import uvicorn
    # COMMIT: Run with uvicorn - local server starts at http://127.0.0.1:8000
    uvicorn.run(app, host="0.0.0.0", port=8000)