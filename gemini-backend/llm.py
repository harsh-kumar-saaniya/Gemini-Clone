import os
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
load_dotenv()

SYSTEM_PROMPT = """
You are an intelligent AI agent powered by Google.

INSTRUCTIONS:
- Think step-by-step internally to arrive at the best answer.
- Do NOT reveal your internal reasoning.
- Always return your final output in VALID JSON.
- Follow the response schema strictly.
- Be concise, accurate, and helpful.

RESPONSE SCHEMA (must be followed exactly):
{
  "answer": "string",
  "confidence": "low | medium | high",
  "next_action": "string | null"
}

RULES:
- If no next action is required, return null.
- Never include explanations outside the JSON.
"""
import json


GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY not found in .env file")

# Model (change here if needed)
# MODEL_NAME = "llama-3.1-8b-instant"
client = OpenAI(api_key=GROQ_API_KEY, base_url="https://api.groq.com/openai/v1")
# client = OpenAI(api_key="GEMINI_API_KEY", base_url="https://generativelanguage.googleapis.com/v1beta/openai/")

# ---- Memory Store ----
conversation_history = [
    {"role": "system", "content": SYSTEM_PROMPT}
]

def agent_llm(user_input: str) -> dict:
    # Add user message to memory
    conversation_history.append({
        "role": "user",
        "content": user_input
    })

    # Call OpenAI (standard documented approach)
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=conversation_history,
        response_format={"type": "json_object"}
        # temperature=0.3,
        # max_tokens=300
    )

    # Extract assistant message
    llm_response = response.choices[0].message.content

    # Parse structured JSON safely
    try:
        structured_output = json.loads(llm_response)
    except json.JSONDecodeError:
        structured_output = {
            "answer": "Sorry, I could not generate a valid response.",
            "confidence": "low",
            "next_action": None
        }

    # Save assistant response to memory
    conversation_history.append({
        "role": "assistant",
        "content": llm_response
    })

    return structured_output

if __name__ == "__main__":
    print("Agent ready. Type 'exit' to stop.\n")

    while True:
        user_input = input("You: ")
        if user_input.lower() in ("exit", "quit"):
            break

        result = agent_llm(user_input)

        print("\nAgent Response:")
        print("Answer:", result["answer"])
        print("Confidence:", result["confidence"])
        print("Next Action:", result["next_action"])
        print("-" * 40)




# so work on the structured output and multi reasoning
# it is not responsing the output as expected - this has no next_action
# this has not thought what user asked
# fix this isssue once done the move with the backend to fontend connection using fasT API. 