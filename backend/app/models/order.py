from pydantic import BaseModel, Field
from typing import List
from datetime import datetime


class OrderItem(BaseModel):
    item_id: str
    item_name: str
    price: float = Field(..., gt=0)
    quantity: int = Field(..., gt=0)


class OrderCreate(BaseModel):
    items: List[OrderItem] = Field(..., min_length=1)


class OrderStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(Pending|Completed|Cancelled)$")


class OrderOut(BaseModel):
    id: str
    user_id: str
    name: str = ""
    items: List[OrderItem]
    total_amount: float
    order_date: datetime
    status: str
