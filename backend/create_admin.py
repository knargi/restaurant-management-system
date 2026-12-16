
from getpass import getpass

from database import SessionLocal
from models.user import User, UserRole
from services.security import hash_password


db = SessionLocal()

try:
    username = input("Admin username: ").strip()
    full_name = input("Admin full name: ").strip()
    password = getpass("Admin password: ")
    confirm_password = getpass("Confirm password: ")

    if not username or not full_name or not password:
        raise ValueError("All fields are required")

    if password != confirm_password:
        raise ValueError("Passwords do not match")

    if db.query(User).filter(
        User.username == username
    ).first():
        raise ValueError("Username already exists")

    admin = User(
        full_name=full_name,
        username=username,
        hashed_password=hash_password(password),
        role=UserRole.ADMIN,
        is_active=True
    )

    db.add(admin)
    db.commit()

    print("Admin account created successfully!")

except Exception:
    db.rollback()
    raise

finally:
    db.close()

