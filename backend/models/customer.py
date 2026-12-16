
from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=True)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    address = Column(String(500), nullable=True)

    orders = relationship("Order", back_populates="customer")
