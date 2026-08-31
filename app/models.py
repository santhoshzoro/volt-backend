from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy import Boolean, TIMESTAMP, text


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True)
    name = Column(String)


class Brand(Base):
    __tablename__ = "brands"

    id = Column(Integer, primary_key=True)
    name = Column(String)


class Product(Base):
    __tablename__ = "Products"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    price = Column(Integer)
    stock = Column(Integer)

    category_id = Column(
        Integer,
        ForeignKey("categories.id")
    )

    brand_id = Column(
        Integer,
        ForeignKey("brands.id")
    )
    category = relationship("Category")
    brand = relationship("Brand")
    images = relationship("ProductImage")
    sizes = relationship("ProductSize", back_populates="product")

class ProductSize(Base):
    __tablename__ = "product_sizes"

    id = Column(Integer, primary_key=True, nullable=False)
    product_id = Column(Integer, ForeignKey("Products.id", ondelete="CASCADE"), nullable=False)
    size_name = Column(String, nullable=False)  # This will hold "S", "M", "L", "XL"
    stock = Column(Integer, default=0, nullable=False)

    product = relationship("Product", back_populates="sizes")

class ProductImage(Base):
    __tablename__ = "product_images"

    id = Column(Integer, primary_key=True)

    product_id = Column(
        Integer,
        ForeignKey("Products.id")
    )

    image_url = Column(String)
    display_order = Column(Integer)

    product = relationship("Product")




class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, nullable=False, unique=True)
    password = Column(String, nullable=False)
    
    # NEW LINE: Everyone defaults to a regular user (false)
    is_admin = Column(Boolean, server_default='false', nullable=False)
    
    created_at = Column(TIMESTAMP(timezone=True), server_default=text('now()'), nullable=False)

    name = Column(String, nullable=True)
    addresses = relationship("Address", back_populates="user")

    


# Join Table or a Mapping Table. It bridges the gap between a User and a Product
class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    
    # Who does this cart item belong to?
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # What product are they buying?
    product_id = Column(Integer, ForeignKey("Products.id", ondelete="CASCADE"), nullable=False)
    
    # How many do they want?
    quantity = Column(Integer, default=1, nullable=False)
    
    created_at = Column(TIMESTAMP(timezone=True), server_default=text('now()'), nullable=False)
    
    # 4. Optional: Which size do they want?
    size_name = Column(String, nullable=True)




class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # We will calculate this total when they check out
    total_price = Column(Integer, nullable=False)
    
    # Is it pending, shipped, or delivered?
    status = Column(String, default="pending", nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=text('now()'), nullable=False)

    # 4. Optional: Which size do they want?
    # size_name = Column(String, nullable=True)


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    
    # NOTE: Using "Products.id" with a capital 'P' exactly like we fixed earlier!
    product_id = Column(Integer, ForeignKey("Products.id", ondelete="CASCADE"), nullable=False)
    
    quantity = Column(Integer, nullable=False)
    
    # We save the price *at the moment of purchase* in case the product goes on sale later!
    item_price = Column(Integer, nullable=False)

    # 4. Optional: Which size do they want?
    size_name = Column(String, nullable=True)



class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    
    # 1. Who wrote the review?
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # 2. Which product is it for? (Using capital 'P' for Products to match your database!)
    product_id = Column(Integer, ForeignKey("Products.id", ondelete="CASCADE"), nullable=False)
    
    # 3. The actual review data
    rating = Column(Integer, nullable=False)
    comment = Column(String, nullable=True)
    
    created_at = Column(TIMESTAMP(timezone=True), server_default=text('now()'), nullable=False)

class Address(Base):
    __tablename__ = "addresses"

    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    street_address = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    pincode = Column(String, nullable=False)
    is_default = Column(Boolean, default=False)

    user = relationship("User", back_populates="addresses")

class WishlistItem(Base):
    __tablename__ = "wishlist_items"

    id = Column(Integer, primary_key=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("Products.id", ondelete="CASCADE"), nullable=False)

class CampaignImage(Base):
    __tablename__ = "campaign_images"

    id = Column(Integer, primary_key=True, index=True)
    image_url = Column(String, nullable=False)
# Category
#    ↑
#    │ category_id
#    │
# Product ─────────→ Brand
#    │
#    │ product_id
#    ↓
# ProductImage
#    │
#    ↓
# Supabase Storage URL


    # Category ←── Product ──→ Brand
    #             │
    #             ↓
    #       ProductImage
    #             │
    #             ↓
    #     Supabase Storage URL


#                                 SQLAlchemy
#                                    │
#                                    │
#                  Python Product ←──┼──→ PostgreSQL Products
#                                    │
        #                            │
        #                         id ↔ id
        #                       name ↔ name
        #                      price ↔ price
        #                      stock ↔ stock
