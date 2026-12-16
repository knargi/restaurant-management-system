from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey
from datetime import datetime

from database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)

    category = Column(String(100), nullable=False)

    amount = Column(Numeric(10, 2), nullable=False)

    description = Column(String(500), nullable=True)

    expense_date = Column(DateTime, default=datetime.utcnow, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)