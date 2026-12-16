from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict


class ExpenseCreate(BaseModel):
    category: str = Field(min_length=1, max_length=100)
    amount: Decimal = Field(gt=0)
    description: str | None = Field(default=None, max_length=500)
    expense_date: datetime | None = None


class ExpenseUpdate(BaseModel):
    category: str | None = Field(default=None, min_length=1, max_length=100)
    amount: Decimal | None = Field(default=None, gt=0)
    description: str | None = Field(default=None, max_length=500)
    expense_date: datetime | None = None


class ExpenseResponse(BaseModel):
    id: int
    category: str
    amount: Decimal
    description: str | None
    expense_date: datetime
    created_at: datetime
    created_by_id: int

    model_config = ConfigDict(from_attributes=True)