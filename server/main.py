"""FastAPI app entry point. Routes live in routers/, models in schemas/.

Run with:  .venv/bin/fastapi dev main.py
Docs:      http://localhost:8000/docs
"""

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import chat, users

load_dotenv()  # read GROQ_API_KEY / GROQ_MODEL from server/.env

app = FastAPI(title="Profile Users API")

# Allow the Vite dev server (and its preview build) to call the API from the browser.
# Add your production frontend origin here when you deploy.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:4173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(chat.router)
