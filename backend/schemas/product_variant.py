from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductVariantCreate(BaseModel):
    name: str = Field(
        min_length=1,
        max_length=100
    )

    price: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )

class ProductVariantUpdate(ProductVariantCreate):
    pass

class ProductVariantResponse(BaseModel):
    id: int
    product_id: int
    name: str
    price: Decimal
    is_active: bool

    model_config = ConfigDict(from_attributes=True)