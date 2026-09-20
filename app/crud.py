from sqlalchemy.orm import Session, joinedload, selectinload

from app.models import Product, ProductImage, Category, Brand
from app import models
from app.schemas import ProductCreate, ProductUpdate, ProductImageCreate, ProductImageUpdate
from app.utils import hash_password



def get_products(
    db: Session,
    category_id: int | None = None,
    brand_id: int | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 10,
    sort_by: str = "id",
    order: str = "asc"
):
    query = db.query(Product).options(
        joinedload(Product.category),
        joinedload(Product.brand),
        selectinload(Product.images),
        selectinload(Product.sizes)
    )

    if category_id is not None:
        query = query.filter(Product.category_id == category_id)

    if brand_id is not None:
        query = query.filter(Product.brand_id == brand_id)

    if search is not None:
        query = query.filter(Product.name.ilike(f"%{search}%"))

    if sort_by == "price":
        sort_column = Product.price

    elif sort_by == "name":
        sort_column = Product.name

    else:
        sort_column = Product.id

    if order == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column)

    return query.offset(skip).limit(limit).all()


def create_product(db: Session, product: schemas.ProductCreate):
    # 1. Create the main product record
    new_product = models.Product(
        name=product.name,
        price=product.price,
        stock=product.stock,
        category_id=product.category_id,
        brand_id=product.brand_id
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    # 2. Loop through and save specific sizes if provided
    if hasattr(product, 'sizes') and product.sizes:
        for size in product.sizes:
            new_size = models.ProductSize(
                product_id=new_product.id,
                size_name=size.size_name,
                stock=size.stock
            )
            db.add(new_size)
        db.commit()
        db.refresh(new_product)

    return new_product


def get_product(db: Session, product_id: int):

    return db.query(Product).options(
        joinedload(Product.category),
        joinedload(Product.brand),
        selectinload(Product.images),
        selectinload(Product.sizes)
    ).filter(
        Product.id == product_id
    ).first()


def update_product(
    db: Session,
    product_id: int,
    product_data: ProductUpdate
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:
        return None

    product.name = product_data.name
    product.price = product_data.price
    product.stock = product_data.stock

    db.commit()
    db.refresh(product)

    return product


def delete_product(db: Session, product_id: int):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:
        return None

    db.delete(product)
    db.commit()

    return product

def create_product_image(db: Session, image: ProductImageCreate):

    new_image = ProductImage(
        product_id=image.product_id,
        image_url=image.image_url,
        display_order=image.display_order
    )

    db.add(new_image)
    db.commit()
    db.refresh(new_image)

    return new_image

def get_product_images(db: Session, product_id: int):

    return (
        db.query(ProductImage)
        .filter(ProductImage.product_id == product_id)
        .order_by(ProductImage.display_order)
        .all()
    )

def delete_product_image(db: Session, image_id: int):
    # Step 1: Find the specific image by its ID
    image = db.query(ProductImage).filter(
        ProductImage.id == image_id
    ).first()

    # Step 2: If we can't find it, return None so our API knows it's missing
    if image is None:
        return None

    # Step 3: Delete it from the database and save (commit) the change
    db.delete(image)
    db.commit()

    return image

def update_product_image(
    db: Session,
    image_id: int,
    image_data: ProductImageUpdate
):
    # Step 1: Find the image in the database by its ID
    image = db.query(ProductImage).filter(
        ProductImage.id == image_id
    ).first()

    # Step 2: If we can't find it, return None
    if image is None:
        return None

    # Step 3: Check if the user wants to change the URL
    if image_data.image_url is not None:
        image.image_url = image_data.image_url

    # Step 4: Check if the user wants to change the display order
    if image_data.display_order is not None:
        image.display_order = image_data.display_order

    # Step 5: Save the changes to the database
    db.commit()
    db.refresh(image)

    return image
def get_categories(db: Session):
    return db.query(Category).all()


def get_brands(db: Session):
    return db.query(Brand).all()



# --- USER CRUD FUNCTIONS -----------------------------------------------------

def get_user_by_email(db: Session, email: str):
    # Search the database to see if this email already exists
    return db.query(models.User).filter(models.User.email == email).first()


def create_user(db: Session, user: schemas.UserCreate):
    # 1. Scramble the password using our new tool
    hashed_pwd = hash_password(user.password)
    
    # 2. Create the user object, but REPLACE the real password with the scrambled one
    new_user = models.User(
        email=user.email,
        password=hashed_pwd,
        name=user.name
    )
    
    # 3. Save to database
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


# --- CART CRUD FUNCTIONS -----------------------------------------------------

def add_to_cart(db: Session, user_id: int, cart_item: schemas.CartItemCreate):
    # 1. Check if the user already has this exact product in their cart
    existing_item = db.query(models.CartItem).filter(
        models.CartItem.user_id == user_id,
        models.CartItem.product_id == cart_item.product_id
    ).first()

    if existing_item:
        # 2. If it is already in the cart, just increase the quantity!
        existing_item.quantity += cart_item.quantity
        db.commit()
        db.refresh(existing_item)
        return existing_item
    else:
        # 3. If it is a new item, create a brand new row in the database
        new_item = models.CartItem(
            user_id=user_id,
            product_id=cart_item.product_id,
            quantity=cart_item.quantity,
            size_name=cart_item.size_name
        )
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
        return new_item


def get_cart_items(db: Session, user_id: int):
    # Fetch every item in the cart that belongs to this specific user
    return db.query(models.CartItem).filter(models.CartItem.user_id == user_id).all()


# --- ORDER & CHECKOUT CRUD FUNCTIONS -----------------------------------------------------

def create_order(db: Session, user_id: int):
    # 1. Get everything currently in the user's cart
    cart_items = db.query(models.CartItem).filter(models.CartItem.user_id == user_id).all()
    
    # If their cart is empty, we can't let them check out!
    if not cart_items:
        return None

    total_price = 0
    order_items_data = []

    # 2. Batch fetch products in cart to calculate total cost without per-item queries
    product_ids = [item.product_id for item in cart_items]
    products_map = {p.id: p for p in db.query(models.Product).filter(models.Product.id.in_(product_ids)).all()}

    for item in cart_items:
        product = products_map.get(item.product_id)
        if product:
            item_cost = product.price * item.quantity
            total_price += item_cost
            
            # Temporarily save this data so we can build the receipt later
            order_items_data.append({
                "product_id": item.product_id,
                "quantity": item.quantity,
                "item_price": product.price
            })

    # 3. Create the main Order (the receipt)
    new_order = models.Order(user_id=user_id, total_price=total_price)
    db.add(new_order)
    db.commit()
    db.refresh(new_order) # We refresh to get the brand new new_order.id!

    # 4. Create the individual Order Items (the receipt lines)
    for data in order_items_data:
        order_item = models.OrderItem(
            order_id=new_order.id,
            product_id=data["product_id"],
            quantity=data["quantity"],
            item_price=data["item_price"]
        )
        db.add(order_item)

    # 5. Empty the user's shopping cart!
    db.query(models.CartItem).filter(models.CartItem.user_id == user_id).delete()
    
    db.commit() # One final save for the order items and the emptied cart
    
    # We will need to return the order along with its items
    # (We will do a quick database query to grab the newly created items for the receipt)
    order_items_db = db.query(models.OrderItem).filter(models.OrderItem.order_id == new_order.id).all()
    new_order.items = order_items_db
    
    return new_order


def get_user_orders(db: Session, user_id: int):
    # Fetch a user's entire order history with items eager-loaded in a single query
    return db.query(models.Order).options(
        selectinload(models.Order.items)
    ).filter(models.Order.user_id == user_id).all()


# --- REVIEW CRUD FUNCTIONS ---

def create_review(db: Session, user_id: int, review: schemas.ReviewCreate):
    # Create the new review in the database
    new_review = models.Review(
        user_id=user_id,
        product_id=review.product_id,
        rating=review.rating,
        comment=review.comment
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    
    return new_review


def get_product_reviews(db: Session, product_id: int):
    # Fetch every review that belongs to this specific product
    return db.query(models.Review).filter(models.Review.product_id == product_id).all()

def create_user_address(db: Session, address: schemas.AddressCreate, user_id: int):
    # If this is the first address or marked default, we could toggle others to False here
    new_address = models.Address(**address.model_dump(), user_id=user_id)
    db.add(new_address)
    db.commit()
    db.refresh(new_address)
    return new_address

def get_user_addresses(db: Session, user_id: int):
    return db.query(models.Address).filter(models.Address.user_id == user_id).all()

def add_to_wishlist(db: Session, user_id: int, item: schemas.WishlistCreate):
    # Check if it already exists to prevent duplicates
    existing = db.query(models.WishlistItem).filter(
        models.WishlistItem.user_id == user_id, 
        models.WishlistItem.product_id == item.product_id
    ).first()
    if existing:
        return existing
        
    new_item = models.WishlistItem(user_id=user_id, product_id=item.product_id)
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item
 
def get_wishlist(db: Session, user_id: int):
    return db.query(models.WishlistItem).filter(models.WishlistItem.user_id == user_id).all()

def remove_from_wishlist(db: Session, user_id: int, product_id: int):
    item = db.query(models.WishlistItem).filter(
        models.WishlistItem.user_id == user_id, 
        models.WishlistItem.product_id == product_id
    ).first()
    
    if item:
        db.delete(item)
        db.commit()
    return True