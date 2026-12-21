"""Admin "Setup check": what is not switched on or not safe yet, in plain words, on the overview.

Read-only. Nothing here changes a setting; every item points to the admin screen that fixes it.
"""
from datetime import timedelta

from fastapi import Request

from access_terms import parse_dt
from core import api, db, now_utc, require_role, verify_password
from routers.settings import get_setting
from seed import DEFAULT_ADMIN_PASSWORD, DEMO_LOGINS
from content_settings import is_sample_featured, is_sample_testimonial

_login_cache = {"key": None, "value": None}


async def default_login_findings() -> dict:
    """Accounts that still open with a password published in the source code.

    bcrypt is slow, so the answer is kept until one of those accounts' passwords or status changes."""
    users = await db.users.find({"active": {"$ne": False}, "$or": [{"role": "admin"}, {"email": {"$in": list(DEMO_LOGINS)}}]},
                                {"_id": 0, "email": 1, "role": 1, "password_hash": 1}).to_list(200)
    key = tuple(sorted((u.get("email", ""), u.get("role", ""), u.get("password_hash", "")) for u in users))
    if _login_cache["key"] == key:
        return _login_cache["value"]
    admins = [u["email"] for u in users if u.get("role") == "admin" and verify_password(DEFAULT_ADMIN_PASSWORD, u.get("password_hash", ""))]
    demo = [u["email"] for u in users if u.get("email") in DEMO_LOGINS and verify_password(DEMO_LOGINS[u["email"]], u.get("password_hash", ""))]
    _login_cache.update(key=key, value={"admins": admins, "demo": demo})
    return _login_cache["value"]


SAMPLE_MEDIA_HOSTS = ("assets.mixkit.co", "soundhelix.com", "sample-videos.com", "gtv-videos-bucket", "samplelib.com", "file-examples.com")


def _is_sample(url) -> bool:
    return any(host in str(url or "").lower() for host in SAMPLE_MEDIA_HOSTS)


async def _open_private_times() -> int:
    """How many private-session times a visitor can choose right now (same list as the website)."""
    from routers.availability import list_openings
    return len(await list_openings())


async def email_ready() -> bool:
    from email_service import _get_smtp_config
    cfg = await _get_smtp_config()
    return bool(cfg["enabled"] and cfg["user"] and cfg["password"])


@api.get("/admin/setup-check")
async def admin_setup_check(request: Request):
    await require_role(request, ["admin"])
    from routers.providers import checkout_providers
    items = []

    def add(key, level, title, detail, tab, view=None):
        items.append({"key": key, "level": level, "title": title, "detail": detail, "tab": tab, **({"view": view} if view else {})})

    logins = await default_login_findings()
    if logins["admins"]:
        add("admin_default_password", "critical", "An admin account still uses the default password",
            f"{', '.join(logins['admins'])} opens with the password from the first setup, which is publicly known. "
            "Change it now: Profile → password, or Students → the account → Set password.", "students")
    if logins["demo"]:
        add("demo_logins", "critical", "Demo accounts with a publicly known password are active",
            f"{', '.join(logins['demo'])} — block them or set a new password in Students.", "students")

    if not await email_ready():
        add("email_off", "critical", "Emails are not being sent",
            "Password-reset links, sign-in links, booking confirmations, receipts and enquiry notices are not delivered. "
            "Add the mailbox password and switch email on in Settings → Email.", "settings")

    providers = await checkout_providers()
    if not providers["stripe"] and not providers["paypal"]:
        add("payments_off", "critical", "No payment method is working",
            "Students cannot pay. Connect Stripe or PayPal in Settings → Payments.", "settings")
    elif not providers["stripe"] and await get_setting("stripe_enabled"):
        missing = [] if await get_setting("stripe_webhook_secret") else ["the webhook signing secret (whsec_…)"]
        if not await get_setting("stripe_verified_at"):
            missing.append("a verified secret key")
        add("card_off", "warning", "Card payments are off — students can only pay with PayPal",
            "Stripe is switched on but not finished" + (": missing " + " and ".join(missing) if missing else "") + ". Settings → Payments.", "settings")

    no_photo = await db.products.count_documents({"visible": {"$ne": False}, "$or": [{"images": {"$exists": False}}, {"images": []}, {"images": None}]})
    if no_photo:
        add("products_no_photo", "warning", f"{no_photo} shop product{'s' if no_photo != 1 else ''} without a photo",
            "They show a grey placeholder in the shop. Add a photo or hide them in Shop & products.", "shop")
    # Books that only link to Amazon carry no price of their own.
    free = await db.products.count_documents({"visible": {"$ne": False}, "price": {"$lte": 0},
                                              "$or": [{"external_amazon_link": {"$exists": False}}, {"external_amazon_link": {"$in": [None, ""]}}]})
    if free:
        add("products_free", "warning", f"{free} shop product{'s' if free != 1 else ''} priced at 0",
            "Check the price or hide the product in Shop & products.", "shop")

    visible = {"hidden": {"$ne": True}}
    empty = []
    async for prog in db.programs.find(visible, {"_id": 0, "id": 1, "title": 1, "main_video_url": 1}):
        if not (prog.get("main_video_url") or "").strip() and not await db.program_lessons.count_documents({"program_id": prog["id"]}):
            empty.append(prog["title"])
    if empty:
        add("courses_no_video", "warning", f"{len(empty)} course{'s' if len(empty) != 1 else ''} on the site without any video",
            ", ".join(empty[:6]) + ("…" if len(empty) > 6 else "") + " — add the video or hide the course in Courses & videos.", "courses")

    # Sample films / music from the first setup that visitors can still open.
    sample = []
    hidden_ids = {p["id"] for p in await db.programs.find({"hidden": True}, {"_id": 0, "id": 1}).to_list(500)}
    async for v in db.videos.find({"visibility": {"$ne": "unlisted"}}, {"_id": 0, "title": 1, "video_url": 1, "program_id": 1}):
        if v.get("program_id") not in hidden_ids and _is_sample(v.get("video_url")):
            sample.append(("class video", v.get("title")))
    async for m in db.meditations.find({"is_published": True}, {"_id": 0, "title": 1, "audio_url": 1, "video_url": 1}):
        if _is_sample(m.get("audio_url")) or _is_sample(m.get("video_url")):
            sample.append(("meditation", m.get("title")))
    async for b in db.broadcasts.find({"is_published": True}, {"_id": 0, "title": 1, "media_url": 1, "audio_url": 1, "video_url": 1}):
        if any(_is_sample(b.get(k)) for k in ("media_url", "audio_url", "video_url")):
            sample.append(("broadcast", b.get("title")))
    if sample:
        kinds = {}
        for kind, _title in sample:
            kinds[kind] = kinds.get(kind, 0) + 1
        add("sample_media", "warning", f"{len(sample)} item{'s' if len(sample) != 1 else ''} still play a sample film or sample music, not Tony",
            ", ".join(f"{n} {k}{'s' if n != 1 else ''}" for k, n in kinds.items()) + ": " + "; ".join(str(t) for _, t in sample[:5]) + ("…" if len(sample) > 5 else "")
            + ". Replace the media or unpublish them (Meditation & breath, Broadcasts, Courses & videos).", "meditations")

    currencies = set()
    for coll, query in ((db.programs, visible), (db.membership_plans, {}), (db.products, {"visible": {"$ne": False}})):
        for cur in await coll.distinct("currency", query):
            if cur:
                currencies.add(str(cur).lower())
    for tpl in await db.class_templates.find({}, {"_id": 0, "purchase_options": 1}).to_list(500):
        currencies.add(str((tpl.get("purchase_options") or {}).get("currency") or "usd").lower())
    if len(currencies) > 1:
        add("mixed_currency", "warning", "Prices use more than one currency: " + ", ".join(sorted(c.upper() for c in currencies)),
            "Courses, memberships, live classes and shop items should normally charge in one currency. "
            "Check Packages & prices and Class pricing.", "packages")

    now_iso = now_utc().isoformat()
    upcoming = await db.class_instances.count_documents({"start_time": {"$gte": now_iso}, "status": {"$ne": "cancelled"}})
    if not upcoming:
        add("no_classes", "warning", "No live classes on the schedule",
            "The Schedule page is empty. Add weeks or a new series in Class manager.", "classmgr")
    else:
        last = await db.class_instances.find({"start_time": {"$gte": now_iso}, "status": {"$ne": "cancelled"}}, {"_id": 0, "start_time": 1}).sort("start_time", -1).to_list(1)
        ends = parse_dt(last[0]["start_time"]) if last else None
        if ends and ends - now_utc() < timedelta(days=14):
            add("classes_ending", "warning", f"The class schedule ends on {ends.strftime('%d %b %Y')}",
                "No live classes are planned after that date. Add weeks in Class manager → Series.", "classmgr")
    if not await _open_private_times():
        add("private_no_openings", "warning", "Private sessions have no open times",
            "The website invites visitors to book a private session, but there is no time to choose. "
            "Add openings in Availability (visitors can send a request meanwhile).", "availability")
    if not await db.workshops.count_documents({"is_active": True, "end_date": {"$gte": now_iso}}):
        add("no_retreats", "info", "No upcoming retreat is listed",
            "The home page talks about retreats in Málaga. Add the next one in Retreats when the dates are fixed.", "retreats")

    testimonials = await get_setting("testimonials") or []
    featured = await get_setting("hero_testimonial") or {}
    samples = sum(1 for t in testimonials if is_sample_testimonial(t)) + (1 if is_sample_featured(featured) and featured.get("enabled", True) else 0)
    if samples:
        add("sample_testimonials", "warning", f"{samples} sample testimonial{'s' if samples != 1 else ''} hidden from the website",
            "The template's example testimonials (invented names, stock photos) are not shown to visitors. "
            "Add real students' words — with their permission — in Settings → Testimonials.", "settings")

    if not (await get_setting("push_enabled") and await get_setting("vapid_public_key")):
        add("push_off", "info", "Browser notifications are not set up",
            "Optional: class reminders in the browser. Settings → Notifications → Generate keys.", "settings")

    order = {"critical": 0, "warning": 1, "info": 2}
    items.sort(key=lambda i: order[i["level"]])
    return {"items": items, "critical": sum(1 for i in items if i["level"] == "critical"),
            "warnings": sum(1 for i in items if i["level"] == "warning")}
