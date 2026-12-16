from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from dependencies import get_current_user, require_admin
from models.user import User

from database import SessionLocal
from models.category import Category
from models.product import Product
from schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse
)


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Create product
@router.post("/", response_model=ProductResponse)
def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)

):
    # Check if category exists
    category = db.query(Category).filter(
        Category.id == product.category_id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Create product
    new_product = Product(
        category_id=product.category_id,
        name=product.name,
        description=product.description,
        base_price=product.base_price,
        image_url=product.image_url
    )

    try:
        db.add(new_product)
        db.commit()
        db.refresh(new_product)

    except Exception:
        db.rollback()
        raise

    return new_product

# Get all products
@router.get("/", response_model=list[ProductResponse])
def get_products(db: Session = Depends(get_db),
                 current_user: User = Depends(get_current_user)):
    products = db.query(Product).all()
    return products

# Update product
@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)

):
    # Find product
    existing_product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if existing_product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    # Check if new category exists
    category = db.query(Category).filter(
        Category.id == product.category_id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Update product data
    existing_product.category_id = product.category_id
    existing_product.name = product.name
    existing_product.description = product.description
    existing_product.base_price = product.base_price
    existing_product.image_url = product.image_url

    try:
        db.commit()
        db.refresh(existing_product)

    except Exception:
        db.rollback()
        raise

    return existing_product


# Delete product
@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)

):
    # Find product
    existing_product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if existing_product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    try:
        db.delete(existing_product)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Product deleted successfully"
    }