from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from dependencies import get_current_user, require_admin
from models.category import Category
from models.user import User
from schemas.category import CategoryCreate, CategoryResponse



router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)


# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()





# Create category
@router.post("/", response_model=CategoryResponse)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    # Check for duplicate category name
    existing_category = db.query(Category).filter(
        Category.name == category.name
    ).first()

    if existing_category:
        raise HTTPException(
            status_code=409,
            detail="Category name already exists"
        )

    # Create new category
    new_category = Category(
        name=category.name,
        description=category.description
    )

    try:
        db.add(new_category)
        db.commit()
        db.refresh(new_category)

    except Exception:
        db.rollback()
        raise

    return new_category



# Get all categories
@router.get("/", response_model=list[CategoryResponse])
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    categories = db.query(Category).all()
    return categories



# Update category
@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    # Find the category
    existing_category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if existing_category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Check for duplicate category name
    duplicate_category = db.query(Category).filter(
        Category.name == category.name,
        Category.id != category_id
    ).first()

    if duplicate_category:
        raise HTTPException(
            status_code=409,
            detail="Category name already exists"
        )

    # Update category data
    existing_category.name = category.name
    existing_category.description = category.description

    try:
        db.commit()
        db.refresh(existing_category)

    except Exception:
        db.rollback()
        raise

    return existing_category

# Delete category
@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    existing_category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if existing_category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    if existing_category.products:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete category because it has products"
        )

    try:
        db.delete(existing_category)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Category deleted successfully"
    }