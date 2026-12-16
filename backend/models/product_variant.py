
from sqlalchemy import Column, Integer, String, Boolean, Numeric, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


class ProductVariant(Base):
    __tablename__ = "product_variants"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False
    )

    name = Column(String(100), nullable=False)

    price = Column(Numeric(10, 2), nullable=False)

    is_active = Column(Boolean, default=True)

    product = relationship("Product", back_populates="variants")
