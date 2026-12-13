from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.responses import Response
from contextlib import asynccontextmanager
from pathlib import Path

from app.database.database import food_collection
from app.routes import auth, food, orders

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


class CachedStatic(StaticFiles):
    """Menu photos never change under a given name, so let the browser keep them."""

    def file_response(self, *args, **kwargs) -> Response:
        response = super().file_response(*args, **kwargs)
        response.headers["Cache-Control"] = "public, max-age=604800, immutable"
        return response

SEED_ITEMS = [
    {
        "item_name": "Veg Thali",
        "price": 120.0,
        "category": "Meals",
        "description": "Dal, rice, seasonal sabzi, two rotis and salad.",
        "image": "/static/food/veg-thali.webp",
        "available": True
    },
    {
        "item_name": "Paneer Butter Masala",
        "price": 150.0,
        "category": "Meals",
        "description": "Creamy tomato gravy with soft paneer cubes.",
        "image": "/static/food/paneer-butter-masala.webp",
        "available": True
    },
    {
        "item_name": "Chicken Biryani",
        "price": 180.0,
        "category": "Meals",
        "description": "Long grain rice layered with spiced chicken.",
        "image": "/static/food/chicken-biryani.webp",
        "available": True
    },
    {
        "item_name": "Masala Dosa",
        "price": 90.0,
        "category": "Meals",
        "description": "Crisp dosa with potato masala, sambar and chutney.",
        "image": "/static/food/masala-dosa.webp",
        "available": True
    },
    {
        "item_name": "Pav Bhaji",
        "price": 100.0,
        "category": "Meals",
        "description": "Buttery mashed vegetable curry with toasted pav.",
        "image": "/static/food/pav-bhaji.webp",
        "available": True
    },
    {
        "item_name": "Samosa",
        "price": 20.0,
        "category": "Snacks",
        "description": "Two crisp samosas with mint and tamarind chutney.",
        "image": "/static/food/samosa.webp",
        "available": True
    },
    {
        "item_name": "Vada Pav",
        "price": 25.0,
        "category": "Snacks",
        "description": "Mumbai classic with garlic chutney and fried chilli.",
        "image": "/static/food/vada-pav.webp",
        "available": True
    },
    {
        "item_name": "Veg Sandwich",
        "price": 45.0,
        "category": "Snacks",
        "description": "Grilled sandwich with vegetables and cheese.",
        "image": "/static/food/veg-sandwich.webp",
        "available": True
    },
    {
        "item_name": "Masala Chai",
        "price": 15.0,
        "category": "Beverages",
        "description": "Strong cutting chai brewed with ginger and cardamom.",
        "image": "/static/food/masala-chai.webp",
        "available": True
    },
    {
        "item_name": "Cold Coffee",
        "price": 60.0,
        "category": "Beverages",
        "description": "Chilled blended coffee with milk and ice.",
        "image": "/static/food/cold-coffee.webp",
        "available": True
    },
    {
        "item_name": "Fresh Lime Soda",
        "price": 35.0,
        "category": "Beverages",
        "description": "Sweet or salted, served chilled with soda.",
        "image": "/static/food/fresh-lime-soda.webp",
        "available": True
    },
    {
        "item_name": "Gulab Jamun",
        "price": 40.0,
        "category": "Desserts",
        "description": "Two warm jamuns soaked in cardamom syrup.",
        "image": "/static/food/gulab-jamun.webp",
        "available": True
    }
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Seed missing menu items and enrich ones created before these fields existed."""

    for item in SEED_ITEMS:

        existing = await food_collection.find_one(
            {"item_name": item["item_name"]}
        )

        if existing is None:
            await food_collection.insert_one(dict(item))
            continue

        # Earlier versions pointed at images.unsplash.com. Those cost a round
        # trip to the internet on every card, and one of the ids had rotted to a
        # 404, so move any remaining remote seed photo onto the local file.
        current_image = existing.get("image") or ""

        if "images.unsplash.com" in current_image or "picsum.photos" in current_image:
            await food_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": {"image": item["image"]}}
            )

        # An empty description marks a row from the original seed, which had no
        # category, description or photo. Fill those in without touching the
        # price or availability an admin may have already set.
        if not existing.get("description"):
            await food_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": {
                    "category": item["category"],
                    "description": item["description"],
                    "image": existing.get("image") or item["image"]
                }}
            )

    # Anything else (admin-created before categories existed) gets a default.
    await food_collection.update_many(
        {"$or": [
            {"category": {"$exists": False}},
            {"category": {"$in": [None, ""]}}
        ]},
        {"$set": {"category": "Meals"}}
    )

    await food_collection.update_many(
        {"description": {"$exists": False}},
        {"$set": {"description": ""}}
    )

    yield


app = FastAPI(
    title="Canteen Management API",
    version="1.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

if STATIC_DIR.is_dir():
    app.mount(
        "/static",
        CachedStatic(directory=str(STATIC_DIR)),
        name="static"
    )

app.include_router(
    auth.router,
    prefix="/auth",
    tags=["Auth"]
)

app.include_router(
    food.router,
    prefix="/food-items",
    tags=["Food Items"]
)

app.include_router(
    orders.router,
    prefix="/orders",
    tags=["Orders"]
)


@app.get("/", tags=["Health"])
async def health():
    return {"status": "ok", "service": "Canteen Management API"}
