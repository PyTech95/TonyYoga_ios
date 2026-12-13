"""TonYoga API — thin application entrypoint.

Routers are registered via side-effect import: each router module attaches
endpoints to the shared `api` APIRouter imported from `core`.
"""
import os
import asyncio
from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from core import api, client, db, logger, require_role, now_utc
from seed import seed
from fastapi import Request

# Register all routers (side-effect imports)
from routers import auth, scheduling, content, payments, referrals, admin, workshops, push, orders, submissions, settings, seed_tony, paypal, news, retreats, streaks, passes, wishlist, marketing, providers, bundles, assistant, zoom, broadcasts, leaderboard, giftcards, notifications, uploads, asanas, meditations, printful, quiz, account, enquiries, editor  # noqa: F401
from routers.push import send_reminders_tick
from routers.payments import release_stranded_credit_tick
from routers.retreats import send_balance_reminders_tick, expire_seat_offers_tick
from routers.marketing import instagram_sync_tick
from routers.broadcasts import broadcasts_publish_tick
from routers.zoom import zoom_recording_poll_tick
from routers.printful import printful_nightly_sync_tick
from routers import challenges  # noqa: F401
from routers import access, availability  # noqa: F401
from routers import analytics  # noqa: F401
from routers import cms  # noqa: F401  (admin-managed SEO, pages, packages, team)
from routers import members  # noqa: F401  (Admin → Students & access, My Yoga)
from routers import plan  # noqa: F401  (personal practice plan, Today, community theme)
from routers import selfservice  # noqa: F401  (pause/cancel/upgrade, EU withdrawal, refunds, gift memberships)
from routers import hotels  # noqa: F401  (Hotel & Resort Partner Program)
from routers import teachers  # noqa: F401  (Teacher Hub: certified teachers, directory, Stripe Connect)
from routers import classmgmt  # noqa: F401  (class manager: series, rosters, attendance, reports; My classes, calendar feed)
from routers import lms  # noqa: F401  (sections, resources, quizzes, notes, Q&A, certificates, learning reports)
from routers import studentself  # noqa: F401  (payments & receipts, practice stats)
from routers import admininbox  # noqa: F401  (admin "needs attention" inbox)
from routers import setupcheck  # noqa: F401  (admin "Setup check": email, payments, default logins, content gaps)
from routers import helpdesk  # noqa: F401  (help requests from the AI assistant → admin, email, WhatsApp)
import native_push  # noqa: F401  (phone notifications for the Android/iPhone apps)
from routers import ios_commerce  # noqa: F401 — additive, same API and database

# Set on startup so /api/health can surface why programs=0 (bad MONGO_URL / seed exception).
_seed_ran: bool = False
_seed_error: str = ""


def _mask_mongo_url(url: str) -> str:
    """Strip credentials + return host-only for safe display in /health."""
    if not url:
        return ""
    try:
        # mongodb://user:pass@host:27017/db  →  host:27017
        without_scheme = url.split("://", 1)[-1]
        without_creds = without_scheme.split("@", 1)[-1] if "@" in without_scheme else without_scheme
        host = without_creds.split("/", 1)[0].split("?", 1)[0]
        return host
    except Exception:
        return "<unparseable>"


@api.get("/")
async def root():
    return {"ok": True, "service": "tony-yoga", "time": now_utc().isoformat()}


@api.get("/health")
async def health(request: Request):
    """Deployment diagnostics. No auth — safe to hit from Hostinger, Vercel, curl, etc.
    Confirms MongoDB is reachable AND that the critical collections have content."""
    global _seed_ran, _seed_error
    result = {
        "ok": True,
        "time": now_utc().isoformat(),
        "db_name": os.environ.get("DB_NAME", ""),
        "mongo_host": _mask_mongo_url(os.environ.get("MONGO_URL", "")),
        "seed_ran": _seed_ran,
        # False behind nginx = the proxy doesn't pass the visitor's IP (X-Real-IP / X-Forwarded-For);
        # per-visitor limits then fall back to site-wide ones. See DEPLOYMENT.md → Assistant 2.0.
        "visitor_ip_header": bool(request.headers.get("x-forwarded-for")),
    }
    if _seed_error:
        result["seed_error"] = _seed_error
    try:
        await client.admin.command("ping")
        result["db_connected"] = True
        for coll in ("users", "programs", "membership_plans", "workshops", "class_templates", "class_instances", "products", "orders", "bookings"):
            try:
                result[f"count_{coll}"] = await db[coll].count_documents({})
            except Exception as e:
                result[f"count_{coll}"] = f"ERR: {e}"
    except Exception as e:
        result["ok"] = False
        result["db_connected"] = False
        result["db_error"] = str(e)
    return result


@api.post("/admin/reseed")
async def admin_reseed(request: Request):
    """Re-run the idempotent seed. Admin-only.
    Only creates missing content — safe to call anytime after a fresh Hostinger/Vercel
    deploy where the boot-time seed was skipped because Mongo wasn't reachable."""
    await require_role(request, ["admin"])
    global _seed_ran, _seed_error
    before = {c: await db[c].count_documents({}) for c in ("users", "programs", "membership_plans", "workshops", "class_templates", "products")}
    try:
        await seed()
        _seed_ran = True
        _seed_error = ""
    except Exception as e:
        _seed_error = f"Reseed exception: {e}"
        logger.exception(f"Reseed failed: {e}")
        return {"ok": False, "error": str(e), "before": before}
    after = {c: await db[c].count_documents({}) for c in ("users", "programs", "membership_plans", "workshops", "class_templates", "products")}
    return {"ok": True, "before": before, "after": after,
            "created": {c: after[c] - before[c] for c in before}}


app = FastAPI(title="TonYoga API")
app.include_router(api)
trusted_origins = [origin.strip() for origin in os.environ["CORS_ORIGINS"].split(",") if origin.strip()]
if not trusted_origins or "*" in trusted_origins:
    raise RuntimeError("CORS_ORIGINS must contain explicit trusted origins")
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=trusted_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    # Test DB connectivity FIRST so a missing/misconfigured MONGO_URL fails loudly
    # instead of quietly leaving collections empty.
    global _seed_ran, _seed_error
    try:
        await client.admin.command("ping")
        logger.info(f"MongoDB reachable at {_mask_mongo_url(os.environ.get('MONGO_URL', ''))} (db={os.environ.get('DB_NAME','')})")
    except Exception as e:
        _seed_error = f"MongoDB unreachable at startup: {e}"
        logger.error(
            f"MongoDB NOT REACHABLE — programs and content will be empty. "
            f"Check MONGO_URL in .env. Host: {_mask_mongo_url(os.environ.get('MONGO_URL',''))} — Error: {e}"
        )
        return  # skip seed — nothing to seed into

    try:
        await seed()
        _seed_ran = True
        logger.info("Seed complete — TonYoga API ready")
    except Exception as e:
        _seed_error = f"Seed exception: {e}"
        logger.exception(f"Seed failed (app will still start): {e}")

    # Video Library: series for every program, Core 26 / Core 40 added hidden (once).
    try:
        from routers.content import ensure_video_library, ensure_euro_prices
        await ensure_video_library()
        await ensure_euro_prices()
    except Exception as e:
        logger.error(f"Video Library setup skipped: {e}")

    # Every site picture comes from the database: fill empty Site images slots once.
    try:
        from routers.settings import ensure_site_images
        await ensure_site_images()
    except Exception as e:
        logger.error(f"Site images setup skipped: {e}")

    # Preserve admin toggles across restarts and encrypt legacy saved secrets.
    try:
        from routers.settings import SECRET_FIELDS
        from credential_store import migrate_credentials
        await migrate_credentials(db, SECRET_FIELDS)
    except Exception as e:
        logger.error("Credential encryption unavailable; check CREDENTIALS_MASTER_KEY")

    # Kick off background reminder loop (best-effort, silent no-op if VAPID missing)
    await db.access_grants.create_index([("user_id", 1), ("kind", 1), ("target_id", 1)])
    await db.private_slots.create_index("start_time", unique=True)
    await db.printful_sync_history.create_index([("started_at", -1)])
    await analytics.create_analytics_indexes()
    # New course purchases are time-bounded; existing purchase records stay intact.
    await db.programs.update_many({"price_model": "one_time"}, {"$set": {"price_model": "subscription"}})
    await db.device_tokens.create_index("token", unique=True)
    await db.device_tokens.create_index([("user_id", 1), ("active", 1)])
    await db.member_audit.create_index([("user_id", 1), ("at", -1)])
    await db.membership_picks.create_index([("user_id", 1), ("plan_id", 1)])
    await db.practice_plans.create_index([("user_id", 1), ("status", 1)])
    await db.payment_transactions.create_index([("payment_status", 1), ("created_at", -1)])
    await db.membership_gifts.create_index("code", unique=True)
    await db.withdrawals.create_index([("status", 1), ("created_at", -1)])
    await db.subscriptions.create_index([("status", 1), ("resume_at", 1)])
    await db.hotel_partners.create_index("slug", unique=True)
    await db.hotel_partners.create_index("user_ids")
    await db.hotel_stays.create_index([("partner_id", 1), ("start_date", -1)])
    await db.hotel_stays.create_index("slug", sparse=True)
    await db.hotel_guests.create_index([("stay_id", 1), ("email", 1)])
    await db.teachers.create_index("user_id", unique=True)
    await db.bookings.create_index([("class_instance_id", 1), ("status", 1)])
    await db.bookings.create_index([("user_id", 1), ("created_at", -1)])
    await db.class_instances.create_index([("template_id", 1), ("start_time", 1)])
    await db.users.create_index("calendar_token", sparse=True)
    await db.lesson_completions.create_index([("user_id", 1), ("lesson_id", 1)], unique=True)
    await db.lesson_completions.create_index([("program_id", 1)])
    await db.quiz_attempts.create_index([("user_id", 1), ("lesson_id", 1)])
    await db.lesson_notes.create_index([("user_id", 1), ("lesson_id", 1)], unique=True)
    await db.lesson_questions.create_index([("lesson_id", 1), ("created_at", -1)])
    await db.lesson_questions.create_index([("status", 1)])
    await db.help_requests.create_index("id", unique=True)
    await db.help_requests.create_index([("status", 1), ("created_at", -1)])
    await db.help_requests.create_index([("user_id", 1), ("created_at", -1)])
    await db.help_requests.create_index("session_id")
    await db.teachers.create_index("slug")
    await db.teacher_offerings.create_index([("teacher_id", 1), ("active", 1)])
    await db.teacher_enrollments.create_index([("teacher_id", 1), ("user_id", 1)])
    await db.teacher_enrollments.create_index([("session_id", 1), ("status", 1)])
    await db.teacher_students.create_index([("teacher_id", 1), ("user_id", 1)], unique=True)
    try:
        await hotels.ensure_hotel_catalogue()
    except Exception as e:
        logger.warning(f"hotel catalogue seed skipped: {e}")
    try:
        await members.migrate_plan_access()
    except Exception as e:
        logger.warning(f"membership plan access migration skipped: {e}")
    asyncio.create_task(_reminder_loop())
    asyncio.create_task(account.account_deletion_worker())


async def _reminder_loop():
    """Every 60s, send 30-min-before-class push reminders + 7-day-before balance reminders."""
    while True:
        try:
            from private_reminders import private_reminders_tick
            await private_reminders_tick()
        except Exception:
            logger.warning("Private reminder tick failed; retrying next minute")
        try:
            await send_reminders_tick()
        except Exception as e:
            logger.warning(f"class reminder tick failed: {e}")
        try:
            await send_balance_reminders_tick()
        except Exception as e:
            logger.warning(f"balance reminder tick failed: {e}")
        try:
            await expire_seat_offers_tick()
        except Exception as e:
            logger.warning(f"seat offer expiry tick failed: {e}")
        try:
            await instagram_sync_tick()
        except Exception as e:
            logger.warning(f"instagram sync tick failed: {e}")
        try:
            await broadcasts_publish_tick()
        except Exception as e:
            logger.warning(f"broadcasts publish tick failed: {e}")
        try:
            await zoom_recording_poll_tick()
        except Exception as e:
            logger.warning(f"zoom recording poll tick failed: {e}")
        try:
            await release_stranded_credit_tick()
        except Exception as e:
            logger.warning(f"stranded credit release tick failed: {e}")
        try:
            await printful_nightly_sync_tick()
        except Exception as e:
            logger.warning(f"printful nightly sync tick failed: {e}")
        try:
            from routers.payments import reconcile_payments_tick
            await reconcile_payments_tick()
        except Exception as e:
            logger.warning(f"payment re-check tick failed: {e}")
        try:
            await members.membership_reminders_tick()
        except Exception as e:
            logger.warning(f"membership reminder tick failed: {e}")
        try:
            from routers.printful import printful_status_sync_tick
            await printful_status_sync_tick()
        except Exception as e:
            logger.warning(f"printful status sync tick failed: {e}")
        try:
            await selfservice.resume_paused_tick()
        except Exception as e:
            logger.warning(f"membership auto-resume tick failed: {e}")
        try:
            await hotels.hotels_daily_tick()
        except Exception as e:
            logger.warning(f"hotel daily tick failed: {e}")
        try:
            await teachers.teachers_tick()
        except Exception as e:
            logger.warning(f"teacher tick failed: {e}")
        await asyncio.sleep(60)


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
