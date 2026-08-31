from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import crud, schemas, oauth2, models

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)

@router.post("", response_model=schemas.ReviewResponse, status_code=status.HTTP_201_CREATED)
def add_review(
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    # Regular users can leave reviews, so we use the regular bouncer!
    current_user: models.User = Depends(oauth2.get_current_user) 
):
    # Make sure the product actually exists before leaving a review
    product = db.query(models.Product).filter(models.Product.id == review.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    return crud.create_review(db=db, user_id=current_user.id, review=review)


@router.get("/{product_id}", response_model=List[schemas.ReviewResponse])
def get_reviews_for_product(
    product_id: int, 
    db: Session = Depends(get_db)
    # Notice there is NO bouncer here! Anyone on the internet can read reviews.
):
    return crud.get_product_reviews(db=db, product_id=product_id)