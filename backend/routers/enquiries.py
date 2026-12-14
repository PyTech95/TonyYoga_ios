"""Public enquiry / 'ask a question' capture (e.g. Teacher Training leads)."""
import csv
import io
from datetime import timedelta
from typing import Optional

from fastapi import Request, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

from core import api, db, gen_id, now_utc, require_role

VALID_STATUS = ("new", "handled", "archived")
SOURCE_LABELS = {"teacher_training": "Teacher training", "italy": "Italy championship", "private_session": "Private session",
                 "retreat": "Retreat", "website": "Website"}


class EnquiryIn(BaseModel):
    name: str
    email: str
    phone: Optional[str] = ""
    interest: Optional[str] = ""   # e.g. "200-hour", "300-hour", "General question"
    message: str
    source: Optional[str] = "teacher_training"


class StatusIn(BaseModel):
    status: str


@api.post("/enquiries")
async def create_enquiry(payload: EnquiryIn):
    """Capture a website enquiry, acknowledge the sender, and notify the team."""
    email = (payload.email or "").strip().lower()[:254]
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(400, "Please enter a valid email.")
    if not (payload.message or "").strip():
        raise HTTPException(400, "Please include a short message.")
    # One address can't flood the inbox: 6 enquiries a day.
    day_ago = (now_utc() - timedelta(days=1)).isoformat()
    if await db.enquiries.count_documents({"email": email, "created_at": {"$gte": day_ago}}) >= 6:
        raise HTTPException(429, "You've already sent several messages today. We'll answer them soon.")
    doc = {
        "id": gen_id(),
        "name": (payload.name or "").strip()[:120],
        "email": email,
        "phone": (payload.phone or "").strip()[:40],
        "interest": (payload.interest or "").strip()[:120],
        "message": payload.message.strip()[:4000],
        "source": ((payload.source or "teacher_training").strip() or "teacher_training")[:40],
        "status": "new",
        "created_at": now_utc().isoformat(),
    }
    await db.enquiries.insert_one({**doc})
    # The team sees it in the admin (bell + Enquiries) even when the site can't send email.
    try:
        from notify import notify_member
        who = f"{doc['name'] or 'A visitor'} ({email})"
        topic = doc["interest"] or SOURCE_LABELS.get(doc["source"], "Website")
        for admin in await db.users.find({"role": "admin", "active": {"$ne": False}}, {"_id": 0, "id": 1}).to_list(20):
            await notify_member(admin["id"], f"New enquiry · {topic}"[:120], f"{who}: {doc['message']}"[:300], "/admin?tab=enquiries",
                                email=False, dedupe_key=f"enquiry:{doc['id']}:{admin['id']}", ntype="admin")
    except Exception:
        pass
    try:
        from email_service import send_enquiry_ack, send_enquiry_admin
        await send_enquiry_ack(email, doc["name"], doc["interest"])
        await send_enquiry_admin(doc)
    except Exception:
        pass
    return {"ok": True}


@api.get("/admin/enquiries")
async def list_enquiries(request: Request):
    await require_role(request, ["admin"])
    docs = await db.enquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(2000)
    new_count = sum(1 for d in docs if d.get("status") == "new")
    return {"enquiries": docs, "new_count": new_count}


@api.post("/admin/enquiries/{eid}/status")
async def set_enquiry_status(eid: str, payload: StatusIn, request: Request):
    await require_role(request, ["admin"])
    if payload.status not in VALID_STATUS:
        raise HTTPException(400, "Invalid status.")
    res = await db.enquiries.update_one({"id": eid}, {"$set": {"status": payload.status}})
    if not res.matched_count:
        raise HTTPException(404, "Enquiry not found.")
    return {"ok": True}


# ---- Newsletter sign-ups (home page "Stay in touch") ----
@api.get("/admin/newsletter")
async def list_newsletter(request: Request):
    await require_role(request, ["admin"])
    rows = await db.newsletter_subscribers.find({"subscribed": {"$ne": False}}, {"_id": 0, "email": 1, "created_at": 1}).sort("created_at", -1).to_list(5000)
    return {"subscribers": rows, "total": len(rows)}


@api.get("/admin/newsletter/export.csv")
async def export_newsletter(request: Request):
    await require_role(request, ["admin"])
    rows = await db.newsletter_subscribers.find({"subscribed": {"$ne": False}}, {"_id": 0, "email": 1, "created_at": 1}).sort("created_at", -1).to_list(20000)
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["email", "subscribed_at"])
    for r in rows:
        email = str(r.get("email") or "")
        # A leading = + - @ would run as a formula when the file is opened in Excel.
        writer.writerow([("'" + email) if email[:1] in "=+-@" else email, r.get("created_at") or ""])
    return Response(out.getvalue(), media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": 'attachment; filename="tonyoga-newsletter.csv"'})
