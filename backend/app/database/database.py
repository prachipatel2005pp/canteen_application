from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URL = os.getenv(
    "MONGO_URL",
    "mongodb://localhost:27017"
)

DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "canteen_db"
)

client = AsyncIOMotorClient(MONGO_URL)

db = client[DATABASE_NAME]

users_collection = db["users"]
food_collection = db["food_items"]
orders_collection = db["orders"]
