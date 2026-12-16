
from pydantic import BaseModel, Field, ConfigDict


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=8)
    role: str = "cashier"


class UserResponse(BaseModel):
    id: int
    full_name: str
    username: str
    role: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)

class PasswordReset(BaseModel):
    new_password: str = Field(min_length=8)