
from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from database import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)

    order_type = Column(String(20), nullable=False)
    status = Column(String(20), default="pending", nullable=False)

    payment_method = Column(String(20), nullable=True)
    payment_status = Column(
    String(20),
    default="unpaid",
    nullable=False
)
    total_amount = Column(Numeric(10, 2), default=0, nullable=False)

    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    delivery_address = Column(String(500), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )

    customer = relationship("Customer", back_populates="orders")
