import bcrypt
import jwt
from datetime import datetime, timedelta, timezone

def hash_password(password: str) -> str:
    # 1. bcrypt needs the password to be in "bytes" (computer talk), not a normal string
    password_bytes = password.encode('utf-8')
    
    # 2. Generate a random "salt" (extra random characters to make the hash even stronger)
    salt = bcrypt.gensalt()
    
    # 3. Hash the password!
    hashed_password_bytes = bcrypt.hashpw(password_bytes, salt)
    
    # 4. Turn the "bytes" back into a normal string so we can save it in PostgreSQL
    return hashed_password_bytes.decode('utf-8')



def verify_password(plain_password: str, hashed_password: str) -> bool:
    # 1. Convert both the typed password and the saved hash into bytes
    password_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    
    # 2. Let bcrypt safely check if they match!
    return bcrypt.checkpw(password_bytes, hashed_bytes)
# We can't just use == to check passwords anymore because the database only has the scrambled version. bcrypt.checkpw()



# --- JWT TOKEN SETTINGS ---
# In a real app, this secret key is hidden in a .env file. For now, we hardcode it.
SECRET_KEY = "my_super_secret_e_commerce_key" 
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def create_access_token(data: dict):
    # Make a copy of the data (like the user's ID) so we don't accidentally change the original
    to_encode = data.copy()
    
    # Calculate exactly when this wristband should expire (30 minutes from now)
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    
    # Cryptographically sign the wristband using our SECRET_KEY
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return encoded_jwt