
from datetime import datetime, time, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from dependencies import get_db, get_current_user
from models.order import Order

from models.order_item import OrderItem
from models.product import Product
from models.customer import Customer
from models.expense import Expense
router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)

@router.get("/sales-summary")
def get_sales_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    now = datetime.now()

    today_start = datetime.combine(now.date(), time.min)
    tomorrow_start = today_start + timedelta(days=1)

    week_start = today_start - timedelta(days=6)

    month_start = today_start.replace(day=1)

    def get_sales(start_date, end_date):
        result = db.query(
            func.coalesce(func.sum(Order.total_amount), 0)
        ).filter(
            Order.status == "completed",
            Order.created_at >= start_date,
            Order.created_at < end_date
        ).scalar()

        return float(result)

    today_sales = get_sales(today_start, tomorrow_start)
    today_expenses = db.query(
        func.coalesce(func.sum(Expense.amount), 0)
    ).filter(
        Expense.expense_date >= today_start,
        Expense.expense_date < tomorrow_start
    ).scalar()

    net_today = today_sales - float(today_expenses)
    week_sales = get_sales(week_start, tomorrow_start)
    month_sales = get_sales(month_start, tomorrow_start)

    completed_orders = db.query(Order).filter(
    Order.status == "completed"
    ).count()

    today_completed_orders = db.query(Order).filter(
        Order.status == "completed",
        Order.created_at >= today_start,
        Order.created_at < tomorrow_start
    ).count()

    pending_orders = db.query(Order).filter(
        Order.status == "pending"
    ).count()

    unpaid_amount = db.query(
        func.coalesce(func.sum(Order.total_amount), 0)
    ).filter(
        Order.payment_status == "unpaid"
    ).scalar()

    return {
        "today_sales": today_sales,
        "week_sales": week_sales,
        "month_sales": month_sales,
        "completed_orders": completed_orders,
        "today_completed_orders": today_completed_orders,
        "pending_orders": pending_orders,
        "unpaid_amount": float(unpaid_amount),
        "today_expenses": float(today_expenses),
        "net_today": net_today,
        
    }


@router.get("/top-products")
def get_top_products(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    results = db.query(
        Product.id,
        Product.name,
        func.sum(OrderItem.quantity).label("total_quantity"),
        func.sum(OrderItem.subtotal).label("total_sales")
    ).join(
        OrderItem,
        OrderItem.product_id == Product.id
    ).join(
        Order,
        Order.id == OrderItem.order_id
    ).filter(
        Order.status == "completed"
    ).group_by(
        Product.id,
        Product.name
    ).order_by(
        func.sum(OrderItem.quantity).desc()
    ).limit(5).all()

    return [
        {
            "product_id": row.id,
            "product_name": row.name,
            "total_quantity": row.total_quantity,
            "total_sales": float(row.total_sales)
        }
        for row in results
    ]


@router.get("/payment-methods")
def get_payment_methods_report(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    cash_sales = db.query(
        func.coalesce(func.sum(Order.total_amount), 0)
    ).filter(
        Order.status == "completed",
        Order.payment_status == "paid",
        Order.payment_method == "cash"
    ).scalar()

    card_sales = db.query(
        func.coalesce(func.sum(Order.total_amount), 0)
    ).filter(
        Order.status == "completed",
        Order.payment_status == "paid",
        Order.payment_method == "card"
    ).scalar()

    paid_orders = db.query(Order).filter(
        Order.payment_status == "paid"
    ).count()

    unpaid_orders = db.query(Order).filter(
        Order.payment_status == "unpaid"
    ).count()

    return {
        "cash_sales": float(cash_sales),
        "card_sales": float(card_sales),
        "paid_orders": paid_orders,
        "unpaid_orders": unpaid_orders
    }

@router.get("/recent-orders")
def get_recent_orders(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    results = db.query(Order).order_by(
        Order.created_at.desc()
    ).limit(5).all()

    return [
        {
            "id": order.id,
            "customer": (
                order.customer.full_name
                if order.customer and order.customer.full_name
                else "عميل نقدي"
            ),
            "order_type": order.order_type,
            "total_amount": float(order.total_amount),
            "status": order.status,
            "created_at": order.created_at
        }
        for order in results
    ]



@router.get("/expenses-summary")
def get_expenses_summary(

    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    now = datetime.now()

    today_start = datetime.combine(now.date(), time.min)
    tomorrow_start = today_start + timedelta(days=1)
    month_start = today_start.replace(day=1)

    today_expenses = db.query(
        func.coalesce(func.sum(Expense.amount), 0)
    ).filter(
        Expense.expense_date >= today_start,
        Expense.expense_date < tomorrow_start
    ).scalar()

    month_expenses = db.query(
        func.coalesce(func.sum(Expense.amount), 0)
    ).filter(
        Expense.expense_date >= month_start,
        Expense.expense_date < tomorrow_start
    ).scalar()

    return {
        "today_expenses": float(today_expenses),
        "month_expenses": float(month_expenses)
    }

@router.get("/sales-last-7-days")
def get_sales_last_7_days(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    today = datetime.now().date()
    start_date = today - timedelta(days=6)

    results = db.query(
        func.date(Order.created_at).label("sales_date"),
        func.coalesce(func.sum(Order.total_amount), 0).label("total_sales")
    ).filter(
        Order.status == "completed",
        Order.created_at >= datetime.combine(start_date, time.min),
        Order.created_at < datetime.combine(
            today + timedelta(days=1), time.min
        )
    ).group_by(
        func.date(Order.created_at)
    ).all()

    sales_by_date = {
        str(row.sales_date): float(row.total_sales)
        for row in results
    }

    return [
        {
            "date": str(start_date + timedelta(days=i)),
            "total_sales": sales_by_date.get(
                str(start_date + timedelta(days=i)), 0
            )
        }
        for i in range(7)
    ]