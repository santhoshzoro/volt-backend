from app.models import Product
from app.database import SessionLocal


db = SessionLocal()

product = Product(
    name="shir",
    price=700,
    stock=10
)

db.add(product)

db.commit()

db.close()

print("Product saved successfully!")