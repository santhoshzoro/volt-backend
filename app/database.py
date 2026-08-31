import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base


# Load .env
load_dotenv()

# Get database URL
DATABASE_URL = os.getenv("DATABASE_URL")


# Create database connection
engine = create_engine(
    DATABASE_URL,
    connect_args={"prepare_threshold": None}
)


# Create Base
Base = declarative_base()


# Create Session
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()   