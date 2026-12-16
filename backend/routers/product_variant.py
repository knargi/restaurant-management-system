from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.product import Product
from models.product_variant import ProductVariant
from dependencies import get_current_user, require_admin
from models.user import User

from schemas.product_variant import (
    ProductVariantCreate,
    ProductVariantUpdate,
    ProductVariantResponse
)

router = APIRouter(
    prefix="/products/{product_id}/variants",
    tags=["Product Variants"]
)


# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Create product variant
@router.post("/", response_model=ProductVariantResponse)
def create_product_variant(
    product_id: int,
    variant: ProductVariantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    # Check if product exists
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    # Create variant
    new_variant = ProductVariant(
        product_id=product_id,
        name=variant.name,
        price=variant.price
    )

    try:
        db.add(new_variant)
        db.commit()
        db.refresh(new_variant)

    except Exception:
        db.rollback()
        raise

    return new_variant




# Get all variants for a product
@router.get("/", response_model=list[ProductVariantResponse])
def get_product_variants(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if product exists
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    # Get product variants
    variants = db.query(ProductVariant).filter(
        ProductVariant.product_id == product_id
    ).all()

    return variants


# Update product variant
@router.put("/{variant_id}", response_model=ProductVariantResponse)
def update_product_variant(
    product_id: int,
    variant_id: int,
    variant: ProductVariantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    # Find variant belonging to this product
    existing_variant = db.query(ProductVariant).filter(
        ProductVariant.id == variant_id,
        ProductVariant.product_id == product_id
    ).first()

    if existing_variant is None:
        raise HTTPException(
            status_code=404,
            detail="Product variant not found"
        )

    # Update variant data
    existing_variant.name = variant.name
    existing_variant.price = variant.price

    try:
        db.commit()
        db.refresh(existing_variant)

    except Exception:
        db.rollback()
        raise

    return existing_variant


# Delete product variant
@router.delete("/{variant_id}")
def delete_product_variant(
    product_id: int,
    variant_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    # Find variant belonging to this product
    existing_variant = db.query(ProductVariant).filter(
        ProductVariant.id == variant_id,
        ProductVariant.product_id == product_id
    ).first()

    if existing_variant is None:
        raise HTTPException(
            status_code=404,
            detail="Product variant not found"
        )

    try:
        db.delete(existing_variant)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Product variant deleted successfully"
    }