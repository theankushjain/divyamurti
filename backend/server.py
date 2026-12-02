from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import io
import re
import uuid
import asyncio
import logging
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from typing import Annotated, Any, List, Optional

import bcrypt
import jwt
import requests
from bson import ObjectId
from fastapi import FastAPI, APIRouter, Depends, File, HTTPException, Query, Request, Response, UploadFile
from motor.motor_asyncio import AsyncIOMotorClient
from PIL import Image
from pydantic import AliasChoices, BaseModel, BeforeValidator, ConfigDict, EmailStr, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
SITE_URL = os.environ['SITE_URL'].rstrip('/')
APP_NAME = os.environ['APP_NAME']
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
storage_key = None

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
    "idols": [IndexModel([("slug", ASCENDING)], name="slug", unique=True), IndexModel([("created_at", DESCENDING)], name="created")],
    "posts": [IndexModel([("slug", ASCENDING)], name="slug", unique=True), IndexModel([("created_at", DESCENDING)], name="created")],
    "enquiries": [IndexModel([("created_at", DESCENDING)], name="created"), IndexModel([("status", ASCENDING)], name="status")],
    "files": [IndexModel([("storage_path", ASCENDING)], name="path")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


# ---------- models ----------
PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: Optional[PyObjectId] = Field(default=None, validation_alias=AliasChoices("_id", "id"))

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        return self.model_dump(exclude={"id"})


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or uuid.uuid4().hex[:8]


class IdolIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: Optional[str] = None
    hi: str = ""
    deity: str = Field(min_length=2, max_length=60)
    description: str = ""
    sizes: List[str] = []
    size: str = ""
    finish: str = ""
    weight: str = ""
    lead_time: str = ""
    images: List[str] = []
    featured: bool = False
    published: bool = True


class Idol(BaseDocument, IdolIn):
    slug: str
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class PostIn(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    slug: Optional[str] = None
    category: str = "Guide"
    excerpt: str = ""
    content: str = ""
    cover: str = ""
    meta_title: str = ""
    meta_description: str = ""
    read_time: str = ""
    published: bool = True


class Post(BaseDocument, PostIn):
    slug: str
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=6, max_length=25)
    email: Optional[EmailStr] = None
    city: str = Field(default="", max_length=100)
    size: str = Field(default="", max_length=60)
    message: str = Field(default="", max_length=2000)
    idol_slug: str = Field(default="", max_length=120)
    source: str = Field(default="", max_length=40)


class Enquiry(BaseDocument):
    name: str
    phone: str
    email: Optional[str] = None
    city: str = ""
    size: str = ""
    message: str = ""
    idol_slug: str = ""
    idol_name: str = ""
    source: str = ""
    status: str = "new"
    notes: str = ""
    created_at: str = Field(default_factory=now_iso)


class EnquiryPatch(BaseModel):
    status: Optional[str] = Field(default=None, pattern="^(new|contacted|closed)$")
    notes: Optional[str] = None


class LoginIn(BaseModel):
    email: EmailStr
    password: str


# ---------- auth ----------
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(uid: str, kind: str, ttl: timedelta) -> str:
    return jwt.encode({"sub": uid, "type": kind, "exp": datetime.now(timezone.utc) + ttl}, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


def set_auth_cookies(resp: Response, uid: str):
    resp.set_cookie("access_token", make_token(uid, "access", timedelta(hours=2)), httponly=True, secure=True, samesite="none", max_age=7200, path="/")
    resp.set_cookie("refresh_token", make_token(uid, "refresh", timedelta(days=7)), httponly=True, secure=True, samesite="none", max_age=604800, path="/")


def decode(token: str, kind: str) -> dict:
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Session expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    if payload.get("type") != kind:
        raise HTTPException(401, "Invalid token type")
    return payload


async def current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    auth = request.headers.get("Authorization", "")
    if not token and auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        raise HTTPException(401, "Not authenticated")
    payload = decode(token, "access")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
    if not user or user.get("role") != "admin":
        raise HTTPException(401, "Not authorised")
    return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", "Admin"), "role": "admin"}


# ---------- storage ----------
def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    r = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ["EMERGENT_LLM_KEY"]}, timeout=30)
    r.raise_for_status()
    storage_key = r.json()["storage_key"]
    return storage_key


def put_object(path: str, data: bytes, ctype: str) -> dict:
    r = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(), "Content-Type": ctype}, data=data, timeout=120)
    if r.status_code == 404:
        r = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(True), "Content-Type": ctype}, data=data, timeout=120)
    r.raise_for_status()
    return r.json()


def get_object(path: str) -> tuple[bytes, str]:
    r = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    r.raise_for_status()
    return r.content, r.headers.get("Content-Type", "application/octet-stream")


# ---------- app ----------
app = FastAPI()
api = APIRouter(prefix="/api")


@api.get("/")
async def root():
    return {"message": "Divya Murti API"}


@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.lower()
    ident = f"{request.client.host if request.client else 'x'}:{email}"
    att = await db.login_attempts.find_one({"identifier": ident})
    if att and att.get("count", 0) >= 5 and att.get("until") and datetime.fromisoformat(att["until"]) > datetime.now(timezone.utc):
        raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        count = (att.get("count", 0) if att else 0) + 1
        await db.login_attempts.update_one({"identifier": ident}, {"$set": {"count": count, "until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}}, upsert=True)
        raise HTTPException(401, "Invalid email or password")
    await db.login_attempts.delete_many({"identifier": ident})
    set_auth_cookies(response, str(user["_id"]))
    return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", "Admin"), "role": user.get("role")}


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/", secure=True, samesite="none")
    response.delete_cookie("refresh_token", path="/", secure=True, samesite="none")
    return {"ok": True}


@api.get("/auth/me")
async def me(admin: dict = Depends(current_admin)):
    return admin


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(401, "No refresh token")
    payload = decode(token, "refresh")
    set_auth_cookies(response, payload["sub"])
    return {"ok": True}


# ----- public idols / posts / enquiries -----
@api.get("/idols")
async def list_idols(deity: Optional[str] = None, featured: Optional[bool] = None):
    q: dict[str, Any] = {"published": True}
    if deity:
        q["deity"] = deity
    if featured is not None:
        q["featured"] = featured
    docs = await db.idols.find(q).sort("created_at", ASCENDING).to_list(500)
    return [Idol.from_mongo(d) for d in docs]


@api.get("/idols/{slug}")
async def get_idol(slug: str):
    d = await db.idols.find_one({"slug": slug, "published": True})
    if not d:
        raise HTTPException(404, "Murti not found")
    return Idol.from_mongo(d)


@api.get("/posts")
async def list_posts():
    docs = await db.posts.find({"published": True}, {"content": 0}).sort("created_at", DESCENDING).to_list(500)
    return [Post.from_mongo(d) for d in docs]


@api.get("/posts/{slug}")
async def get_post(slug: str):
    d = await db.posts.find_one({"slug": slug, "published": True})
    if not d:
        raise HTTPException(404, "Article not found")
    return Post.from_mongo(d)


@api.post("/enquiries", status_code=201)
async def create_enquiry(body: EnquiryIn):
    idol_name = ""
    if body.idol_slug:
        idol = await db.idols.find_one({"slug": body.idol_slug}, {"name": 1})
        idol_name = idol["name"] if idol else ""
    enq = Enquiry(**body.model_dump(), idol_name=idol_name)
    await db.enquiries.insert_one(enq.to_mongo())
    return {"ok": True}


@api.get("/files/{path:path}")
async def serve_file(path: str):
    rec = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not rec:
        raise HTTPException(404, "File not found")
    data, ctype = await asyncio.to_thread(get_object, path)
    return Response(content=data, media_type=rec.get("content_type", ctype), headers={"Cache-Control": "public, max-age=31536000, immutable"})


@api.get("/sitemap.xml")
async def sitemap():
    urls = [("/", None), ("/murtis", None), ("/journal", None), ("/about", None)]
    urls += [(f"/murtis/{d['slug']}", d.get("updated_at")) for d in await db.idols.find({"published": True}, {"slug": 1, "updated_at": 1}).to_list(1000)]
    urls += [(f"/journal/{d['slug']}", d.get("updated_at")) for d in await db.posts.find({"published": True}, {"slug": 1, "updated_at": 1}).to_list(1000)]
    body = "".join(f"<url><loc>{SITE_URL}{u}</loc>" + (f"<lastmod>{m[:10]}</lastmod>" if m else "") + "</url>" for u, m in urls)
    xml = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{body}</urlset>'
    return Response(content=xml, media_type="application/xml")


# ----- admin -----
admin = APIRouter(prefix="/api/admin", dependencies=[Depends(current_admin)])


@admin.get("/stats")
async def stats():
    return {
        "enquiries": await db.enquiries.count_documents({}),
        "new_enquiries": await db.enquiries.count_documents({"status": "new"}),
        "idols": await db.idols.count_documents({}),
        "posts": await db.posts.count_documents({}),
    }


@admin.get("/enquiries")
async def admin_enquiries(status: Optional[str] = None):
    q = {"status": status} if status else {}
    docs = await db.enquiries.find(q).sort("created_at", DESCENDING).to_list(2000)
    return [Enquiry.from_mongo(d) for d in docs]


@admin.patch("/enquiries/{eid}")
async def patch_enquiry(eid: str, body: EnquiryPatch):
    upd = body.model_dump(exclude_none=True)
    d = await db.enquiries.find_one_and_update({"_id": ObjectId(eid)}, {"$set": upd}, return_document=True)
    if not d:
        raise HTTPException(404, "Enquiry not found")
    return Enquiry.from_mongo(d)


@admin.delete("/enquiries/{eid}")
async def delete_enquiry(eid: str):
    await db.enquiries.delete_one({"_id": ObjectId(eid)})
    return {"ok": True}


async def unique_slug(coll: str, base: str, exclude_id: Optional[str] = None) -> str:
    slug, i = base, 2
    while True:
        q: dict[str, Any] = {"slug": slug}
        if exclude_id:
            q["_id"] = {"$ne": ObjectId(exclude_id)}
        if not await db[coll].find_one(q, {"_id": 1}):
            return slug
        slug, i = f"{base}-{i}", i + 1


@admin.get("/idols")
async def admin_idols():
    return [Idol.from_mongo(d) for d in await db.idols.find().sort("created_at", DESCENDING).to_list(1000)]


@admin.post("/idols", status_code=201)
async def create_idol(body: IdolIn):
    slug = await unique_slug("idols", slugify(body.slug or body.name))
    idol = Idol(**body.model_dump(exclude={"slug"}), slug=slug)
    res = await db.idols.insert_one(idol.to_mongo())
    idol.id = str(res.inserted_id)
    return idol


@admin.put("/idols/{iid}")
async def update_idol(iid: str, body: IdolIn):
    slug = await unique_slug("idols", slugify(body.slug or body.name), iid)
    upd = {**body.model_dump(exclude={"slug"}), "slug": slug, "updated_at": now_iso()}
    d = await db.idols.find_one_and_update({"_id": ObjectId(iid)}, {"$set": upd}, return_document=True)
    if not d:
        raise HTTPException(404, "Murti not found")
    return Idol.from_mongo(d)


@admin.delete("/idols/{iid}")
async def delete_idol(iid: str):
    await db.idols.delete_one({"_id": ObjectId(iid)})
    return {"ok": True}


@admin.get("/posts")
async def admin_posts():
    return [Post.from_mongo(d) for d in await db.posts.find().sort("created_at", DESCENDING).to_list(1000)]


@admin.get("/posts/{pid}")
async def admin_post(pid: str):
    d = await db.posts.find_one({"_id": ObjectId(pid)})
    if not d:
        raise HTTPException(404, "Article not found")
    return Post.from_mongo(d)


@admin.post("/posts", status_code=201)
async def create_post(body: PostIn):
    slug = await unique_slug("posts", slugify(body.slug or body.title))
    post = Post(**body.model_dump(exclude={"slug"}), slug=slug)
    res = await db.posts.insert_one(post.to_mongo())
    post.id = str(res.inserted_id)
    return post


@admin.put("/posts/{pid}")
async def update_post(pid: str, body: PostIn):
    slug = await unique_slug("posts", slugify(body.slug or body.title), pid)
    upd = {**body.model_dump(exclude={"slug"}), "slug": slug, "updated_at": now_iso()}
    d = await db.posts.find_one_and_update({"_id": ObjectId(pid)}, {"$set": upd}, return_document=True)
    if not d:
        raise HTTPException(404, "Article not found")
    return Post.from_mongo(d)


@admin.delete("/posts/{pid}")
async def delete_post(pid: str):
    await db.posts.delete_one({"_id": ObjectId(pid)})
    return {"ok": True}


ALLOWED = {"image/jpeg", "image/png", "image/webp", "image/heic", "image/avif"}


@admin.post("/upload")
async def upload(file: UploadFile = File(...)):
    if (file.content_type or "") not in ALLOWED:
        raise HTTPException(400, "Please upload a JPG, PNG or WebP image")
    raw = await file.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(400, "Image must be under 15 MB")
    try:
        im = Image.open(io.BytesIO(raw))
        im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
        im.thumbnail((1600, 1600))
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=80)
    except Exception:
        raise HTTPException(400, "Could not read this image")
    path = f"{APP_NAME}/uploads/{uuid.uuid4()}.webp"
    result = await asyncio.to_thread(put_object, path, buf.getvalue(), "image/webp")
    await db.files.insert_one({"storage_path": result["path"], "original_filename": file.filename, "content_type": "image/webp", "size": result.get("size"), "is_deleted": False, "created_at": now_iso()})
    return {"url": f"/api/files/{result['path']}"}


app.include_router(api)
app.include_router(admin)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ['CORS_ORIGINS'].split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- seed ----------
SEED_IDOLS = [
    ("Siddhivinayak Ganesha", "ganesha", "श्री गणेश", "Ganesha", "ganesha", "24 in", ["12 in", "18 in", "24 in", "36 in"], "Gold leaf detailing", "~38 kg", True),
    ("Murlidhar Krishna", "krishna", "श्री कृष्ण", "Krishna", "krishna", "30 in", ["18 in", "24 in", "30 in", "48 in"], "Gold & natural colours", "~32 kg", True),
    ("Kamalasana Lakshmi", "lakshmi", "माँ लक्ष्मी", "Lakshmi", "lakshmi", "21 in", ["12 in", "15 in", "21 in", "30 in"], "Vermilion & gold", "~29 kg", True),
    ("Dhyana Shiva", "shiva", "महादेव", "Shiva", "shiva", "27 in", ["18 in", "27 in", "36 in"], "Pure white, minimal gold", "~41 kg", False),
    ("Simhavahini Durga", "durga", "माँ दुर्गा", "Durga", "durga", "30 in", ["18 in", "24 in", "30 in"], "Full colour & gold", "~45 kg", False),
    ("Ram Darbar", "ram-darbar", "राम दरबार", "Ram Darbar", "ramdarbar", "36 in", ["24 in", "36 in", "48 in"], "Gold leaf detailing", "~70 kg", False),
]

SIZE_GUIDE = """<p>A murti is not décor — it becomes the heart of the home. Before choosing a size, look at where your deity will live: the depth of the mandir, the height at which your family sits for aarti, and how the morning light falls.</p>
<h2>Start with the space</h2><p>Measure the inner height of your mandir and keep the murti to roughly two-thirds of it, leaving room for the crown, a chhatra and flowers. For wall-mounted mandirs, 9–15 inch murtis feel balanced; for dedicated pooja rooms, 18–30 inches create presence.</p>
<blockquote>Let the deity's eyes meet yours when you sit in prayer.</blockquote>
<h2>Height &amp; Vastu</h2><p>Traditional guidance places the murti so that its feet rest at the level of the devotee's chest when seated. The north-east corner of the home is considered most auspicious.</p>
<h2>Choosing a finish</h2><p>Pure white Makrana suits minimal interiors and meditative deities such as Shiva. Gold-leaf and natural colour finishes bring warmth to Ganesha, Lakshmi and Durga murtis.</p>"""

SEED_POSTS = [
    ("How to choose the right murti size for your home mandir", "size-guide", "Buying guide", "lakshmi", "6 min read", "Height, mandir depth and Vastu — a simple framework for picking a murti that feels right.", SIZE_GUIDE),
    ("Why Makrana marble is called the marble of the Taj", "makrana", "Material", "shiva", "5 min read", "What makes Makrana denser, whiter and longer-lasting than any other marble.",
     "<p>Makrana, a small town in Rajasthan, has supplied marble for centuries — including the stone of the Taj Mahal.</p><h2>Dense and non-porous</h2><p>Makrana marble has a high calcium content and very low porosity, so it resists stains and keeps its glow for generations.</p><h2>Why it suits murtis</h2><p>Its fine grain allows artisans to carve delicate ornaments, fingers and facial expressions without the stone chipping.</p>"),
    ("Vastu guide: which direction should Ganesha face?", "vastu-ganesha", "Vastu", "ganesha", "4 min read", "Placement, height and direction for your Ganesha murti, explained simply.",
     "<p>Ganesha is the remover of obstacles, so his placement at home is often the first question devotees ask.</p><h2>Direction</h2><p>Traditional Vastu guidance suggests placing the murti in the north-east, facing west or east, so that the devotee faces the deity while praying.</p><h2>Height</h2><p>Keep the murti raised on a clean platform, never directly on the floor.</p>"),
]


async def seed():
    email = os.environ["ADMIN_EMAIL"].lower()
    if not await db.users.find_one({"email": email}):
        await db.users.insert_one({"email": email, "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]), "name": "Admin", "role": "admin", "created_at": now_iso()})
    if await db.idols.count_documents({}) == 0:
        for name, slug, hi, deity, img, size, sizes, finish, w, feat in SEED_IDOLS:
            desc = f"Carved from a single block of white Makrana marble, finished by hand with {finish.lower()}. Suitable for home mandirs and temple sanctums."
            await db.idols.insert_one(Idol(name=name, slug=slug, hi=hi, deity=deity, description=desc, sizes=sizes, size=size, finish=finish, weight=w, images=[f"/preview/{img}.webp"], featured=feat).to_mongo())
    if await db.posts.count_documents({}) == 0:
        for title, slug, cat, img, rt, ex, content in SEED_POSTS:
            await db.posts.insert_one(Post(title=title, slug=slug, category=cat, cover=f"/preview/{img}.webp", read_time=rt, excerpt=ex, content=content, meta_description=ex).to_mongo())


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed()
    try:
        await asyncio.to_thread(init_storage)
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
