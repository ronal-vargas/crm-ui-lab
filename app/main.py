import hashlib
import json
import mimetypes
import re
import unicodedata
from copy import deepcopy
from pathlib import Path
from typing import Dict, Optional
from urllib.parse import unquote

mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("application/javascript", ".js")

from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"
UPLOADS_DIR = STATIC_DIR / "uploads"
DATA_DIR = BASE_DIR / "app" / "data"
PROFILES_FILE = DATA_DIR / "color_profiles.json"

HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")

ALLOWED_FONTS = (
    "Inter",
    "Montserrat",
    "Plus Jakarta Sans",
    "DM Sans",
    "Space Grotesk",
    "Outfit",
    "IBM Plex Sans",
    "JetBrains Mono",
)

ALLOWED_BACKGROUNDS = ("none", "mesh", "aurora", "image", "dither", "dots", "spatial")

ALLOWED_IMAGE_TYPES = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
    "image/svg+xml": "svg",
}

ALLOWED_IMAGE_EXTS = {"png", "jpg", "jpeg", "webp", "gif", "avif", "svg"}
MAX_UPLOAD_BYTES = 15 * 1024 * 1024

DEFAULT_BG_CONFIG = {
    "meshColors": ["#2BFF4F", "#00B3FF", "#7A5CFF", "#FF5AA0"],
    "aurora": {"playing": True, "speed": 7, "opacity": 62, "mode": "wave"},
    "image": {"url": "", "name": "", "opacity": 55, "blur": 0, "fit": "cover"},
    "dither": {"useBrand": True, "color1": "#0B0D12", "color2": "#C7F000", "pixelSize": 3},
    "spatial": {"scene": "sunlit", "veil": 18, "blur": 0},
}

FACTORY_PRESETS = {
    "twenty-light": {
        "id": "twenty-light",
        "label": "Twenty Light",
        "swatch": "#FFFFFF",
        "builtin": True,
        "ctaUsesAccent": False,
        "font": "Inter",
        "radius": 8,
        "density": "standard",
        "glassCards": False,
        "background": "none",
        "bgConfig": deepcopy(DEFAULT_BG_CONFIG),
        "tokens": {
            "--bg-canvas": "#F7F8FA",
            "--bg-surface": "#FFFFFF",
            "--bg-elevated": "#F0F2F5",
            "--border-subtle": "#DFE1E5",
            "--border-control": "#8C9198",
            "--text-primary": "#101317",
            "--text-secondary": "#494D54",
            "--text-muted": "#686C73",
            "--accent-primary": "#215CD0",
            "--cta-solid-bg": "#15171B",
            "--cta-solid-fg": "#FFFFFF",
            "--status-ok-fg": "#005220",
            "--status-ok-bg": "#E0F7E5",
            "--status-warn-fg": "#733900",
            "--status-warn-bg": "#FFEFD1",
            "--status-err-fg": "#8F151E",
            "--status-err-bg": "#FFE8E6",
            "--status-info-fg": "#154694",
            "--status-info-bg": "#E3F1FF",
        },
    },
    "linear-dark": {
        "id": "linear-dark",
        "label": "Linear Dark",
        "swatch": "#5E6AD2",
        "builtin": True,
        "ctaUsesAccent": True,
        "font": "Inter",
        "radius": 8,
        "density": "standard",
        "glassCards": False,
        "background": "none",
        "bgConfig": deepcopy(DEFAULT_BG_CONFIG),
        "tokens": {
            "--bg-canvas": "#08090A",
            "--bg-surface": "#0F1011",
            "--bg-elevated": "#191A1B",
            "--border-subtle": "#23252A",
            "--border-control": "#5E636E",
            "--text-primary": "#EEF0F3",
            "--text-secondary": "#B4B8C0",
            "--text-muted": "#8A8F98",
            "--accent-primary": "#5E6AD2",
            "--cta-solid-bg": "#5E6AD2",
            "--cta-solid-fg": "#FFFFFF",
            "--status-ok-fg": "#89E2A2",
            "--status-ok-bg": "#0E2615",
            "--status-warn-fg": "#FBC369",
            "--status-warn-bg": "#2F1E02",
            "--status-err-fg": "#FFA29F",
            "--status-err-bg": "#361413",
            "--status-info-fg": "#98CBFF",
            "--status-info-bg": "#132139",
        },
    },
    "espresso-mono": {
        "id": "espresso-mono",
        "label": "Espresso Mono",
        "swatch": "#171717",
        "builtin": True,
        "ctaUsesAccent": True,
        "font": "Inter",
        "radius": 6,
        "density": "standard",
        "glassCards": False,
        "background": "none",
        "bgConfig": deepcopy(DEFAULT_BG_CONFIG),
        "tokens": {
            "--bg-canvas": "#F6F6F5",
            "--bg-surface": "#FFFFFF",
            "--bg-elevated": "#EDEDEB",
            "--border-subtle": "#E2E2DF",
            "--border-control": "#878782",
            "--text-primary": "#171717",
            "--text-secondary": "#4A4A48",
            "--text-muted": "#6E6E6A",
            "--accent-primary": "#171717",
            "--cta-solid-bg": "#171717",
            "--cta-solid-fg": "#FFFFFF",
            "--status-ok-fg": "#0A5427",
            "--status-ok-bg": "#E4F5EA",
            "--status-warn-fg": "#753B00",
            "--status-warn-bg": "#FDF0D5",
            "--status-err-fg": "#8E1720",
            "--status-err-bg": "#FCE8E6",
            "--status-info-fg": "#1F2937",
            "--status-info-bg": "#EAECEF",
        },
    },
    "graphite-lime": {
        "id": "graphite-lime",
        "label": "Graphite & Electric Lime",
        "swatch": "#C7F000",
        "builtin": True,
        "ctaUsesAccent": True,
        "font": "Montserrat",
        "radius": 8,
        "density": "standard",
        "glassCards": False,
        "background": "none",
        "bgConfig": deepcopy(DEFAULT_BG_CONFIG),
        "tokens": {
            "--bg-canvas": "#0B0D12",
            "--bg-surface": "#171D26",
            "--bg-elevated": "#202834",
            "--border-subtle": "#283241",
            "--border-control": "#64748B",
            "--text-primary": "#F1F5F9",
            "--text-secondary": "#CBD5E1",
            "--text-muted": "#94A3B8",
            "--accent-primary": "#C7F000",
            "--cta-solid-bg": "#C7F000",
            "--cta-solid-fg": "#0B0D12",
            "--status-ok-fg": "#A3F7B5",
            "--status-ok-bg": "#0F291A",
            "--status-warn-fg": "#FCD34D",
            "--status-warn-bg": "#2E2006",
            "--status-err-fg": "#FDA4AF",
            "--status-err-bg": "#351319",
            "--status-info-fg": "#7DD3FC",
            "--status-info-bg": "#0F2537",
        },
    },
    "vertix-glass": {
        "id": "vertix-glass",
        "label": "Vertix Spatial Glass",
        "swatch": "#0F7B6C",
        "builtin": True,
        "ctaUsesAccent": False,
        "font": "Inter",
        "radius": 12,
        "density": "standard",
        "glassCards": True,
        "background": "spatial",
        "bgConfig": {
            **deepcopy(DEFAULT_BG_CONFIG),
            "spatial": {"scene": "sunlit", "veil": 18, "blur": 0},
        },
        "tokens": {
            "--bg-canvas": "#D6CDC1",
            "--bg-surface": "#FAF8F5",
            "--bg-elevated": "#EFEAE2",
            "--border-subtle": "#DED7CC",
            "--border-control": "#7D756B",
            "--text-primary": "#161412",
            "--text-secondary": "#3B3631",
            "--text-muted": "#5E5850",
            "--accent-primary": "#0F7B6C",
            "--cta-solid-bg": "#161412",
            "--cta-solid-fg": "#FFFFFF",
            "--status-ok-fg": "#0E6235",
            "--status-ok-bg": "#E3F5EA",
            "--status-warn-fg": "#784500",
            "--status-warn-bg": "#FDF1D6",
            "--status-err-fg": "#991B22",
            "--status-err-bg": "#FCE8E8",
            "--status-info-fg": "#0B5D56",
            "--status-info-bg": "#DCF2EF",
        },
    },
    "refract-dark": {
        "id": "refract-dark",
        "label": "Refract Liquid Dark",
        "swatch": "#F2683F",
        "builtin": True,
        "ctaUsesAccent": True,
        "font": "Inter",
        "radius": 12,
        "density": "standard",
        "glassCards": True,
        "background": "spatial",
        "bgConfig": {
            **deepcopy(DEFAULT_BG_CONFIG),
            "spatial": {"scene": "noir", "veil": 28, "blur": 0},
        },
        "tokens": {
            "--bg-canvas": "#07080C",
            "--bg-surface": "#12141C",
            "--bg-elevated": "#1B1E2A",
            "--border-subtle": "#262A3A",
            "--border-control": "#6B728E",
            "--text-primary": "#F4F6FB",
            "--text-secondary": "#C5CBE0",
            "--text-muted": "#8E96B2",
            "--accent-primary": "#F2683F",
            "--cta-solid-bg": "#F2683F",
            "--cta-solid-fg": "#0B0D12",
            "--status-ok-fg": "#6EE7B7",
            "--status-ok-bg": "#0C291E",
            "--status-warn-fg": "#FCD34D",
            "--status-warn-bg": "#2D1F05",
            "--status-err-fg": "#FDA4AF",
            "--status-err-bg": "#36131A",
            "--status-info-fg": "#93C5FD",
            "--status-info-bg": "#10233F",
        },
    },
    "limora-olive": {
        "id": "limora-olive",
        "label": "Limora Olive & Lime",
        "swatch": "#BDEA34",
        "builtin": True,
        "ctaUsesAccent": False,
        "font": "Plus Jakarta Sans",
        "radius": 12,
        "density": "standard",
        "glassCards": False,
        "background": "none",
        "bgConfig": deepcopy(DEFAULT_BG_CONFIG),
        "tokens": {
            "--bg-canvas": "#E4E6DE",
            "--bg-surface": "#F7F8F4",
            "--bg-elevated": "#EAECE3",
            "--border-subtle": "#D8DDD0",
            "--border-control": "#6F7565",
            "--text-primary": "#171A10",
            "--text-secondary": "#3D4233",
            "--text-muted": "#5B6150",
            "--accent-primary": "#4D6B06",
            "--cta-solid-bg": "#171A10",
            "--cta-solid-fg": "#FFFFFF",
            "--status-ok-fg": "#185E2A",
            "--status-ok-bg": "#E2F3E4",
            "--status-warn-fg": "#754700",
            "--status-warn-bg": "#FBF0CE",
            "--status-err-fg": "#941E1B",
            "--status-err-bg": "#FBE7E5",
            "--status-info-fg": "#174E63",
            "--status-info-bg": "#DFF0F6",
        },
    },
    "folio-paper": {
        "id": "folio-paper",
        "label": "Folio Warm Paper",
        "swatch": "#28664B",
        "builtin": True,
        "ctaUsesAccent": False,
        "font": "DM Sans",
        "radius": 8,
        "density": "standard",
        "glassCards": False,
        "background": "spatial",
        "bgConfig": {
            **deepcopy(DEFAULT_BG_CONFIG),
            "spatial": {"scene": "atelier", "veil": 12, "blur": 0},
        },
        "tokens": {
            "--bg-canvas": "#F3EDE2",
            "--bg-surface": "#FBF8F2",
            "--bg-elevated": "#EFE9DD",
            "--border-subtle": "#DFD6C7",
            "--border-control": "#7F7364",
            "--text-primary": "#241F1A",
            "--text-secondary": "#4A4138",
            "--text-muted": "#6B5F52",
            "--accent-primary": "#28664B",
            "--cta-solid-bg": "#241F1A",
            "--cta-solid-fg": "#FBF8F2",
            "--status-ok-fg": "#1B5E37",
            "--status-ok-bg": "#E1EFE4",
            "--status-warn-fg": "#78490A",
            "--status-warn-bg": "#F5E7C9",
            "--status-err-fg": "#8E2619",
            "--status-err-bg": "#F4E0DA",
            "--status-info-fg": "#234975",
            "--status-info-bg": "#E0E8F2",
        },
    },
    "crm-v2-volt": {
        "id": "crm-v2-volt",
        "label": "CRM v2 · Lumen Volt",
        "swatch": "#D4F75C",
        "builtin": True,
        "ctaUsesAccent": False,
        "font": "Inter",
        "radius": 12,
        "density": "standard",
        "glassCards": False,
        "background": "dots",
        "bgConfig": deepcopy(DEFAULT_BG_CONFIG),
        "tokens": {
            "--bg-canvas": "#F3F3EF",
            "--bg-surface": "#FFFFFF",
            "--bg-elevated": "#F2F2EC",
            "--border-subtle": "#E5E5DE",
            "--border-control": "#82827A",
            "--text-primary": "#0F0F0E",
            "--text-secondary": "#3A3A37",
            "--text-muted": "#66665F",
            "--accent-primary": "#536B00",
            "--cta-solid-bg": "#0F0F0E",
            "--cta-solid-fg": "#FFFFFF",
            "--status-ok-fg": "#0D7140",
            "--status-ok-bg": "#E2F5E9",
            "--status-warn-fg": "#7D5500",
            "--status-warn-bg": "#FCF1D4",
            "--status-err-fg": "#A8242A",
            "--status-err-bg": "#FDEAEA",
            "--status-info-fg": "#2350C8",
            "--status-info-bg": "#E7EEFF",
        },
    },
}

DEFAULT_ACTIVE_ID = "graphite-lime"


class ProfileSaveRequest(BaseModel):
    id: Optional[str] = None
    name: str = Field(..., min_length=1, max_length=36)
    font: str = "Inter"
    radius: int = 8
    density: str = "standard"
    glassCards: bool = False
    background: str = "none"
    bgConfig: dict = Field(default_factory=dict)
    createNew: bool = False
    tokens: Dict[str, str]


class ActiveProfileRequest(BaseModel):
    profileId: str


class RestoreSnapshotRequest(BaseModel):
    store: dict


def slugify_name(name: str) -> str:
    norm = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", norm.lower()).strip("-")
    return slug[:28] or "tema"


def make_factory_store() -> dict:
    return {
        "activeProfileId": DEFAULT_ACTIVE_ID,
        "profiles": deepcopy(FACTORY_PRESETS),
    }


def write_store(store: dict) -> dict:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    PROFILES_FILE.write_text(
        json.dumps(store, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    return store


def sanitize_bg_config(raw: Optional[dict]) -> dict:
    base = deepcopy(DEFAULT_BG_CONFIG)
    if not isinstance(raw, dict):
        return base
    mc = raw.get("meshColors")
    if isinstance(mc, list) and len(mc) == 4:
        base["meshColors"] = [
            c.strip().upper() if isinstance(c, str) and HEX_RE.match(c.strip()) else base["meshColors"][i]
            for i, c in enumerate(mc)
        ]
    au = raw.get("aurora")
    if isinstance(au, dict):
        base["aurora"]["playing"] = bool(au.get("playing", True))
        try:
            base["aurora"]["speed"] = max(3, min(20, int(au.get("speed", 7))))
        except Exception:
            pass
        try:
            base["aurora"]["opacity"] = max(20, min(95, int(au.get("opacity", 62))))
        except Exception:
            pass
        mode = au.get("mode", "wave")
        base["aurora"]["mode"] = mode if mode in ("wave", "intense", "boreal") else "wave"
    im = raw.get("image")
    if isinstance(im, dict):
        url = im.get("url", "")
        base["image"]["url"] = url if isinstance(url, str) and (url == "" or url.startswith("/uploads/")) else ""
        base["image"]["name"] = str(im.get("name", ""))[:80]
        try:
            base["image"]["opacity"] = max(15, min(100, int(im.get("opacity", 55))))
        except Exception:
            pass
        try:
            base["image"]["blur"] = max(0, min(20, int(im.get("blur", 0))))
        except Exception:
            pass
        fit = im.get("fit", "cover")
        base["image"]["fit"] = fit if fit in ("cover", "contain", "repeat") else "cover"
    di = raw.get("dither")
    if isinstance(di, dict):
        base["dither"]["useBrand"] = bool(di.get("useBrand", True))
        c1 = di.get("color1")
        c2 = di.get("color2")
        if isinstance(c1, str) and HEX_RE.match(c1.strip()):
            base["dither"]["color1"] = c1.strip().upper()
        if isinstance(c2, str) and HEX_RE.match(c2.strip()):
            base["dither"]["color2"] = c2.strip().upper()
        try:
            ps = int(di.get("pixelSize", 3))
            base["dither"]["pixelSize"] = ps if ps in (2, 3, 4) else 3
        except Exception:
            pass
    sp = raw.get("spatial")
    if isinstance(sp, dict):
        scene = sp.get("scene", "sunlit")
        base["spatial"]["scene"] = scene if scene in ("sunlit", "noir", "atelier") else "sunlit"
        try:
            base["spatial"]["veil"] = max(0, min(65, int(sp.get("veil", 18))))
        except Exception:
            pass
        try:
            base["spatial"]["blur"] = max(0, min(24, int(sp.get("blur", 0))))
        except Exception:
            pass
    return base


def ensure_profile_defaults(entry: dict, fallback_id: str) -> bool:
    changed = False
    if "grain" in entry:
        del entry["grain"]
        changed = True
    defaults = {
        "glassCards": False,
        "background": "none",
        "font": "Inter",
        "radius": 8,
        "density": "standard",
    }
    for k, v in defaults.items():
        if k not in entry:
            entry[k] = v
            changed = True
    if entry.get("background") not in ALLOWED_BACKGROUNDS:
        entry["background"] = "none"
        changed = True
    if entry.get("font") not in ALLOWED_FONTS:
        entry["font"] = "Inter"
        changed = True
    sanitized_bg = sanitize_bg_config(entry.get("bgConfig"))
    if entry.get("bgConfig") != sanitized_bg:
        entry["bgConfig"] = sanitized_bg
        changed = True
    if "id" not in entry:
        entry["id"] = fallback_id
        changed = True
    return changed


def read_store() -> dict:
    if not PROFILES_FILE.exists():
        return write_store(make_factory_store())
    try:
        data = json.loads(PROFILES_FILE.read_text(encoding="utf-8"))
        if not isinstance(data, dict) or not isinstance(data.get("profiles"), dict):
            return write_store(make_factory_store())
    except Exception:
        return write_store(make_factory_store())

    profiles = data["profiles"]
    changed = False
    for pid, preset in FACTORY_PRESETS.items():
        if pid not in profiles:
            profiles[pid] = deepcopy(preset)
            changed = True
    for pid, entry in profiles.items():
        if isinstance(entry, dict):
            if ensure_profile_defaults(entry, pid):
                changed = True
    active_id = data.get("activeProfileId", DEFAULT_ACTIVE_ID)
    if active_id not in profiles:
        data["activeProfileId"] = DEFAULT_ACTIVE_ID
        changed = True
    if changed:
        write_store(data)
    return data


def validate_tokens(raw_tokens: Dict[str, str]) -> Dict[str, str]:
    clean: Dict[str, str] = {}
    for key, val in raw_tokens.items():
        if not isinstance(val, str) or not HEX_RE.match(val.strip()):
            raise HTTPException(
                status_code=422,
                detail=f"El token '{key}' debe ser un color hexadecimal #RRGGBB válido.",
            )
        clean[key] = val.strip().upper()
    return clean


app = FastAPI(title="CRM UI Lab API", version="1.2.0")


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "fastapi-uiux",
        "components": 43,
        "backgrounds": 6,
    }


@app.post("/api/backgrounds/upload")
async def upload_background_image(request: Request):
    data = await request.body()
    if not data:
        raise HTTPException(status_code=400, detail="Archivo vacío.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="La imagen supera el límite de 15 MB.")

    content_type = request.headers.get("content-type", "").split(";", 1)[0].strip().lower()
    raw_name = unquote(request.headers.get("x-file-name", "background.png")).strip()
    clean_name = Path(raw_name).name[:80] or "background.png"

    ext = ALLOWED_IMAGE_TYPES.get(content_type)
    if not ext:
        suffix = Path(clean_name).suffix.lower().lstrip(".")
        if suffix in ALLOWED_IMAGE_EXTS:
            ext = "jpg" if suffix == "jpeg" else suffix
        else:
            raise HTTPException(
                status_code=415,
                detail="Formato no soportado. Usa PNG, JPG, WEBP, GIF, AVIF o SVG.",
            )

    digest = hashlib.sha1(data).hexdigest()[:12]
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"bg-{digest}.{ext}"
    (UPLOADS_DIR / filename).write_bytes(data)
    return {"url": f"/uploads/{filename}", "name": clean_name}


@app.get("/api/profiles")
def get_profiles():
    return read_store()


@app.post("/api/profiles")
def save_profile(payload: ProfileSaveRequest):
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=422, detail="El nombre del perfil es obligatorio.")

    clean_tokens = validate_tokens(payload.tokens)
    store = read_store()
    profiles = store["profiles"]

    font = payload.font if payload.font in ALLOWED_FONTS else "Inter"
    radius = payload.radius if payload.radius in (0, 6, 8, 12) else 8
    density = payload.density if payload.density in ("standard", "compact") else "standard"
    background = payload.background if payload.background in ALLOWED_BACKGROUNDS else "none"
    glass_cards = bool(payload.glassCards)
    bg_config = sanitize_bg_config(payload.bgConfig)

    target_id = None
    if not payload.createNew:
        if payload.id and payload.id in profiles:
            target_id = payload.id
        else:
            name_lower = name.lower()
            for pid, entry in profiles.items():
                if not entry.get("builtin", False) and str(entry.get("label", "")).strip().lower() == name_lower:
                    target_id = pid
                    break

    if not payload.createNew and target_id and target_id in FACTORY_PRESETS:
        base_entry = deepcopy(profiles[target_id])
        merged_tokens = {**FACTORY_PRESETS[target_id]["tokens"], **clean_tokens}
        base_entry.update({
            "builtin": True,
            "font": font,
            "radius": radius,
            "density": density,
            "glassCards": glass_cards,
            "background": background,
            "bgConfig": bg_config,
            "swatch": merged_tokens.get("--accent-primary", base_entry["swatch"]),
            "tokens": merged_tokens,
        })
        profiles[target_id] = base_entry
        saved_id = target_id
    else:
        if not payload.createNew and target_id and target_id.startswith("custom-"):
            saved_id = target_id
        else:
            base_slug = f"custom-{slugify_name(name)}"
            saved_id = base_slug
            suffix = 2
            while saved_id in profiles:
                if not payload.createNew and not profiles[saved_id].get("builtin", False) and str(profiles[saved_id].get("label", "")).strip().lower() == name.lower():
                    break
                saved_id = f"{base_slug}-{suffix}"
                suffix += 1
        merged_tokens = {**FACTORY_PRESETS[DEFAULT_ACTIVE_ID]["tokens"], **clean_tokens}
        if "--cta-solid-bg" not in clean_tokens:
            merged_tokens["--cta-solid-bg"] = merged_tokens["--accent-primary"]
        profiles[saved_id] = {
            "id": saved_id,
            "label": name,
            "swatch": merged_tokens["--accent-primary"],
            "builtin": False,
            "ctaUsesAccent": True,
            "font": font,
            "radius": radius,
            "density": density,
            "glassCards": glass_cards,
            "background": background,
            "bgConfig": bg_config,
            "tokens": merged_tokens,
        }

    store["activeProfileId"] = saved_id
    write_store(store)
    return {**store, "savedId": saved_id}


@app.put("/api/profiles/active")
def set_active_profile(payload: ActiveProfileRequest):
    store = read_store()
    if payload.profileId not in store["profiles"]:
        raise HTTPException(status_code=404, detail="Perfil no encontrado.")
    store["activeProfileId"] = payload.profileId
    write_store(store)
    return store


@app.delete("/api/profiles/{profile_id}")
def delete_profile(profile_id: str):
    if profile_id in FACTORY_PRESETS:
        raise HTTPException(status_code=400, detail="No se pueden eliminar los perfiles prediseñados.")
    store = read_store()
    if profile_id not in store["profiles"]:
        raise HTTPException(status_code=404, detail="Perfil personalizado no encontrado.")
    del store["profiles"][profile_id]
    if store.get("activeProfileId") == profile_id:
        store["activeProfileId"] = DEFAULT_ACTIVE_ID
    write_store(store)
    return store


@app.post("/api/profiles/reset")
def reset_profiles():
    previous = read_store()
    custom_profiles = {
        pid: deepcopy(entry)
        for pid, entry in previous.get("profiles", {}).items()
        if pid not in FACTORY_PRESETS and not entry.get("builtin", False)
    }
    restored_profiles = {**deepcopy(FACTORY_PRESETS), **custom_profiles}
    active_id = previous.get("activeProfileId", DEFAULT_ACTIVE_ID)
    if active_id not in restored_profiles:
        active_id = DEFAULT_ACTIVE_ID
    fresh = {
        "activeProfileId": active_id,
        "profiles": restored_profiles,
    }
    write_store(fresh)
    return {"store": fresh, "previous": previous}


@app.post("/api/profiles/restore")
def restore_profiles(payload: RestoreSnapshotRequest):
    snap = payload.store
    if not isinstance(snap, dict) or not isinstance(snap.get("profiles"), dict):
        raise HTTPException(status_code=422, detail="Snapshot inválido.")
    profiles = snap["profiles"]
    for pid, preset in FACTORY_PRESETS.items():
        if pid not in profiles:
            profiles[pid] = deepcopy(preset)
    for pid, entry in profiles.items():
        if isinstance(entry, dict):
            ensure_profile_defaults(entry, pid)
    if snap.get("activeProfileId") not in profiles:
        snap["activeProfileId"] = DEFAULT_ACTIVE_ID
    write_store(snap)
    return snap


if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="portal")
