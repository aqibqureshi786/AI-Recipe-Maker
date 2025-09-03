from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import os
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize app
app = FastAPI()

# Allow frontend (React) to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # you can replace "*" with ["http://localhost:3000"] for safety
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic model for request body
class RecipeRequest(BaseModel):
    ingredients: list[str]

# Initialize Gemini model
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("❌ GOOGLE_API_KEY not found in .env file")

recipe_model = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=api_key)

@app.get("/")
def root():
    return {"message": "✅ Backend is running"}

@app.post("/recipe")
async def generate_recipe(req: RecipeRequest):
    import re, json

    try:
        user_input = f"""
        Create a recipe in JSON with the following ingredients: {', '.join(req.ingredients)}.
        Format strictly as:
        {{
          "title": "Recipe name",
          "ingredients": ["item1", "item2"],
          "steps": ["step1", "step2"],
          "time_minutes": 30,
          "diet": "any"
        }}
        """

        print("👉 Sending to Gemini:", user_input)
        response = recipe_model.invoke(user_input)
        raw_output = response.content.strip()
        print("✅ Gemini raw response:", raw_output)

        # Step 1: Remove code fences (``` or ```json)
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_output, flags=re.IGNORECASE).strip()

        # Step 2: Attempt to find JSON substring if there’s extra text
        json_match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
        if json_match:
            cleaned = json_match.group(0)

        # Step 3: Parse JSON
        try:
            recipe_json = json.loads(cleaned)
        except json.JSONDecodeError:
            # Fallback: send as plain text if parsing fails
            print("⚠️ JSON parsing failed, returning raw text")
            return {"recipe": raw_output}

        return recipe_json

    except Exception as e:
        print("❌ Error in backend:", e)
        raise HTTPException(status_code=500, detail=str(e))
