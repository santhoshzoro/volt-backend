from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app import models
from app.database import engine
from sqlalchemy.orm import Session
from fastapi import Depends
from app.database import get_db


from app.routers import products, product_images, categories, brands, users, cart, orders, reviews, payments, addresses, wishlist, chat

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# ---middleware to communicate with React frontend ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, you would change "*" to your actual React website URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ---------------------------




app.include_router(products.router)
app.include_router(product_images.router)
app.include_router(categories.router)
app.include_router(brands.router)
app.include_router(users.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(reviews.router)
app.include_router(payments.router)
app.include_router(addresses.router)
app.include_router(wishlist.router)
app.include_router(chat.router)

@app.get("/campaign-images")
def get_campaign_images(db: Session = Depends(get_db)):
    # Grabs all images and returns just a clean list of URLs
    images = db.query(models.CampaignImage).all()
    return [img.image_url for img in images]

@app.get("/")
def home():
    return {"message": "Welcome to the E-commerce API!"}