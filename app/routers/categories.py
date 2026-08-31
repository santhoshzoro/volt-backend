from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

# Import our database tool
from app.database import get_db

# Import only the Category CRUD function
from app.crud import get_categories

# Import only the Category Schema
from app.schemas import CategoryResponse

# Create our "drawer" for categories
router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)

@router.get("", response_model=list[CategoryResponse])
def read_categories(db: Session = Depends(get_db)):
    return get_categories(db)