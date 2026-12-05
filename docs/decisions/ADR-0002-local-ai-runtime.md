# ADR-0002: Local vision inference with one runtime repository

Date: 2026-12-05. Owner: Codex. Status: accepted for single-user demo.

The user requires entirely local inference, portable Docker deployment and GitHub publication. Initial hardware is i7-10850H, 32 GB RAM, Quadro T1000 4 GB.

Decision: add ai-runtime as a fourth sibling repository. Run pinned Ollama and Qwen3-VL 2B Instruct Q4_K_M, with a persistent model volume and hash-checked initializer. Keep prompt/validation code with the existing Java backend, and orchestration with database. Provide CPU and NVIDIA configurations. Avoid a Python microservice because no independent application lifecycle is needed.

Use vision for shopping-list/receipt transcription and text inference only for ambiguous catalog matches. Hard constraints, explicit choices, observed purchase preferences, money and basket ranking remain deterministic. Real AI output never creates catalog IDs or prices. All image extraction requires user review.

Alternatives: cloud APIs conflict with local-only preference; larger 4B/8B models consume more VRAM and risk CPU offload on this machine; separate OCR/embedding/vector DB services add operational cost for this small demo. Revisit these after measured failures, not preemptively.

Consequences: one-user concurrency, bounded context/image/output size and explicit timeouts; model accuracy must be checked on target images. Long receipts may need cropping/splitting. Initial downloads need network, later inference does not. Weights are not tracked in Git. Synthetic price data remains synthetic regardless of AI provider.
