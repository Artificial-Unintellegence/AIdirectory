"""
Free AI Directory — offer discovery

Finds NEW free token / credit offers automatically and retires offers that
disappear from the source (marked expired, never deleted).

Why not scrape provider pricing pages directly? Most of them render pricing
with JavaScript, so a plain HTTP fetch returns no offer text. Instead we parse
maintained open-source directories of free LLM APIs (they track the provider
pricing pages daily) and turn their tables into structured offers.

Run:
  SUPABASE_URL=... SUPABASE_SERVICE_KEY=... python crawler/discover.py
  python crawler/discover.py --dry-run      # preview, touches nothing
"""

import argparse
import os
import re
import sys
from datetime import datetime, timezone

import requests

SUPABASE_URL = (os.environ.get("SUPABASE_URL") or "").rstrip("/")
SUPABASE_KEY = (
    os.environ.get("SUPABASE_SERVICE_KEY")
    or os.environ.get("SUPABASE_KEY")
    or ""
)

HEADERS = {"apikey": SUPABASE_KEY, "Content-Type": "application/json"}
if SUPABASE_KEY.startswith("eyJ"):
    HEADERS["Authorization"] = f"Bearer {SUPABASE_KEY}"

UA = {
    "User-Agent": "OpenModelHubBot/1.0 (+https://github.com/aicrawlhub/AIdirectory)"
}

# Maintained directories with structured markdown tables.
SOURCES = [
    {
        "name": "free-llm-api-resources",
        "url": "https://raw.githubusercontent.com/h-michaelson20/free-llm-api-resources/main/README.md",
        "prefix": "free-llm-api-resources",
    },
]

# Providers whose free offer is compute rather than API tokens.
GPU_PROVIDERS = {
    "modal",
    "lightningai",
    "googlecolab",
    "kaggle",
    "runpod",
    "paperspace",
    "lambda",
    "amdaideveloperprogram",
}
GPU_PROVIDERS = {re.sub(r"[^a-z0-9]", "", p) for p in GPU_PROVIDERS}

# A discovered offer is marked expired after this many consecutive misses.
MISS_LIMIT = 2

# Source display name -> canonical name already used in our database.
ALIASES = {
    "googleaistudio": "Google AI Studio (Gemini)",
    "huggingface": "Hugging Face",
    "mistralplatform": "Mistral AI",
    "nebius": "Nebius AI Studio",
    "ai21": "AI21 Labs",
    "fireworks": "Fireworks AI",
    "alibabacloud": "Alibaba Cloud Model Studio",
    "sambanova": "SambaNova",
    "sambanovacloud": "SambaNova",
    "cloudflareworkersai": "Cloudflare Workers AI",
    "nvidianim": "NVIDIA NIM",
    "githubmodels": "GitHub Models",
    "together": "Together AI",
    "togetherai": "Together AI",
    "cohere": "Cohere",
    "groq": "Groq",
    "cerebras": "Cerebras",
    "openrouter": "OpenRouter",
    "modal": "Modal",
    "hyperbolic": "Hyperbolic",
    "deepseek": "DeepSeek",
    "replicate": "Replicate",
    "perplexity": "Perplexity",
}

REQUIREMENT_MAP = {
    "none": "No requirements",
    "phone": "Phone verification",
    "payment method": "Payment method required",
    "credit card": "Payment method required",
    "application": "Application required",
    "github account": "GitHub account",
}


def norm(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", (name or "").lower())


def canonical(name: str) -> str:
    return ALIASES.get(norm(name), name)


def shorten(text: str, limit: int = 38) -> str:
    """Turn a table cell into a short card-friendly offer string."""
    s = text.replace("**", "").strip()
    s = re.sub(r"<br\s*/?>", " ", s, flags=re.I)
    s = re.sub(r"\([^)]*\)", "", s)  # drop parentheticals
    s = s.replace("/month", "/mo").replace("/months", "/mo")
    s = re.sub(r"\s+/", "/", s)
    s = re.sub(r"\s+", " ", s).strip(" ·—-")
    if len(s) > limit:
        s = s[: limit - 1].rstrip() + "…"
    return s


def clean_requirements(text: str, default: str = "Sign up") -> str:
    s = re.sub(r"\s+", " ", (text or "").strip())
    if not s or s in ("—", "-", "–"):
        return default
    return REQUIREMENT_MAP.get(s.lower(), s)


def split_row(line: str) -> list:
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def find_index(header: list, candidates: list) -> int:
    lowered = [h.lower() for h in header]
    for candidate in candidates:
        for i, cell in enumerate(lowered):
            if candidate in cell:
                return i
    return -1


def parse_tables(markdown: str, source: dict) -> list:
    """Extract offers from the free-provider tables of a directory README."""
    lines = markdown.splitlines()
    offers = []
    heading = ""
    i = 0

    while i < len(lines):
        line = lines[i].strip()

        if line.startswith("#"):
            heading = line.lstrip("#").strip()
            i += 1
            continue

        if line.startswith("|") and heading:
            table = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                table.append(lines[i].strip())
                i += 1

            topic = heading.lower()
            if "startup" in topic or "business" in topic:
                continue
            if not ("free provider" in topic or "trial credit" in topic):
                continue

            if len(table) < 3:
                continue

            header = split_row(table[0])
            name_i = find_index(header, ["provider", "service"])
            limit_i = find_index(
                header, ["free limit", "credits", "free tier", "limits", "free"]
            )
            duration_i = find_index(header, ["duration", "validity"])
            req_i = find_index(header, ["requirements"])

            if name_i < 0 or limit_i < 0:
                continue

            is_trial = "trial" in topic

            for raw in table[2:]:  # skip header + separator
                cells = split_row(raw)
                if len(cells) <= max(name_i, limit_i):
                    continue

                name_cell = cells[name_i]
                link = re.search(r"\[([^\]]+)\]\((https?://[^)]+)\)", name_cell)
                if link:
                    name, url = link.group(1).strip(), link.group(2).strip()
                else:
                    name = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", name_cell).strip()
                    row_link = re.search(r"\((https?://[^)]+)\)", raw)
                    url = row_link.group(1) if row_link else ""

                name = re.sub(r"[\*_`]", "", name).strip()
                offer = shorten(cells[limit_i])
                if not name or len(name) > 60 or not offer:
                    continue
                if offer.lower() in ("—", "-", "n/a", "none"):
                    continue

                duration = (
                    cells[duration_i]
                    if 0 <= duration_i < len(cells)
                    else ""
                )
                duration = re.sub(r"[\*_`]", "", duration).strip()
                if not duration or duration in ("—", "-", "–"):
                    validity = "One-time" if is_trial else "Ongoing"
                else:
                    validity = duration

                requirements = clean_requirements(
                    cells[req_i] if 0 <= req_i < len(cells) else ""
                )

                key = norm(canonical(name))
                category = "gpu_compute" if key in GPU_PROVIDERS else "api_tokens"

                offers.append(
                    {
                        "provider_name": canonical(name),
                        "category": category,
                        "offer_amount": offer,
                        "validity_period": validity,
                        "requirements": requirements,
                        "claim_url": url or f"https://{source['name']}",
                        "is_active": True,
                        "discovered_from": source["prefix"],
                    }
                )
        else:
            i += 1

    return offers


def fetch_markdown(url: str) -> str:
    last_error = None
    for _ in range(3):
        try:
            r = requests.get(url, headers=UA, timeout=30)
            r.raise_for_status()
            return r.text
        except Exception as exc:  # noqa: BLE001
            last_error = exc
    raise RuntimeError(f"could not fetch {url}: {last_error}")


def rest_get(table: str, select: str = "*", params: dict | None = None) -> list:
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/{table}",
        headers=HEADERS,
        params={"select": select, **(params or {})},
        timeout=30,
    )
    if r.status_code >= 300:
        print(f"  GET {table} error {r.status_code}: {r.text[:300]}")
    r.raise_for_status()
    return r.json()


def rest_insert(table: str, rows: list) -> None:
    if not rows:
        return
    r = requests.post(
        f"{SUPABASE_URL}/rest/v1/{table}",
        headers={**HEADERS, "Prefer": "return=minimal"},
        json=rows,
        timeout=60,
    )
    if r.status_code >= 300:
        print(f"  INSERT {table} error {r.status_code}: {r.text[:400]}")
    r.raise_for_status()


def rest_patch(table: str, match: dict, payload: dict) -> None:
    r = requests.patch(
        f"{SUPABASE_URL}/rest/v1/{table}",
        headers={**HEADERS, "Prefer": "return=minimal"},
        params=match,
        json=payload,
        timeout=30,
    )
    if r.status_code >= 300:
        print(f"  PATCH {table} error {r.status_code}: {r.text[:300]}")
    r.raise_for_status()


def column_exists(column: str) -> bool:
    """True when `column` exists on free_tokens (i.e. the migration ran)."""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/free_tokens",
        headers=HEADERS,
        params={"select": column, "limit": 1},
        timeout=30,
    )
    return r.status_code < 300


def category_column_exists() -> bool:
    return column_exists("category")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def run(dry_run: bool = False, limit: int | None = None) -> int:
    collected = []
    sources_ok = 0

    for source in SOURCES:
        try:
            markdown = fetch_markdown(source["url"])
            parsed = parse_tables(markdown, source)
            sources_ok += 1
            print(f"Source {source['name']}: parsed {len(parsed)} offers")
            collected.extend(parsed)
        except Exception as exc:  # noqa: BLE001
            print(f"Source {source['name']} failed: {exc}")

    # De-duplicate within the batch (keep the first occurrence).
    unique = []
    seen = set()
    for offer in collected:
        key = norm(offer["provider_name"])
        if key in seen:
            continue
        seen.add(key)
        unique.append(offer)

    if dry_run or not (SUPABASE_URL and SUPABASE_KEY):
        if not dry_run:
            print("No Supabase credentials; switching to dry-run.")
        for offer in unique[: limit or len(unique)]:
            print(
                f"  [{offer['category']}] {offer['provider_name']} — "
                f"{offer['offer_amount']} ({offer['validity_period']}) "
                f"{offer['claim_url']}"
            )
        print(f"Dry run: {len(unique)} candidate offers.")
        return 0

    # Existing rows that were created by discovery (never touch curated ones).
    has_category = category_column_exists()
    has_expiry = column_exists("miss_count")
    if not has_expiry:
        print(
            "WARNING: miss_count/last_seen_at are missing. Expiry tracking is "
            "disabled until supabase/add_offer_expiry.sql is applied."
        )

    select_cols = "id,provider_name,is_active,discovered_from"
    if has_expiry:
        select_cols += ",miss_count"

    existing = {}
    for source in SOURCES:
        try:
            rows = rest_get(
                "free_tokens",
                select_cols,
                {"discovered_from": f"like.{source['prefix']}*"},
            )
        except Exception as exc:  # noqa: BLE001
            print(f"  could not load existing rows: {exc}")
            rows = []
        for row in rows:
            existing[norm(row["provider_name"])] = row

    present = {norm(offer["provider_name"]) for offer in unique}
    stamp = now_iso()

    # Expire / revive discovery-sourced rows (only when the columns exist).
    expired = 0
    revived = 0
    if has_expiry:
        for key, row in existing.items():
            match = {"id": f"eq.{row['id']}"}
            if key in present:
                if row.get("is_active") is False or (row.get("miss_count") or 0) > 0:
                    rest_patch(
                        "free_tokens",
                        match,
                        {"is_active": True, "miss_count": 0, "last_seen_at": stamp},
                    )
                    if row.get("is_active") is False:
                        revived += 1
            else:
                misses = (row.get("miss_count") or 0) + 1
                payload = {"miss_count": misses}
                if misses >= MISS_LIMIT and row.get("is_active") is not False:
                    payload["is_active"] = False
                    expired += 1
                rest_patch("free_tokens", match, payload)

    # Insert new offers / refresh details of ones still present.
    new_rows = []
    refreshed = 0
    for offer in unique:
        key = norm(offer["provider_name"])
        if key in existing:
            if str(existing[key].get("discovered_from") or "").startswith(
                "free-llm-api-resources"
            ) and key in present:
                payload = {k: v for k, v in offer.items() if k != "provider_name"}
                if not has_category:
                    payload.pop("category", None)
                rest_patch(
                    "free_tokens",
                    {"id": f"eq.{existing[key]['id']}"},
                    payload,
                )
                refreshed += 1
            continue

        row = dict(offer)
        if has_expiry:
            row["miss_count"] = 0
            row["last_seen_at"] = stamp
        if not has_category:
            row.pop("category", None)
        new_rows.append(row)

    if limit:
        new_rows = new_rows[:limit]

    rest_insert("free_tokens", new_rows)
    print(
        f"Discovery: {len(new_rows)} new, {refreshed} refreshed, "
        f"{expired} expired, {revived} revived, "
        f"{len(unique) - len(new_rows) - refreshed} already known."
    )

    if sources_ok == 0:
        return 1
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--limit", type=int, default=None)
    args = parser.parse_args()
    sys.exit(run(dry_run=args.dry_run, limit=args.limit))
