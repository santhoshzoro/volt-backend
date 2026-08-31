from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

# Import our database tool
from app.database import get_db

# Import the CRUD functions we need for images
from app.crud import (
    create_product_image,
    get_product_images,
    delete_product_image,
    update_product_image,
    get_product  # We need this to check if a product exists!
)

# Import the Schemas we need for images
from app.schemas import (
    ProductImageCreate,
    ProductImageResponse,
    ProductImageUpdate
)

# Create our "drawer" for product images
router = APIRouter(
    tags=["Product Images"]
)

@router.post("/product-images", response_model=ProductImageResponse)
def add_product_image(
    image: ProductImageCreate,
    db: Session = Depends(get_db)
):
    # 1. Check if the product actually exists first
    product = get_product(db, image.product_id)
    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found. Cannot add image."
        )

    # 2. If it exists, create the image record
    return create_product_image(db, image)


@router.get("/products/{product_id}/images", response_model=list[ProductImageResponse])
def read_product_images(
    product_id: int,
    db: Session = Depends(get_db)
):
    return get_product_images(db, product_id)


@router.put("/product-images/{image_id}", response_model=ProductImageResponse)
def edit_product_image(
    image_id: int,
    image_update: ProductImageUpdate,
    db: Session = Depends(get_db)
):
    # Step 1: Try to update the image using our new database function
    updated_image = update_product_image(db, image_id, image_update)

    # Step 2: If the image wasn't found, tell the user!
    if updated_image is None:
        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )

    # Step 3: If it worked, return the newly updated image data
    return updated_image

@router.delete("/product-images/{image_id}")
def remove_product_image(image_id: int, db: Session = Depends(get_db)):
    # Step 1: Try to delete the image using the function we just built
    deleted_image = delete_product_image(db, image_id)

    # Step 2: If the image wasn't found, tell the user!
    if deleted_image is None:
        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )

    # Step 3: If it worked, return a happy success message
    return {
        "message": "Image deleted successfully",
        "image": deleted_image
    }