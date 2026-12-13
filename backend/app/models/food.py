from pydantic import BaseModel, Field
from typing import Optional

CATEGORIES = ["Meals", "Snacks", "Beverages", "Desserts"]


class FoodItemCreate(BaseModel):
    item_name: str = Field(..., min_length=1)
    price: float = Field(..., gt=0)
    category: str = Field("Meals")
    description: str = Field("", max_length=300)
    image: str = ""
    available: bool = True


class FoodItemUpdate(BaseModel):
    item_name: Optional[str] = Field(None, min_length=1)
    price: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    description: Optional[str] = Field(None, max_length=300)
    image: Optional[str] = None
    available: Optional[bool] = None


class FoodItemOut(BaseModel):
    id: str
    item_name: str
    price: float
    category: str = "Meals"
    description: str = ""
    image: str = ""
    available: bool = True
