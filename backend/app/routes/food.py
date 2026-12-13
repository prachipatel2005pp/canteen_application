from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from bson.errors import InvalidId
from typing import List

from app.database.database import food_collection
from app.models.food import (
    FoodItemCreate,
    FoodItemUpdate,
    FoodItemOut
)
from app.utils.security import get_current_admin, get_current_user

router = APIRouter()


def to_food_out(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "item_name": doc.get("item_name", ""),
        "price": doc.get("price", 0),
        "category": doc.get("category", "Meals") or "Meals",
        "description": doc.get("description", "") or "",
        "image": doc.get("image", "") or "",
        "available": doc.get("available", True)
    }


def to_object_id(item_id: str) -> ObjectId:
    try:
        return ObjectId(item_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid item id"
        )


@router.get("", response_model=List[FoodItemOut])
async def list_food_items(
    current_user: dict = Depends(get_current_user)
):
    """Admins see every item, users only the available ones."""

    query = {}

    if current_user.get("role") != "admin":
        query = {"available": True}

    items = []

    async for doc in food_collection.find(query).sort("item_name", 1):
        items.append(to_food_out(doc))

    return items


@router.post("", response_model=FoodItemOut, status_code=201)
async def create_food_item(
    item: FoodItemCreate,
    admin: dict = Depends(get_current_admin)
):

    result = await food_collection.insert_one(item.model_dump())

    created = await food_collection.find_one(
        {"_id": result.inserted_id}
    )

    return to_food_out(created)


@router.put("/{item_id}", response_model=FoodItemOut)
async def update_food_item(
    item_id: str,
    item: FoodItemUpdate,
    admin: dict = Depends(get_current_admin)
):

    changes = item.model_dump(exclude_unset=True, exclude_none=True)

    if not changes:
        raise HTTPException(
            status_code=400,
            detail="No fields to update"
        )

    updated = await food_collection.find_one_and_update(
        {"_id": to_object_id(item_id)},
        {"$set": changes},
        return_document=True
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Food item not found"
        )

    return to_food_out(updated)


@router.delete("/{item_id}")
async def delete_food_item(
    item_id: str,
    admin: dict = Depends(get_current_admin)
):

    result = await food_collection.delete_one(
        {"_id": to_object_id(item_id)}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Food item not found"
        )

    return {"message": "Food item deleted"}
