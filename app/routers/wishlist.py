from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, oauth2

router = APIRouter(
    prefix="/wishlist",
    tags=["Wishlist"]
)

@router.post("/", response_model=schemas.WishlistResponse)
def add_item(
    item: schemas.WishlistCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    return crud.add_to_wishlist(db=db, user_id=current_user.id, item=item)

@router.get("/", response_model=list[schemas.WishlistResponse])
def get_items(
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    return crud.get_wishlist(db=db, user_id=current_user.id)

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_item(
    product_id: int, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    crud.remove_from_wishlist(db=db, user_id=current_user.id, product_id=product_id)