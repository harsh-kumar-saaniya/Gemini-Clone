import os
import asyncio
import json
import yaml # COMMIT: Added yaml support
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from typing import List, Optional
from openai import AsyncOpenAI

load_dotenv()

class GeminiResponse(BaseModel):
    content: str
    follow_up_hook: str
    suggested_prompts: List[str]
    thought_process: str

class GeminiAgent:
    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=os.getenv("GROQ_API_KEY"), 
            base_url="https://api.groq.com/openai/v1"
        )
        self.model = "llama-3.1-8b-instant"
        # COMMIT: Load the long prompt from the external YAML file during initialization
        self.system_prompt = self._load_system_prompt()

    def _load_system_prompt(self) -> str:
        # COMMIT: Helper function to safely read the YAML file
        try:
            with open("prompts.yaml", "r") as file:
                config = yaml.safe_load(file)
                return config["gemini_agent"]["system_instruction"]
        except Exception as e:
            print(f"Error loading YAML: {e}")
            return "You are a helpful assistant." # Fallback

    async def get_response(self, messages: List[dict]) -> Optional[GeminiResponse]:
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                response_format={"type": "json_object"},
                temperature=0.6
            )
            raw_data = json.loads(response.choices[0].message.content)
            return GeminiResponse(**raw_data)
        except Exception as e:
            print(f"Error in Agent: {e}")
            return None

# --- TERMINAL TESTER ---
async def main():
    agent = GeminiAgent()
    # COMMIT: Use the system prompt loaded from the YAML file
    history = [{"role": "system", "content": agent.system_prompt}]
    
    print("--- Gemini Clone: Production YAML Version Ready ---")

    while True:
        user_input = await asyncio.to_thread(input, "\nYou: ")
        if user_input.lower() in ["exit", "quit"]: break

        history.append({"role": "user", "content": user_input})
        
        # COMMIT: Simple sliding window history management
        if len(history) > 10:
            history = [history[0]] + history[-9:]

        result = await agent.get_response(history)

        if result:
            print(f"\n[Thought]: {result.thought_process}")
            print(f"\nAI: {result.content}")
            print(f"\nFollow-up: {result.follow_up_hook}")
            history.append({"role": "assistant", "content": json.dumps(result.model_dump())})
        else:
            print("Error connecting to Agent.")

if __name__ == "__main__":
    asyncio.run(main())