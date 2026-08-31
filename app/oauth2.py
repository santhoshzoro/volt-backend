from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import jwt
from sqlalchemy.orm import Session

# Import our database tools and settings
from app.database import get_db
from app import models, utils

# This is our bouncer. It looks specifically for a "Bearer" token in the headers.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="users/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    
    # 1. Setup the exact error we want to throw if the token is fake or expired
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # 2. Try to unlock the token using our SECRET_KEY
        payload = jwt.decode(token, utils.SECRET_KEY, algorithms=[utils.ALGORITHM])
        
        # 3. Pull the user_id out of the token
        user_id: int = payload.get("user_id")
        
        if user_id is None:
            raise credentials_exception
            
    except jwt.InvalidTokenError:
        # If the token is expired or fake, kick them out!
        raise credentials_exception
        
    # 4. Find the actual user in the database using that ID
    user = db.query(models.User).filter(models.User.id == user_id).first()
    
    if user is None:
        raise credentials_exception
        
    # 5. Return the full user object to whatever router asked for it
    return user






    # --- SUPER BOUNCER (ADMIN ONLY) ---

def get_current_admin(current_user: models.User = Depends(get_current_user)):
    # 1. This bouncer already ran get_current_user, so we know they are logged in!
    
    # 2. Now we check for the admin badge
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action"
        )
        
    # 3. If they are an admin, let them through!
    return current_user