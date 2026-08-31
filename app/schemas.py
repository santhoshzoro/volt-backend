from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional


class ProductCreate(BaseModel):
    name: str
    price: int
    stock: int
    category_id: int
    brand_id: int


class ProductImageCreate(BaseModel):
    product_id: int
    image_url: str
    display_order: int


class ProductImageResponse(BaseModel):
    id: int
    product_id: int
    image_url: str
    display_order: int

    class Config:
        from_attributes = True

class ProductImageUpdate(BaseModel):
    image_url: str | None = None
    display_order: int | None = None

class ProductSizeResponse(BaseModel):
    id: int
    size_name: str
    stock: int

    class Config:
        from_attributes = True
class ProductResponse(BaseModel):
    id: int
    name: str
    price: int
    stock: int
    category_id: int
    brand_id: int

    category: CategoryResponse
    brand: BrandResponse
    images: list[ProductImageResponse] = []
    sizes: list[ProductSizeResponse] = []

    class Config:
        from_attributes = True


class ProductUpdate(BaseModel):
    name: str
    price: int
    stock: int

class CategoryResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class BrandResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


# --- USER SCHEMAS ---

class UserCreate(BaseModel):
    email: str
    password: str
    name: str | None = None

class UserResponse(BaseModel):
    id: int
    email: str
    is_active: bool = True
    created_at: datetime
    name: str | None = None
    is_admin: bool | None = None

    class Config:
        from_attributes = True

# --- address SCHEMAS ---
class AddressCreate(BaseModel):
    street_address: str
    city: str
    state: str
    pincode: str
    is_default: bool = False

class AddressResponse(BaseModel):
    id: int
    user_id: int
    street_address: str
    city: str
    state: str
    pincode: str
    is_default: bool

    class Config:
        from_attributes = True

# --- LOGIN SCHEMAS ---

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str


# --- CART SCHEMAS ---

class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = 1
    size_name: str | None = None

class CartItemResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    quantity: int
    created_at: datetime
    size_name: str | None = None

    class Config:
        from_attributes = True


class WishlistCreate(BaseModel):
    product_id: int

class WishlistResponse(BaseModel):
    id: int
    user_id: int
    product_id: int

    class Config:
        from_attributes = True


# --- ORDER SCHEMAS ---

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    item_price: int

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_price: int
    status: str
    created_at: datetime
    
    # This automatically grabs all the individual items linked to this order!
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True



# --- REVIEW SCHEMAS ---

class ReviewCreate(BaseModel):
    product_id: int
    
    # The 'ge=1' (greater/equal 1) and 'le=5' (less/equal 5) ensures valid ratings!
    rating: int = Field(..., ge=1, le=5, description="Rating must be between 1 and 5")
    
    comment: Optional[str] = None

class ReviewResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True





class ChatRequest(BaseModel):
    message: str
    user_name: Optional[str] = None

class ChatResponse(BaseModel):
    reply: str