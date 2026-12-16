from sqlalchemy import Column, Integer, String, Boolean, Enum
from database import Base
import enum


class UserRole(enum.Enum):
    ADMIN = "admin"
    CASHIER = "cashier"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(150), nullable=False)

    username = Column(String(100), unique=True, nullable=False, index=True)

    hashed_password = Column(String(255), nullable=False)

    role = Column(
        Enum(UserRole),
        nullable=False,
        default=UserRole.CASHIER
    )
    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )