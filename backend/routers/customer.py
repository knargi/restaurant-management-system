
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from dependencies import get_db, get_current_user
from models.customer import Customer
from schemas.customer import CustomerCreate, CustomerResponse


router = APIRouter(prefix="/customers", tags=["Customers"])


@router.post("/", response_model=CustomerResponse, status_code=201)
def create_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    existing_customer = db.query(Customer).filter(
        Customer.phone == customer_data.phone
    ).first()

    if existing_customer:
        raise HTTPException(
            status_code=409,
            detail="Customer phone already exists"
        )

    customer = Customer(
        full_name=customer_data.full_name,
        phone=customer_data.phone,
        address=customer_data.address
    )

    db.add(customer)
    db.commit()
    db.refresh(customer)

    return customer


@router.get("/search", response_model=CustomerResponse)
def search_customer(
    phone: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    customer = db.query(Customer).filter(
        Customer.phone == phone
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return customer
