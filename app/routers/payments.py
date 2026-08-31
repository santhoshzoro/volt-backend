import os
import razorpay
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app import crud, oauth2, models

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)

# Force Python to read the .env file right now
load_dotenv() 

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)
# Initialize Razorpay Client
razorpay_client = razorpay.Client(
    auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET"))
)
class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

@router.post("/create-order")
def create_razorpay_order(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # 1. Fetch the user's cart items
    cart_items = crud.get_cart_items(db=db, user_id=current_user.id)
    if not cart_items:
        raise HTTPException(status_code=400, detail="Your cart is empty")

    # 2. Calculate total amount in INR
    total_amount = 0
    for item in cart_items:
        product = crud.get_product(db=db, product_id=item.product_id)
        if product:
            total_amount += product.price * item.quantity

    # 3. Convert INR to Paise (1 INR = 100 Paise)
    amount_in_paise = int(total_amount * 100)

    # 4. Create Razorpay Order
    data = {
        "amount": amount_in_paise,
        "currency": "INR",
        "receipt": f"receipt_user_{current_user.id}",
        "payment_capture": 1
    }
    
    order = razorpay_client.order.create(data=data)
    
    return {
        "razorpay_order_id": order["id"],
        "amount": amount_in_paise,
        "currency": "INR",
        "key_id": os.getenv("RAZORPAY_KEY_ID")
    }

@router.post("/verify")
def verify_payment(
    payment_data: VerifyPaymentRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # 1. Verify digital signature
    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': payment_data.razorpay_order_id,
            'razorpay_payment_id': payment_data.razorpay_payment_id,
            'razorpay_signature': payment_data.razorpay_signature
        })
    except Exception:
        raise HTTPException(status_code=400, detail="Payment verification failed: invalid signature")

    # 2. Signature valid -> Create finalized order in database & empty cart
    order = crud.create_order(db=db, user_id=current_user.id)
    return {"message": "Payment verified and order created", "order_id": order.id}