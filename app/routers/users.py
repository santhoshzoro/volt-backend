from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils import verify_password, create_access_token

# Import our database tools and security guards
from app import crud, schemas, oauth2, models

# Create our "drawer" for users
router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

@router.post("", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    
    # Step 1: Check if this email is already in the database
    existing_user = crud.get_user_by_email(db, email=user.email)
    
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    
    # Step 2: If it is a new email, create the user account!
    return crud.create_user(db=db, user=user)



# #This is the URL POST /users.
# When data comes in, it immediately checks if the email already exists using the CRUD function
#  we just built. If it does, we return a 400 Bad Request error so the frontend can tell the user, "Hey, you already have an account!"
# If it is a new email, we send the data to crud.create_user() to hash the password and save it. Finally, notice the response_model=schemas.
# UserResponse. This is where Pydantic acts like a bouncer and strips the password out before sending the success message back!

@router.post("/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    
    # Step 1: Find the user by their email
    user = crud.get_user_by_email(db, email=user_credentials.email)
    
    # Step 2: If the email doesn't exist, kick them out securely
    if not user:
        raise HTTPException(status_code=401, detail="Invalid Credentials")
        
    # Step 3: Check if the password they typed matches the scrambled one in the database
    if not verify_password(user_credentials.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid Credentials")
        
    # Step 4: If everything matches, create the VIP wristband (JWT)!
    access_token = create_access_token(data={"user_id": user.id})
    
    return {"access_token": access_token, "token_type": "bearer"}

# secure "My Profile" endpoint
@router.get("/me", response_model=schemas.UserResponse)
def get_user_profile(current_user: models.User = Depends(oauth2.get_current_user)):
    
    # Because our bouncer (oauth2.get_current_user) did all the hard work, 
    # we already have the exact logged-in user object!
    return current_user