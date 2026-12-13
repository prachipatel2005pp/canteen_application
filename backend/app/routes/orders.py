from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from typing import List

from app.database.database import orders_collection, food_collection
from app.models.order import OrderCreate, OrderOut, OrderStatusUpdate
from app.routes.food import to_object_id
from app.utils.security import get_current_admin, get_current_user

router = APIRouter()


def to_order_out(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "user_id": doc.get("user_id", ""),
        "name": doc.get("name", "") or "",
        "items": doc.get("items", []),
        "total_amount": doc.get("total_amount", 0),
        "order_date": doc.get("order_date", datetime.utcnow()),
        "status": doc.get("status", "Pending")
    }


@router.post("", response_model=OrderOut, status_code=201)
async def create_order(
    order: OrderCreate,
    current_user: dict = Depends(get_current_user)
):
    """Price every line from the database so the bill cannot be forged."""

    priced_items = []
    total_amount = 0.0

    for line in order.items:

        food = await food_collection.find_one(
            {"_id": to_object_id(line.item_id)}
        )

        if not food:
            raise HTTPException(
                status_code=404,
                detail=f"Food item not found: {line.item_name}"
            )

        if not food.get("available", True):
            raise HTTPException(
                status_code=400,
                detail=f"{food['item_name']} is not available"
            )

        price = float(food["price"])
        total_amount += price * line.quantity

        priced_items.append({
            "item_id": str(food["_id"]),
            "item_name": food["item_name"],
            "price": price,
            "quantity": line.quantity
        })

    new_order = {
        "user_id": current_user.get("user_id"),
        "name": current_user.get("name", ""),
        "items": priced_items,
        "total_amount": round(total_amount, 2),
        "order_date": datetime.utcnow(),
        "status": "Pending"
    }

    result = await orders_collection.insert_one(new_order)

    created = await orders_collection.find_one(
        {"_id": result.inserted_id}
    )

    return to_order_out(created)


@router.get("", response_model=List[OrderOut])
async def list_orders(
    current_user: dict = Depends(get_current_user)
):
    """Admins see every order, users only their own."""

    query = {}

    if current_user.get("role") != "admin":
        query = {"user_id": current_user.get("user_id")}

    orders = []

    async for doc in orders_collection.find(query).sort("order_date", -1):
        orders.append(to_order_out(doc))

    return orders


@router.put("/{order_id}/cancel", response_model=OrderOut)
async def cancel_order(
    order_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Let a customer call off their own order while it is still Pending."""

    order = await orders_collection.find_one(
        {"_id": to_object_id(order_id)}
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    is_admin = current_user.get("role") == "admin"

    if not is_admin and order.get("user_id") != current_user.get("user_id"):
        raise HTTPException(
            status_code=403,
            detail="You can only cancel your own orders"
        )

    if order.get("status") != "Pending":
        raise HTTPException(
            status_code=400,
            detail=f"This order is already {order.get('status', 'processed')}"
        )

    updated = await orders_collection.find_one_and_update(
        {"_id": order["_id"]},
        {"$set": {"status": "Cancelled"}},
        return_document=True
    )

    return to_order_out(updated)


@router.delete("/{order_id}")
async def delete_order(
    order_id: str,
    admin: dict = Depends(get_current_admin)
):
    """Remove an order record entirely — admin housekeeping."""

    result = await orders_collection.delete_one(
        {"_id": to_object_id(order_id)}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return {"message": "Order deleted"}


@router.put("/{order_id}/status", response_model=OrderOut)
async def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    admin: dict = Depends(get_current_admin)
):

    updated = await orders_collection.find_one_and_update(
        {"_id": to_object_id(order_id)},
        {"$set": {"status": payload.status}},
        return_document=True
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return to_order_out(updated)
