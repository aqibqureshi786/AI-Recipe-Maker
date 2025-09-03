# Smart-Recipe-Maker
Smart Recipe Maker – An AI-powered recipe generator built with FastAPI (backend) and React (frontend), using LangChain with Google Gemini to create structured, step-by-step recipes based on your ingredients.


🍳 Smart Recipe Maker

A full-stack web app that generates recipes from ingredients using LangChain + Gemini API, with a FastAPI backend and a React frontend.

🚀 Features

Enter ingredients → get a structured recipe (title, ingredients, steps, diet, time).

Uses LangChain with Google’s Gemini 1.5 Flash model.

FastAPI backend with CORS enabled.

React frontend with:

Interactive UI

Collapsible steps

Ingredient checkboxes

Fallback to raw text if parsing fails.

🛠️ Tech Stack

Backend: FastAPI, LangChain, Google Generative AI SDK

Frontend: React (with plain CSS)

Other: Pydantic, dotenv

📂 Project Structure
recipe-maker/
│── backend/
│   ├── main.py          # FastAPI app with recipe generation
│   ├── .env             # API keys
│   └── requirements.txt
│
│── frontend/
│   ├── src/App.js       # React frontend
│   ├── public/
│   └── package.json
│
└── README.md

⚙️ Setup & Installation
1️⃣ Clone the repo
git clone https://github.com/your-username/recipe-maker.git
cd recipe-maker

2️⃣ Backend setup
cd backend
python -m venv .venv
source .venv/bin/activate   # (Windows: .venv\Scripts\activate)
pip install -r requirements.txt


Create a .env file:

GOOGLE_API_KEY=your_gemini_api_key_here


Run the backend:

uvicorn main:app --reload


👉 Backend runs at: http://localhost:8000

3️⃣ Frontend setup
cd frontend
npm install
npm start


👉 Frontend runs at: http://localhost:3000

📤 API Usage

Endpoint: POST /recipe
Request body:

{
  "ingredients": ["chicken", "tomato", "onion"]
}


Response (example):

{
  "title": "Simple Chicken with Tomatoes and Onions",
  "ingredients": [
    "1 lb boneless chicken",
    "1 onion, chopped",
    "1 can crushed tomatoes"
  ],
  "steps": [
    "Heat oil in a skillet.",
    "Add chicken and cook until browned.",
    "Add onion and garlic, cook until soft.",
    "Stir in tomatoes and simmer."
  ],
  "time_minutes": 30,
  "diet": "any"
}

✅ Future Improvements

Save favorite recipes

Add user authentication

Dark mode UI

Optional YouTube cooking tutorial integration

📜 License

MIT License © 2025 [Aqib Mehmood Qureshi]