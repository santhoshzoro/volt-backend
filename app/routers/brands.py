from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

# Import our database tool
from app.database import get_db

# Import only the Brand CRUD function
from app.crud import get_brands

# Import only the Brand Schema
from app.schemas import BrandResponse

# Create our "drawer" for brands
router = APIRouter(
    prefix="/brands",
    tags=["Brands"]
)

@router.get("", response_model=list[BrandResponse])
def read_brands(db: Session = Depends(get_db)):
    return get_brands(db)