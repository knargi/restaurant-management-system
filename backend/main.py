from fastapi import FastAPI

from routers.category import router as category_router
from routers.product import router as product_router
from routers.product_variant import router as product_variant_router
from routers.auth import router as auth_router
from fastapi.middleware.cors import CORSMiddleware
from routers.order import router as order_router
from routers.user import router as user_router
from routers.customer import router as customer_router
from routers.report import router as report_router
from routers.expense import router as expense_router


app = FastAPI(
    title="Restaurant Management System",
    version="1.0.0"
)


# Register routers
app.include_router(category_router)
app.include_router(product_router)
app.include_router(product_variant_router)
app.include_router(auth_router)
app.include_router(order_router)
app.include_router(user_router)
app.include_router(customer_router)
app.include_router(report_router)
app.include_router(expense_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Restaurant Management System API is running"
    }