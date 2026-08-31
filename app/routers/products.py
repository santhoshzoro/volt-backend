from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Literal
from app import oauth2, models
# Import our database tool
from app.database import get_db

# Import our models (so it knows about Category and Brand for safety checks)
from app.models import Category, Brand

# Import only the CRUD functions for Products
from app.crud import (
    get_products,
    create_product,
    get_product,
    update_product,
    delete_product
)

# Import only the Schemas for Products
from app.schemas import (
    ProductCreate,
    ProductResponse,
    ProductUpdate
)

# Create our "drawer" for products
router = APIRouter(
    prefix="/products",
    tags=["Products"]
)




@router.get("", response_model=list[ProductResponse])
def read_products(
    category_id: int | None = None,
    brand_id: int | None = None,
    search: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    sort_by: Literal["id", "price", "name"] = "id",
    order: Literal["asc", "desc"] = "asc",
    db: Session = Depends(get_db)
):
    return get_products(
        db,
        category_id,
        brand_id,
        search,
        skip,
        limit,
        sort_by,
        order
    )

@router.post("", response_model=ProductResponse)
def add_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    # NEW LINE: We put the Super Bouncer at the door!
    current_admin: models.User = Depends(oauth2.get_current_admin)
):
    category = db.query(Category).filter(
        Category.id == product.category_id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    brand = db.query(Brand).filter(
        Brand.id == product.brand_id
    ).first()

    if brand is None:
        raise HTTPException(
            status_code=404,
            detail="Brand not found"
        )

    return create_product(db, product)

@router.get("/{product_id}", response_model=ProductResponse)
def read_product(product_id: int, db: Session = Depends(get_db)):
    product = get_product(db, product_id)

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


@router.put("/{product_id}", response_model=ProductResponse)
def edit_product(
    product_id: int,
    product: ProductUpdate,
    db: Session = Depends(get_db)
):
    updated_product = update_product(db, product_id, product)

    if updated_product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return updated_product

@router.delete("/{product_id}")
def remove_product(product_id: int, db: Session = Depends(get_db)):
    deleted_product = delete_product(db, product_id)

    if deleted_product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return {
        "message": "Product deleted successfully",
        "product": deleted_product
    }

