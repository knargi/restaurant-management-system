
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    order_type: str
    items: List[OrderItemCreate]
    payment_method: Optional[str] = None
    payment_status: str = "unpaid"
    customer_id: Optional[int] = None
    delivery_address: Optional[str] = None


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    quantity: int
    unit_price: float
    subtotal: float

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id: int
    order_type: str
    status: str
    payment_method: Optional[str]
    payment_status: str
    customer_id: Optional[int] = None
    delivery_address: Optional[str] = None
    total_amount: float
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True
