
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from dependencies import get_db, get_current_user

from models.order import Order
from models.order_item import OrderItem
from models.product import Product

from schemas.order import OrderCreate, OrderResponse
from models.customer import Customer


router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)


@router.post("/", response_model=OrderResponse, status_code=201)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if not order_data.items:
        raise HTTPException(
            status_code=400,
            detail="Order must contain at least one item"
        )

    if order_data.order_type not in ["dine_in", "takeaway", "delivery"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid order type"
        )
    customer = None

    if order_data.order_type == "delivery":

        if not order_data.customer_id:
            raise HTTPException(
                status_code=400,
                detail="Customer is required for delivery orders"
            )

        if not order_data.delivery_address or not order_data.delivery_address.strip():
            raise HTTPException(
                status_code=400,
                detail="Delivery address is required"
            )

        customer = db.query(Customer).filter(
            Customer.id == order_data.customer_id
        ).first()

        if not customer:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )
    if order_data.payment_status not in ["paid", "unpaid"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid payment status"
    )

    order = Order(
        order_type=order_data.order_type,
        payment_method=order_data.payment_method,
        payment_status=order_data.payment_status,
        status="pending",
        total_amount=Decimal("0.00"),
        customer_id=customer.id if customer else None,
        delivery_address=(
            order_data.delivery_address.strip()
            if customer else None
        )
    )
    total = Decimal("0.00")

    try:
        for item_data in order_data.items:
            product = db.query(Product).filter(
                Product.id == item_data.product_id,
                Product.is_active == True
            ).first()

            if not product:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {item_data.product_id} not found or inactive"
                )

            unit_price = product.base_price
            subtotal = unit_price * item_data.quantity

            order.items.append(
                OrderItem(
                    product_id=product.id,
                    quantity=item_data.quantity,
                    unit_price=unit_price,
                    subtotal=subtotal
                )
            )

            total += subtotal

        order.total_amount = total

        db.add(order)
        db.commit()
        db.refresh(order)

        return order

    except Exception:
        db.rollback()
        raise


@router.patch("/{order_id}/complete", response_model=OrderResponse)
def complete_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending orders can be completed"
        )

    order.status = "completed"

    db.commit()
    db.refresh(order)

    return order



@router.get("/", response_model=list[OrderResponse])
def get_orders(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    orders = db.query(Order).order_by(
        Order.created_at.desc()
    ).all()

    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order

