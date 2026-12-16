
from sqlalchemy import Column, Integer, String, Boolean, Numeric, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


class Product(Base):
    __tablename__ = "products"
    variants = relationship("ProductVariant", back_populates="product")

    id = Column(Integer, primary_key=True, index=True)

    category_id = Column(
        Integer,
        ForeignKey("categories.id"),
        nullable=False
    )

    name = Column(String(150), nullable=False)
    description = Column(String(255), nullable=True)

    base_price = Column(Numeric(10, 2), nullable=False)

    image_url = Column(String(500), nullable=True)

    is_active = Column(Boolean, default=True)

    category = relationship("Category", back_populates="products")
