"""
Free AI Directory — crawler

Discovers free/open-source AI models (Hugging Face) and free credit / token
offers (curated provider list) and writes them to Supabase.

Run:
  SUPABASE_URL=https://xxxx.supabase.co \
  SUPABASE_SERVICE_KEY=sb_secret_xxx \
  python crawler/crawl.py

Only needs the `requests` package.
"""

import os
import sys

import requests

SUPABASE_URL = (os.environ.get("SUPABASE_URL") or "").rstrip("/")
SUPABASE_KEY = (
    os.environ.get("SUPABASE_SERVICE_KEY")
    or os.environ.get("SUPABASE_KEY")
    or ""
)

if not SUPABASE_URL or not SUPABASE_KEY:
    print("ERROR: set SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables")
    sys.exit(1)

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Content-Type": "application/json",
}

# Legacy JWT keys (eyJ...) need the Authorization header. New keys
# (sb_secret_...) must NOT be sent as a Bearer token.
if SUPABASE_KEY.startswith("eyJ"):
    HEADERS["Authorization"] = f"Bearer {SUPABASE_KEY}"

# Hugging Face pipeline_tag -> our category
CATEGORY_MAP = {
    "text-generation": "text",
    "text2text-generation": "text",
    "text-classification": "text",
    "token-classification": "text",
    "question-answering": "text",
    "summarization": "text",
    "translation": "text",
    "fill-mask": "text",
    "text-to-image": "image",
    "image-to-text": "image",
    "image-classification": "image",
    "image-segmentation": "image",
    "object-detection": "image",
    "text-to-speech": "audio",
    "text-to-audio": "audio",
    "automatic-speech-recognition": "audio",
    "audio-classification": "audio",
    "audio-to-audio": "audio",
    "text-to-video": "video",
    "image-to-video": "video",
    "video-classification": "video",
}

# Offer categories used by the UI.
#   api_tokens  -> free API credits / token quota
#   gpu_compute -> free GPU hours / compute credits
#   free_models -> free access to hosted models (no credit needed)
API_TOKENS = "api_tokens"
GPU_COMPUTE = "gpu_compute"
FREE_MODELS = "free_models"

# Curated list of providers currently offering free credits / free tiers.
FREE_TOKENS = [
    # ---------- API tokens & credits ----------
    {
        "provider_name": "Groq",
        "category": API_TOKENS,
        "offer_amount": "$5 free credits",
        "validity_period": "One-time",
        "requirements": "Sign up, no card required",
        "claim_url": "https://console.groq.com/keys",
    },
    {
        "provider_name": "Together AI",
        "category": API_TOKENS,
        "offer_amount": "$5 free credits",
        "validity_period": "First month",
        "requirements": "Email signup",
        "claim_url": "https://api.together.xyz/signup",
    },
    {
        "provider_name": "Cerebras",
        "category": API_TOKENS,
        "offer_amount": "1M free tokens",
        "validity_period": "30 days",
        "requirements": "Email signup",
        "claim_url": "https://cloud.cerebras.ai",
    },
    {
        "provider_name": "Google AI Studio (Gemini)",
        "category": API_TOKENS,
        "offer_amount": "Free tier",
        "validity_period": "Ongoing",
        "requirements": "Google account",
        "claim_url": "https://aistudio.google.com",
    },
    {
        "provider_name": "Mistral AI",
        "category": API_TOKENS,
        "offer_amount": "Free tier",
        "validity_period": "Ongoing",
        "requirements": "Email signup",
        "claim_url": "https://console.mistral.ai",
    },
    {
        "provider_name": "Cohere",
        "category": API_TOKENS,
        "offer_amount": "Free trial credits",
        "validity_period": "Trial",
        "requirements": "Email signup",
        "claim_url": "https://dashboard.cohere.com",
    },
    {
        "provider_name": "Hugging Face",
        "category": API_TOKENS,
        "offer_amount": "Free inference credits",
        "validity_period": "Monthly",
        "requirements": "Account",
        "claim_url": "https://huggingface.co",
    },
    {
        "provider_name": "DeepSeek",
        "category": API_TOKENS,
        "offer_amount": "Free trial credits",
        "validity_period": "Trial",
        "requirements": "Sign up",
        "claim_url": "https://platform.deepseek.com",
    },
    {
        "provider_name": "Fireworks AI",
        "category": API_TOKENS,
        "offer_amount": "$1 free credits",
        "validity_period": "One-time",
        "requirements": "Sign up",
        "claim_url": "https://fireworks.ai",
    },
    {
        "provider_name": "SambaNova",
        "category": API_TOKENS,
        "offer_amount": "Free tier",
        "validity_period": "Ongoing",
        "requirements": "Sign up",
        "claim_url": "https://cloud.sambanova.ai",
    },
    {
        "provider_name": "AI21 Labs",
        "category": API_TOKENS,
        "offer_amount": "Free trial",
        "validity_period": "Trial",
        "requirements": "Sign up",
        "claim_url": "https://studio.ai21.com",
    },
    {
        "provider_name": "Perplexity",
        "category": API_TOKENS,
        "offer_amount": "Free API credits",
        "validity_period": "Monthly",
        "requirements": "Sign up",
        "claim_url": "https://docs.perplexity.ai",
    },
    {
        "provider_name": "Replicate",
        "category": API_TOKENS,
        "offer_amount": "Free trial credits",
        "validity_period": "Trial",
        "requirements": "Sign up",
        "claim_url": "https://replicate.com",
    },
    {
        "provider_name": "NVIDIA NIM",
        "category": API_TOKENS,
        "offer_amount": "Free credits",
        "validity_period": "Ongoing",
        "requirements": "NVIDIA account",
        "claim_url": "https://build.nvidia.com",
    },
    {
        "provider_name": "GitHub Models",
        "category": API_TOKENS,
        "offer_amount": "150 free requests/day",
        "validity_period": "Daily",
        "requirements": "GitHub account",
        "claim_url": "https://github.com/marketplace/models",
    },
    {
        "provider_name": "Cloudflare Workers AI",
        "category": API_TOKENS,
        "offer_amount": "10,000 free neurons/day",
        "validity_period": "Daily",
        "requirements": "Cloudflare account",
        "claim_url": "https://developers.cloudflare.com/workers-ai/",
    },
    {
        "provider_name": "Alibaba Cloud Model Studio",
        "category": API_TOKENS,
        "offer_amount": "1M free tokens per model",
        "validity_period": "90 days",
        "requirements": "Alibaba Cloud account (Singapore region)",
        "claim_url": "https://www.alibabacloud.com/en/product/modelstudio",
    },
    {
        "provider_name": "Hyperbolic",
        "category": API_TOKENS,
        "offer_amount": "$1 free credit",
        "validity_period": "One-time",
        "requirements": "Phone verification",
        "claim_url": "https://app.hyperbolic.ai",
    },
    {
        "provider_name": "Nebius AI Studio",
        "category": API_TOKENS,
        "offer_amount": "$1 free credits",
        "validity_period": "Trial",
        "requirements": "Sign up",
        "claim_url": "https://studio.nebius.com",
    },
    # ---------- Free hosted models ----------
    {
        "provider_name": "OpenRouter",
        "category": FREE_MODELS,
        "offer_amount": "Free models",
        "validity_period": "Ongoing",
        "requirements": "Email signup",
        "claim_url": "https://openrouter.ai/models?max_price=0",
    },
    {
        "provider_name": "Z.ai (Zhipu GLM)",
        "category": FREE_MODELS,
        "offer_amount": "Free GLM Flash models",
        "validity_period": "Ongoing",
        "requirements": "Sign up",
        "claim_url": "https://z.ai",
    },
    # ---------- GPU compute credits ----------
    {
        "provider_name": "AMD AI Developer Program",
        "category": GPU_COMPUTE,
        "offer_amount": "$100 free AMD Developer Cloud credits",
        "validity_period": "30 days after activation",
        "requirements": "Apply and be approved for the AMD AI Developer Program",
        "claim_url": "https://developer.amd.com/ai-developer-program/",
    },
    {
        "provider_name": "Modal",
        "category": GPU_COMPUTE,
        "offer_amount": "$30 free compute/month",
        "validity_period": "Monthly",
        "requirements": "Sign up",
        "claim_url": "https://modal.com",
    },
    {
        "provider_name": "Lightning AI",
        "category": GPU_COMPUTE,
        "offer_amount": "30 free credits (~22 GPU hrs)",
        "validity_period": "One-time",
        "requirements": "Sign up",
        "claim_url": "https://lightning.ai",
    },
    {
        "provider_name": "Google Colab",
        "category": GPU_COMPUTE,
        "offer_amount": "Free T4 GPU",
        "validity_period": "~15-30 hrs/week",
        "requirements": "Google account",
        "claim_url": "https://colab.research.google.com",
    },
    {
        "provider_name": "Kaggle",
        "category": GPU_COMPUTE,
        "offer_amount": "30 free GPU hrs/week",
        "validity_period": "Weekly",
        "requirements": "Kaggle account",
        "claim_url": "https://www.kaggle.com/docs/efficient-gpu-usage",
    },
]


def rest_get(table: str, select: str = "*") -> list:
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/{table}",
        headers=HEADERS,
        params={"select": select},
        timeout=30,
    )
    if r.status_code >= 300:
        print(f"  GET {table} error {r.status_code}: {r.text[:400]}")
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
    """Update every row matching `match` (PostgREST filter, e.g. {'id': 'eq.1'})."""
    r = requests.patch(
        f"{SUPABASE_URL}/rest/v1/{table}",
        headers={**HEADERS, "Prefer": "return=minimal"},
        params=match,
        json=payload,
        timeout=30,
    )
    if r.status_code >= 300:
        print(f"  PATCH {table} error {r.status_code}: {r.text[:400]}")
    r.raise_for_status()


def fetch_hf_models(limit: int = 300) -> list:
    r = requests.get(
        "https://huggingface.co/api/models",
        params={"limit": limit, "sort": "downloads", "direction": -1},
        timeout=30,
    )
    r.raise_for_status()
    return r.json()


def crawl_models(max_new: int = 60) -> int:
    existing = {row["name"].lower() for row in rest_get("ai_models", "name")}
    models = fetch_hf_models()

    rows = []
    for m in models:
        model_id = m.get("id") or m.get("modelId")
        if not model_id or "/" not in model_id:
            continue

        name = model_id.split("/")[-1]
        if name.lower() in existing:
            continue

        author = m.get("author") or model_id.split("/")[0]
        pipeline = m.get("pipeline_tag") or "general"
        category = CATEGORY_MAP.get(pipeline, "general")
        tags = m.get("tags") or []
        license_name = next(
            (t.split(":", 1)[1] for t in tags if t.startswith("license:")),
            "unknown",
        )

        rows.append(
            {
                "name": name,
                "provider": author,
                "category": category,
                "type": "open_source",
                "description": f"{pipeline.replace('-', ' ').title()} model by {author}",
                "license": license_name,
                "tags": tags[:5],
                "download_url": f"https://huggingface.co/{model_id}",
                "is_verified": True,
                "discovered_from": "huggingface-api",
            }
        )
        existing.add(name.lower())

        if len(rows) >= max_new:
            break

    rest_insert("ai_models", rows)
    print(f"Models: inserted {len(rows)} new")
    return len(rows)


def category_column_exists() -> bool:
    """True once supabase/add_token_categories.sql has been applied."""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/free_tokens",
        headers=HEADERS,
        params={"select": "category", "limit": 1},
        timeout=30,
    )
    return r.status_code < 300


def crawl_tokens() -> int:
    has_category = category_column_exists()
    if not has_category:
        print(
            "WARNING: free_tokens.category is missing. Run "
            "supabase/add_token_categories.sql in Supabase to enable categories."
        )

    existing = {
        row["provider_name"].lower()
        for row in rest_get("free_tokens", "provider_name")
    }

    new_rows = []
    updated = 0

    for t in FREE_TOKENS:
        payload = {
            **t,
            "is_active": True,
            "discovered_from": "curated-list",
        }
        if not has_category:
            payload.pop("category", None)

        if t["provider_name"].lower() in existing:
            # Keep existing rows fresh (and backfill the category column).
            rest_patch(
                "free_tokens",
                {"provider_name": f"eq.{t['provider_name']}"},
                payload,
            )
            updated += 1
        else:
            new_rows.append(payload)
            existing.add(t["provider_name"].lower())

    rest_insert("free_tokens", new_rows)
    print(f"Tokens: inserted {len(new_rows)} new, updated {updated} existing")
    return len(new_rows)


if __name__ == "__main__":
    failures = []

    try:
        crawl_models()
    except Exception as exc:  # noqa: BLE001
        print(f"Model crawl failed: {exc}")
        failures.append("models")

    try:
        crawl_tokens()
    except Exception as exc:  # noqa: BLE001
        print(f"Token crawl failed: {exc}")
        failures.append("tokens")

    if failures:
        print(f"FAILED: {', '.join(failures)}")
        sys.exit(1)

    print("Crawl complete.")
