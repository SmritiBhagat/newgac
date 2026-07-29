from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

# ------------------------------------------------------------------
# Config & DB
# ------------------------------------------------------------------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"
ACCESS_TOKEN_TTL_MIN = 60 * 24  # 1 day
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@example.com").lower()
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")
ADMIN_NAME = os.environ.get("ADMIN_NAME", "Admin")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("asset-mgmt")

app = FastAPI(title="IT Asset Management API")
api = APIRouter(prefix="/api")


# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def make_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_TTL_MIN),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


async def get_current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = auth[7:]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


async def log_activity(action: str, asset_id: Optional[str], asset_name: Optional[str],
                       actor: dict, notes: str = "", employee_name: Optional[str] = None):
    doc = {
        "id": str(uuid.uuid4()),
        "action": action,
        "asset_id": asset_id,
        "asset_name": asset_name,
        "actor_id": actor.get("id"),
        "actor_name": actor.get("name"),
        "employee_name": employee_name,
        "notes": notes,
        "created_at": now_iso(),
    }
    await db.activities.insert_one(doc)


# ------------------------------------------------------------------
# Models
# ------------------------------------------------------------------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: str
    created_at: str


class AuthOut(BaseModel):
    token: str
    user: UserOut


class CategoryIn(BaseModel):
    name: str
    icon: Optional[str] = "package"


class CategoryOut(BaseModel):
    id: str
    name: str
    icon: str
    created_at: str


class EmployeeIn(BaseModel):
    name: str
    email: EmailStr
    department: Optional[str] = ""
    position: Optional[str] = ""
    avatar_url: Optional[str] = ""


class EmployeeOut(EmployeeIn):
    id: str
    created_at: str


class AssetIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    tag: str
    name: str
    category_id: Optional[str] = None
    brand: Optional[str] = ""
    model: Optional[str] = ""
    serial_number: Optional[str] = ""
    status: str = "available"  # available | assigned | in_repair | retired
    purchase_date: Optional[str] = None
    purchase_cost: Optional[float] = 0
    warranty_expiry: Optional[str] = None
    notes: Optional[str] = ""
    image_url: Optional[str] = ""


class AssignIn(BaseModel):
    employee_id: str
    notes: Optional[str] = ""


class MaintenanceIn(BaseModel):
    type: str = "repair"
    description: str
    cost: float = 0
    date: Optional[str] = None
    performed_by: Optional[str] = ""


# ------------------------------------------------------------------
# Auth routes
# ------------------------------------------------------------------
@api.post("/auth/register", response_model=AuthOut)
async def register(body: RegisterIn):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_doc = {
        "id": str(uuid.uuid4()),
        "email": email,
        "name": body.name,
        "password_hash": hash_password(body.password),
        "role": "user",
        "created_at": now_iso(),
    }
    await db.users.insert_one(user_doc)
    token = make_token(user_doc["id"], email, "user")
    return {"token": token, "user": {k: user_doc[k] for k in ("id", "email", "name", "role", "created_at")}}


@api.post("/auth/login", response_model=AuthOut)
async def login(body: LoginIn):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = make_token(user["id"], user["email"], user["role"])
    return {
        "token": token,
        "user": {k: user[k] for k in ("id", "email", "name", "role", "created_at")},
    }


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return user


# ------------------------------------------------------------------
# Categories
# ------------------------------------------------------------------
@api.get("/categories", response_model=List[CategoryOut])
async def list_categories(_: dict = Depends(get_current_user)):
    return await db.categories.find({}, {"_id": 0}).sort("name", 1).to_list(500)


@api.post("/categories", response_model=CategoryOut)
async def create_category(body: CategoryIn, _: dict = Depends(require_admin)):
    if await db.categories.find_one({"name": body.name}):
        raise HTTPException(status_code=400, detail="Category name already exists")
    doc = {"id": str(uuid.uuid4()), "name": body.name, "icon": body.icon or "package",
           "created_at": now_iso()}
    await db.categories.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api.delete("/categories/{cid}")
async def delete_category(cid: str, _: dict = Depends(require_admin)):
    r = await db.categories.delete_one({"id": cid})
    if not r.deleted_count:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"ok": True}


# ------------------------------------------------------------------
# Employees
# ------------------------------------------------------------------
@api.get("/employees", response_model=List[EmployeeOut])
async def list_employees(_: dict = Depends(get_current_user)):
    return await db.employees.find({}, {"_id": 0}).sort("name", 1).to_list(1000)


@api.post("/employees", response_model=EmployeeOut)
async def create_employee(body: EmployeeIn, _: dict = Depends(require_admin)):
    if await db.employees.find_one({"email": body.email.lower()}):
        raise HTTPException(status_code=400, detail="Employee email already exists")
    doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": now_iso()}
    doc["email"] = doc["email"].lower()
    await db.employees.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api.put("/employees/{eid}", response_model=EmployeeOut)
async def update_employee(eid: str, body: EmployeeIn, _: dict = Depends(require_admin)):
    upd = body.model_dump()
    upd["email"] = upd["email"].lower()
    r = await db.employees.update_one({"id": eid}, {"$set": upd})
    if not r.matched_count:
        raise HTTPException(status_code=404, detail="Employee not found")
    return await db.employees.find_one({"id": eid}, {"_id": 0})


@api.delete("/employees/{eid}")
async def delete_employee(eid: str, _: dict = Depends(require_admin)):
    # unassign any assets referencing this employee
    await db.assets.update_many({"assigned_to": eid},
                                {"$set": {"assigned_to": None, "status": "available"}})
    r = await db.employees.delete_one({"id": eid})
    if not r.deleted_count:
        raise HTTPException(status_code=404, detail="Employee not found")
    return {"ok": True}


# ------------------------------------------------------------------
# Assets
# ------------------------------------------------------------------
async def _enrich_asset(a: dict) -> dict:
    if a.get("category_id"):
        cat = await db.categories.find_one({"id": a["category_id"]}, {"_id": 0, "name": 1, "icon": 1})
        a["category"] = cat
    else:
        a["category"] = None
    if a.get("assigned_to"):
        emp = await db.employees.find_one({"id": a["assigned_to"]},
                                          {"_id": 0, "name": 1, "email": 1, "department": 1})
        a["assignee"] = emp
    else:
        a["assignee"] = None
    return a


@api.get("/assets")
async def list_assets(
    _: dict = Depends(get_current_user),
    q: Optional[str] = None,
    status: Optional[str] = None,
    category_id: Optional[str] = None,
    assignee_id: Optional[str] = None,
):
    query = {}
    if status:
        query["status"] = status
    if category_id:
        query["category_id"] = category_id
    if assignee_id:
        query["assigned_to"] = assignee_id
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"tag": {"$regex": q, "$options": "i"}},
            {"brand": {"$regex": q, "$options": "i"}},
            {"model": {"$regex": q, "$options": "i"}},
            {"serial_number": {"$regex": q, "$options": "i"}},
        ]
    docs = await db.assets.find(query, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return [await _enrich_asset(d) for d in docs]


@api.post("/assets")
async def create_asset(body: AssetIn, actor: dict = Depends(require_admin)):
    if await db.assets.find_one({"tag": body.tag}):
        raise HTTPException(status_code=400, detail="Asset tag already exists")
    doc = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "assigned_to": None,
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    await db.assets.insert_one(doc)
    await log_activity("created", doc["id"], doc["name"], actor,
                       notes=f"Asset {doc['tag']} added")
    doc.pop("_id", None)
    return await _enrich_asset(doc)


@api.get("/assets/{aid}")
async def get_asset(aid: str, _: dict = Depends(get_current_user)):
    a = await db.assets.find_one({"id": aid}, {"_id": 0})
    if not a:
        raise HTTPException(status_code=404, detail="Asset not found")
    return await _enrich_asset(a)


@api.put("/assets/{aid}")
async def update_asset(aid: str, body: AssetIn, actor: dict = Depends(require_admin)):
    existing = await db.assets.find_one({"id": aid})
    if not existing:
        raise HTTPException(status_code=404, detail="Asset not found")
    upd = body.model_dump()
    upd["updated_at"] = now_iso()
    # tag uniqueness
    if upd["tag"] != existing["tag"] and await db.assets.find_one({"tag": upd["tag"]}):
        raise HTTPException(status_code=400, detail="Asset tag already exists")
    await db.assets.update_one({"id": aid}, {"$set": upd})
    updated = await db.assets.find_one({"id": aid}, {"_id": 0})
    await log_activity("updated", aid, updated["name"], actor, notes="Asset details updated")
    return await _enrich_asset(updated)


@api.delete("/assets/{aid}")
async def delete_asset(aid: str, actor: dict = Depends(require_admin)):
    a = await db.assets.find_one({"id": aid})
    if not a:
        raise HTTPException(status_code=404, detail="Asset not found")
    await db.assets.delete_one({"id": aid})
    await db.maintenance.delete_many({"asset_id": aid})
    await log_activity("deleted", aid, a.get("name"), actor, notes=f"Asset {a.get('tag')} deleted")
    return {"ok": True}


@api.post("/assets/{aid}/assign")
async def assign_asset(aid: str, body: AssignIn, actor: dict = Depends(require_admin)):
    a = await db.assets.find_one({"id": aid})
    if not a:
        raise HTTPException(status_code=404, detail="Asset not found")
    if a["status"] == "retired":
        raise HTTPException(status_code=400, detail="Cannot assign a retired asset")
    emp = await db.employees.find_one({"id": body.employee_id})
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    await db.assets.update_one(
        {"id": aid},
        {"$set": {"assigned_to": body.employee_id, "status": "assigned",
                  "updated_at": now_iso()}},
    )
    await log_activity("assigned", aid, a.get("name"), actor,
                       notes=body.notes or "", employee_name=emp.get("name"))
    return await _enrich_asset(await db.assets.find_one({"id": aid}, {"_id": 0}))


@api.post("/assets/{aid}/checkin")
async def checkin_asset(aid: str, actor: dict = Depends(require_admin)):
    a = await db.assets.find_one({"id": aid})
    if not a:
        raise HTTPException(status_code=404, detail="Asset not found")
    prev_emp = None
    if a.get("assigned_to"):
        e = await db.employees.find_one({"id": a["assigned_to"]})
        prev_emp = e.get("name") if e else None
    await db.assets.update_one(
        {"id": aid},
        {"$set": {"assigned_to": None, "status": "available",
                  "updated_at": now_iso()}},
    )
    await log_activity("checked_in", aid, a.get("name"), actor,
                       notes="Returned to inventory", employee_name=prev_emp)
    return await _enrich_asset(await db.assets.find_one({"id": aid}, {"_id": 0}))


@api.post("/assets/{aid}/maintenance")
async def add_maintenance(aid: str, body: MaintenanceIn, actor: dict = Depends(require_admin)):
    a = await db.assets.find_one({"id": aid})
    if not a:
        raise HTTPException(status_code=404, detail="Asset not found")
    doc = {
        "id": str(uuid.uuid4()),
        "asset_id": aid,
        **body.model_dump(),
        "date": body.date or now_iso(),
        "created_at": now_iso(),
    }
    await db.maintenance.insert_one(doc)
    await log_activity("maintenance", aid, a.get("name"), actor,
                       notes=f"{body.type}: {body.description}")
    doc.pop("_id", None)
    return doc


@api.get("/assets/{aid}/maintenance")
async def list_maintenance(aid: str, _: dict = Depends(get_current_user)):
    return await db.maintenance.find({"asset_id": aid}, {"_id": 0}).sort("date", -1).to_list(500)


# ------------------------------------------------------------------
# Dashboard / Reports
# ------------------------------------------------------------------
@api.get("/dashboard/stats")
async def dashboard_stats(_: dict = Depends(get_current_user)):
    total = await db.assets.count_documents({})
    by_status = {}
    for st in ["available", "assigned", "in_repair", "retired"]:
        by_status[st] = await db.assets.count_documents({"status": st})

    # by category
    cat_pipeline = [
        {"$group": {"_id": "$category_id", "count": {"$sum": 1},
                    "value": {"$sum": {"$ifNull": ["$purchase_cost", 0]}}}},
    ]
    cats_raw = await db.assets.aggregate(cat_pipeline).to_list(200)
    categories = await db.categories.find({}, {"_id": 0}).to_list(500)
    cat_map = {c["id"]: c["name"] for c in categories}
    by_category = []
    for row in cats_raw:
        cid = row["_id"]
        by_category.append({
            "category_id": cid,
            "category_name": cat_map.get(cid, "Uncategorized"),
            "count": row["count"],
            "value": round(row.get("value", 0) or 0, 2),
        })

    total_value_pipeline = [{"$group": {"_id": None, "v": {"$sum": {"$ifNull": ["$purchase_cost", 0]}}}}]
    tv = await db.assets.aggregate(total_value_pipeline).to_list(1)
    total_value = round(tv[0]["v"], 2) if tv else 0

    employees = await db.employees.count_documents({})

    activities = await db.activities.find({}, {"_id": 0}).sort("created_at", -1).limit(10).to_list(10)

    return {
        "total_assets": total,
        "by_status": by_status,
        "by_category": by_category,
        "total_value": total_value,
        "employees": employees,
        "recent_activity": activities,
    }


@api.get("/activities")
async def list_activities(_: dict = Depends(get_current_user), limit: int = Query(50, le=200)):
    return await db.activities.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)


# ------------------------------------------------------------------
# Startup: indexes + seed
# ------------------------------------------------------------------
DEFAULT_CATEGORIES = [
    ("Laptop", "laptop"),
    ("Monitor", "monitor"),
    ("Phone", "smartphone"),
    ("Tablet", "tablet"),
    ("Desktop", "desktop"),
    ("Keyboard", "keyboard"),
    ("Mouse", "mouse"),
    ("Headset", "headphones"),
    ("Printer", "printer"),
    ("Server", "server"),
    ("Networking", "wifi"),
    ("Accessory", "cable"),
]


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.assets.create_index("tag", unique=True)
    await db.assets.create_index("status")
    await db.assets.create_index("assigned_to")
    await db.employees.create_index("email", unique=True)
    await db.categories.create_index("name", unique=True)

    # Seed admin
    existing = await db.users.find_one({"email": ADMIN_EMAIL})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "name": ADMIN_NAME,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "role": "admin",
            "created_at": now_iso(),
        })
        logger.info(f"Seeded admin user: {ADMIN_EMAIL}")
    elif not verify_password(ADMIN_PASSWORD, existing["password_hash"]):
        await db.users.update_one({"email": ADMIN_EMAIL},
                                  {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}})
        logger.info("Admin password re-synced from env")

    # Seed categories
    for name, icon in DEFAULT_CATEGORIES:
        if not await db.categories.find_one({"name": name}):
            await db.categories.insert_one({
                "id": str(uuid.uuid4()),
                "name": name,
                "icon": icon,
                "created_at": now_iso(),
            })

    logger.info("Startup complete")


@app.on_event("shutdown")
async def shutdown():
    client.close()


@api.get("/")
async def root():
    return {"service": "IT Asset Management", "status": "ok"}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
