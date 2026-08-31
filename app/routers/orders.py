from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

# Import our database tools, security bouncer, and schemas
from app.database import get_db
from app import crud, schemas, oauth2, models

# Create our "drawer" for the orders
router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)

@router.post("/checkout", response_model=schemas.OrderResponse)
def checkout(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # 1. Trigger the complex brain function we just wrote!
    order = crud.create_order(db=db, user_id=current_user.id)
    
    # 2. If it returns None, it means they tried to checkout with an empty cart
    if not order:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Your cart is empty!"
        )
        
    return order


@router.get("", response_model=List[schemas.OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # Fetch all past receipts for the logged-in user
    return crud.get_user_orders(db=db, user_id=current_user.id)