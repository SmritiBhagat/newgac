from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Annotated

import jwt
import bcrypt
import httpx
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

# ------------------------------------------------------------------ config
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"
ADMIN_EMAIL = os.environ['ADMIN_EMAIL']
ADMIN_PASSWORD = os.environ['ADMIN_PASSWORD']

EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ['EMERGENT_EMAIL_KEY']
EMAIL_FROM_NAME = os.environ['EMAIL_FROM_NAME']
FIRM_NOTIFY_EMAIL = os.environ.get('FIRM_NOTIFY_EMAIL', 'delivered@resend.dev')

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ------------------------------------------------------------------ auth utils
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email,
               "exp": datetime.now(timezone.utc) + timedelta(hours=12), "type": "access"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"email": payload.get("email")}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ------------------------------------------------------------------ models
PRACTICE_AREAS = ["corporate", "real_estate", "family", "criminal", "immigration", "arbitration"]


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ConsultationCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    email: EmailStr
    phone: str
    practice_area: str
    preferred_date: Optional[str] = None
    preferred_time: Optional[str] = None
    message: str


class Consultation(ConsultationCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class StatusUpdate(BaseModel):
    status: str


# ------------------------------------------------------------------ email
async def send_email(to: str, subject: str, html: str, reply_to: Optional[str] = None):
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if reply_to:
        payload["contact_email"] = reply_to
    try:
        async with httpx.AsyncClient(timeout=30) as c:
            resp = await c.post(f"{EMAIL_BASE_URL}/api/v1/email/send",
                                headers={"X-Email-Key": EMAIL_KEY}, json=payload)
        resp.raise_for_status()
        return True
    except Exception as e:
        logger.error(f"Email send failed to {to}: {e}")
        return False


def _firm_notify_html(c: Consultation) -> str:
    area = c.practice_area.replace("_", " ").title()
    return f"""
    <table width="100%" style="font-family:Arial,sans-serif;color:#0A0A0A">
      <tr><td style="padding:16px 0;border-bottom:2px solid #C1A073">
        <h2 style="margin:0;font-size:20px">New Consultation Request</h2></td></tr>
      <tr><td style="padding:16px 0">
        <p><strong>Name:</strong> {c.name}</p>
        <p><strong>Email:</strong> {c.email}</p>
        <p><strong>Phone:</strong> {c.phone}</p>
        <p><strong>Practice Area:</strong> {area}</p>
        <p><strong>Preferred Date:</strong> {c.preferred_date or '—'}</p>
        <p><strong>Preferred Time:</strong> {c.preferred_time or '—'}</p>
        <p><strong>Message:</strong><br/>{c.message}</p>
      </td></tr>
    </table>"""


def _client_confirm_html(c: Consultation) -> str:
    return f"""
    <table width="100%" style="font-family:Arial,sans-serif;color:#0A0A0A">
      <tr><td style="padding:16px 0;border-bottom:2px solid #C1A073">
        <h2 style="margin:0;font-size:20px">Al Bayan Advocates &amp; Legal Consultants</h2></td></tr>
      <tr><td style="padding:16px 0">
        <p>Dear {c.name},</p>
        <p>Thank you for reaching out. We have received your consultation request and a member
        of our legal team will contact you shortly to confirm your appointment.</p>
        <p>We treat every matter with the discretion and diligence it deserves.</p>
        <p style="margin-top:24px">Warm regards,<br/><strong>Al Bayan Advocates &amp; Legal Consultants</strong><br/>Dubai · Abu Dhabi</p>
      </td></tr>
    </table>"""


# ------------------------------------------------------------------ routes
@api_router.get("/")
async def root():
    return {"message": "Al Bayan Legal API"}


@api_router.post("/auth/login")
async def login(body: LoginRequest, response: Response):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(str(user.get("id", email)), email)
    response.set_cookie(key="access_token", value=token, httponly=True,
                        secure=True, samesite="none", max_age=43200, path="/")
    return {"email": email, "name": user.get("name", "Admin"), "role": "admin", "token": token}


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"message": "Logged out"}


@api_router.get("/auth/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


@api_router.post("/consultations", response_model=Consultation)
async def create_consultation(body: ConsultationCreate):
    consult = Consultation(**body.model_dump())
    await db.consultations.insert_one(consult.model_dump())
    # fire notification emails (non-blocking failures are logged)
    await send_email(FIRM_NOTIFY_EMAIL, f"New Consultation — {consult.name}",
                     _firm_notify_html(consult), reply_to=consult.email)
    await send_email(consult.email, "We received your consultation request — Al Bayan Legal",
                     _client_confirm_html(consult))
    return consult


@api_router.get("/consultations", response_model=List[Consultation])
async def list_consultations(status: Optional[str] = None, admin: dict = Depends(get_current_admin)):
    query = {} if not status or status == "all" else {"status": status}
    docs = await db.consultations.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs


@api_router.get("/consultations/stats")
async def consultation_stats(admin: dict = Depends(get_current_admin)):
    pipeline = [{"$facet": {
        "by_status": [{"$group": {"_id": "$status", "count": {"$sum": 1}}}],
        "by_area": [{"$group": {"_id": "$practice_area", "count": {"$sum": 1}}}],
        "total": [{"$count": "count"}],
    }}]
    res = await db.consultations.aggregate(pipeline).to_list(1)
    facet = res[0] if res else {"by_status": [], "by_area": [], "total": []}
    status_counts = {d["_id"]: d["count"] for d in facet["by_status"]}
    area_counts = {d["_id"]: d["count"] for d in facet["by_area"]}
    total = facet["total"][0]["count"] if facet["total"] else 0
    return {
        "total": total,
        "new": status_counts.get("new", 0),
        "contacted": status_counts.get("contacted", 0),
        "scheduled": status_counts.get("scheduled", 0),
        "closed": status_counts.get("closed", 0),
        "by_area": {area: area_counts.get(area, 0) for area in PRACTICE_AREAS},
    }


@api_router.patch("/consultations/{consult_id}", response_model=Consultation)
async def update_consultation(consult_id: str, body: StatusUpdate, admin: dict = Depends(get_current_admin)):
    valid = {"new", "contacted", "scheduled", "closed"}
    if body.status not in valid:
        raise HTTPException(status_code=400, detail="Invalid status")
    res = await db.consultations.find_one_and_update(
        {"id": consult_id}, {"$set": {"status": body.status}}, return_document=True)
    if not res:
        raise HTTPException(status_code=404, detail="Consultation not found")
    res.pop("_id", None)
    return res


@api_router.delete("/consultations/{consult_id}")
async def delete_consultation(consult_id: str, admin: dict = Depends(get_current_admin)):
    res = await db.consultations.delete_one({"id": consult_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return {"message": "Deleted"}


app.include_router(api_router)

# Credentialed CORS: cookies use SameSite=None+Secure, so wildcard origins are
# invalid. Allow the explicit FRONTEND_URL plus any emergent preview/deployed
# subdomain via regex, keeping allow_credentials working in production.
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[os.environ.get('FRONTEND_URL', 'http://localhost:3000'), 'http://localhost:3000'],
    allow_origin_regex=r"https://.*\.emergentagent\.com",
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    existing = await db.users.find_one({"email": ADMIN_EMAIL})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "email": ADMIN_EMAIL,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "name": "Admin", "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user")
    elif not verify_password(ADMIN_PASSWORD, existing["password_hash"]):
        await db.users.update_one({"email": ADMIN_EMAIL},
                                  {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}})
        logger.info("Updated admin password")


@app.on_event("shutdown")
async def shutdown():
    client.close()
