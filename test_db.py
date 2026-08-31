from app.database import engine

try:
    with engine.connect() as connection:
        print("🎉 Connected to Supabase Successfully!")
except Exception as e:
    print("Connection Failed!")
    print(e)