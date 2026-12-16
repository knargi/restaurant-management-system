from decimal import Decimal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator
)


class ProductCreate(BaseModel):
    category_id: int

    name: str = Field(
        min_length=1,
        max_length=150
    )

    description: str | None = Field(
        default=None,
        max_length=255
    )

    base_price: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )

    image_url: str | None = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Product name cannot be empty")

        return value


class ProductUpdate(ProductCreate):
    pass


class ProductResponse(BaseModel):
    id: int
    category_id: int
    name: str
    description: str | None
    base_price: Decimal
    image_url: str | None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)