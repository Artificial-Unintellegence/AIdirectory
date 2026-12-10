python3 -c '
s = chr(47)
b = "https:" + s + s + "img.shields.io" + s + "badge" + s
site = "https:" + s + s + "faid-ai.vercel.app"

readme = f"""<div align="center">

![OpenModelHub Banner](assets/banner.png)

# 🧠 OpenModelHub

**Discover 320+ free open-source AI models and 660+ active free API token offers — updated automatically every 6 hours.**

[![Live App]({b}Live_Directory-faid--ai.vercel.app-000000?style=for-the-badge)]({site})
[![Auto-Updated]({b}Crawler_Sync-Every_6_Hours-10B981?style=for-the-badge)]({site})
[![Official Links Only]({b}100%25_Verified-Official_Sources_Only-3B82F6?style=for-the-badge)]({site})

[Explore Models]({site}) • [Claim Free API Credits]({site}) • [Submit a Resource]({site})

</div>

---

## ✨ Why OpenModelHub?

Finding genuinely free AI compute and downloadable weights shouldn\x27t mean digging through dead links, expired promos, or paywalled blogs. **OpenModelHub** tracks what is actually free right now—linking straight to official model repos and provider consoles.

| Feature | What You Get |
| :--- | :--- |
| **🤖 Open-Source Models** | Curated GGUF, MLX, Safetensors, and Diffusers weights ready to run locally via Hugging Face & GitHub. |
| **🎟️ Free API Token Offers** | Live rate limits, token allowances, and direct claim links for providers like Groq, Google AI Studio, OpenRouter, and Cerebras. |
| **⏱️ 6-Hour Auto-Discovery** | Automated pipelines scan Hugging Face and maintained LLM API directories every 6 hours to surface new releases. |
| **🚨 Dead-Link & Expiry Tracking** | Offers that vanish across consecutive checks are automatically flagged as expired—and revived if they return. |
| **🔗 Direct Official Sources** | Zero mirror hosting or middleman wrappers. Every download and claim button goes straight to the source. |

---

## 🔍 What\x27s Inside the Directory?

### 1. Downloadable Open-Source Models
Filter models by modality, quantization format, and license:
* **Text & Reasoning:** Qwen, Nemotron, Llama, and Mistral variants (`GGUF`, `Safetensors`, `FP8`).
* **Apple Silicon Ready:** Pre-quantized `MLX` 4-bit builds for fast local inference on Mac.
* **Vision & 3D:** Multimodal image-to-text models and ComfyUI-compatible 3D/diffusion weights.

### 2. Active Free API Credits & Tiers
Compare free developer tiers at a glance without reading fine print:
* **Daily & Per-Minute Quotas:** Clear breakdowns of requests/day, tokens/minute, and credit caps.
* **Requirement Checks:** Know upfront whether a provider requires a credit card, phone verification, or zero setup.

---

## 🛡️ Curation & Verification Principles

* **No Re-Hosted Weights:** We index metadata and link directly to official Hugging Face repositories, GitHub releases, and provider dashboards.
* **Quality-First Filtering:** Newly discovered models and token offers undergo automated checks and review before appearing as verified listings.
* **Community Submissions:** Know a provider handing out free inference credits or a standout open-weights release? Submit it directly through the web app.

---

<div align="center">

**Built for developers, researchers, and tinkerers building with open AI.**

**[👉 Launch OpenModelHub]({site})**

</div>
"""

with open("README.md", "w", encoding="utf-8") as f:
    f.write(readme)
print("README.md updated successfully!")
'
