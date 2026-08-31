from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, oauth2

router = APIRouter(
    prefix="/addresses",
    tags=["Addresses"]
)

@router.post("/", response_model=schemas.AddressResponse)
def add_address(
    address: schemas.AddressCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    return crud.create_user_address(db=db, address=address, user_id=current_user.id)

@router.get("/", response_model=list[schemas.AddressResponse])
def get_addresses(
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(oauth2.get_current_user)
):
    return crud.get_user_addresses(db=db, user_id=current_user.id)