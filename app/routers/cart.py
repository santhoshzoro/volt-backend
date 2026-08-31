from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
# Import our database tools, security bouncer, and schemas
from app.database import get_db
from app import crud, schemas, oauth2, models

class CartUpdate(BaseModel):
    quantity: int

# Create our "drawer" for the shopping cart
router = APIRouter(
    prefix="/cart",
    tags=["Cart"]
)

@router.post("", response_model=schemas.CartItemResponse)
def add_item_to_cart(
    cart_item: schemas.CartItemCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # Notice how we get the user_id from the security token (current_user.id), 
    # NOT from the frontend! This makes it impossible to hack someone else's cart.
    return crud.add_to_cart(db=db, user_id=current_user.id, cart_item=cart_item)


@router.get("", response_model=List[schemas.CartItemResponse])
def get_user_cart(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # Fetch only the items that belong to the logged-in user
    return crud.get_cart_items(db=db, user_id=current_user.id)


# ==========================================
# 1. UPDATE QUANTITY ENDPOINT
# ==========================================
@router.put("/{product_id}")
def update_cart_item(
    product_id: int, 
    cart_update: CartUpdate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # Find the specific item in the logged-in user's cart
    cart_item = db.query(models.CartItem).filter(
        models.CartItem.user_id == current_user.id,
        models.CartItem.product_id == product_id
    ).first()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
        
    # If quantity is 0 or below, delete the item entirely
    if cart_update.quantity <= 0:
        db.delete(cart_item)
    else:
        # Otherwise, update the quantity to the new number
        cart_item.quantity = cart_update.quantity
        
    db.commit()
    return {"message": "Cart updated successfully"}


# ==========================================
# 2. REMOVE ITEM ENDPOINT
# ==========================================
@router.delete("/{product_id}")
def remove_cart_item(
    product_id: int, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    # Find the specific item
    cart_item = db.query(models.CartItem).filter(
        models.CartItem.user_id == current_user.id,
        models.CartItem.product_id == product_id
    ).first()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
        
    # Delete it from the database
    db.delete(cart_item)
    db.commit()
    return {"message": "Item removed from cart"}