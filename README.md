🚀 Gemini Clone: AI Agent
A high-performance Gemini-inspired AI agent built for speed and modularity.

🏗️ Project Structure
This repository uses a split-branch architecture for clean organization:

main Branch: Contains the Next.js Frontend.

master Branch: Contains the FastAPI Backend.

🛠️ The Tech Stack
Frontend: Next.js (App Router), Tailwind CSS.

Backend: FastAPI, OpenAI SDK, Groq (Llama-3/Mixtral).

Deployment: Docker & Hugging Face Spaces.

🐳 Docker Setup
The backend is fully containerized for easy deployment.

Switch to the master branch.

Build the image:

Bash
docker build -t gemini-backend.
Run the container:

Bash
docker run -p 7860:7860 --env-file .env gemini-backend
🔑 Configuration
Ensure you have your GROQ_API_KEY set in your environment variables or Hugging Face Secrets to power the agent logic.
