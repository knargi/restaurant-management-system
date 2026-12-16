
from pydantic import BaseModel, Field
from typing import Optional


class CustomerCreate(BaseModel):
    full_name: Optional[str] = Field(default=None, max_length=150)
    phone: str = Field(min_length=7, max_length=20)
    address: Optional[str] = Field(default=None, max_length=500)


class CustomerResponse(BaseModel):
    id: int
    full_name: Optional[str]
    phone: str
    address: Optional[str]

    class Config:
        from_attributes = True
