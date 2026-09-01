import os
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, models
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()
router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

# your actual key  is in .env file
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY)

@router.post("/")
def handle_chat(req: schemas.ChatRequest, db: Session = Depends(get_db)):
    # Fetch all products from your database upfront so the AI knows your inventory instantly
    try:
        products = db.query(models.Product).all()
        inventory_context = "Current Store Inventory:\n" + "\n".join([
            f"- {p.name}: ₹{p.price} (Stock: {p.stock})" for p in products
        ])
    except Exception:
        inventory_context = "Inventory temporarily unavailable."

    persona = f"""
    You are the official AI Concierge for VOLT, an independent streetwear label. 
    Keep answers sharp, confident, and concise. Format lists with markdown bullet points. Do not use generic pleasantries.
    {f"The user's name is {req.user_name}. Greet them briefly." if req.user_name else ""}
    
    Use the following live inventory data to answer customer questions accurately:
    {inventory_context}
    """
    
    def event_stream():
        try:
            # Direct generation using the fast flash model with pre-loaded context
            response = client.models.generate_content_stream(
                model='gemini-3.6-flash',
                contents=req.message,
                config=types.GenerateContentConfig(
                    system_instruction=persona,
                    temperature=0.7,
                )
            )
            for chunk in response:
                if getattr(chunk, 'text', None):
                    yield chunk.text
        except Exception as e:
            yield f"\n\n[ SYSTEM ERROR: {str(e)} ]"

    return StreamingResponse(event_stream(), media_type="text/plain")