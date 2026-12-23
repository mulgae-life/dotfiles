# 참고 자료

모델 계열별 공식 문서와 참고 링크다.

### OpenAI
- [Using GPT-6.3 — Prompting·Migration (공식)](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra) ⭐ 최신 · [Persistent reasoning (공식)](https://developers.openai.com/api/docs/guides/persistent-reasoning) · [Audio understanding (공식)](https://developers.openai.com/api/docs/guides/audio-understanding) · [Video understanding (공식)](https://developers.openai.com/api/docs/guides/tools-video-understanding)
- [GPT-6.3 Astra 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6.3-astra) · [Introducing GPT-6.3 Astra (발표문)](https://openai.com/index/introducing-gpt-6-3-astra/) · [시스템 카드](https://deploymentsafety.openai.com/gpt-6-3-astra)
- [Using GPT-6.2 — Prompting·Migration (공식)](https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra) (이전 세대, 6.2 Sol은 현행) · [Keep the prefix unchanged (공식)](https://developers.openai.com/api/docs/guides/keep-prefix-unchanged) · [Prompting GPT-6.2 in Codex (공식)](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra)
- [GPT-6.2 Astra 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6.2-astra) · [GPT-6.2 Sol 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6.2-sol) · [Introducing GPT-6.2 Astra and Sol (발표문)](https://openai.com/index/introducing-gpt-6-2-astra-sol/) · [시스템 카드](https://deploymentsafety.openai.com/gpt-6-2-astra-sol)
- [Using GPT-6 — Prompt Guidance·Migration (공식, 6·6.1 전용 원문)](https://developers.openai.com/api/docs/guides/latest-model/gpt-6-astra) (전전 세대, 6.1 Terra·6 Luna는 현행) — 제품군 공통 출발점, 6 Astra에서 관찰된 행동 기준
- [GPT-6 Astra 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6-astra) · [GPT-6.1 Sol 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6.1-sol) · [GPT-6.1 Terra 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6.1-terra) · [Introducing GPT-6.1 Terra (발표문)](https://openai.com/index/introducing-gpt-6-1-terra/) · [GPT-6 Sol 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6-sol) · [GPT-6 Luna 모델 카드 (공식)](https://developers.openai.com/api/docs/models/gpt-6-luna)
- [OpenAI Prompt Engineering](https://platform.openai.com/docs/guides/prompt-engineering)
- [GPT-5.6 Prompting Guide](https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6.md) — 8섹션 프롬프트 계약의 출처. `.md` 주소가 원문이고 HTML 주소는 Using GPT-5.6으로 넘어간다
- [Prompt Personalities (Cookbook)](https://developers.openai.com/cookbook/examples/gpt-5/prompt_personalities)
- [Improve prompts with evaluations](https://developers.openai.com/api/docs/guides/prompt-optimizer) — 대시보드 Prompt Optimizer 종료 안내와 평가 기반 대안
- [API deployment checklist](https://developers.openai.com/api/docs/guides/deployment-checklist) — effort 허용 값, `text.verbosity`, `phase` 보존

### Anthropic
- 모델별 영문 스니펫 원문은 이 스킬의 [claude-5-snippets.md](claude-5-snippets.md)에 있다
- [Prompting Claude Opus 5.6 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) ⭐ 최신 · [What's new in Claude Opus 5.6 (공식)](https://platform.claude.com/docs/en/models/opus-5-6/whats-new-opus-5-6)
- [Prompting Claude Sonnet 5.6 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6) · [What's new in Claude Sonnet 5.6 (공식)](https://platform.claude.com/docs/en/models/sonnet-5-6/whats-new-sonnet-5-6)
- [Prompting Claude Opus 5.5 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)
- [Prompting Claude Fable 5.2 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2) · [What's new in Claude Fable 5.2 (공식)](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2)
- [Prompting Claude Fable 5.1 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1)
- [Prompting Claude Sonnet 5.5 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-5)
- [Prompting Claude Haiku 5.5 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5)
- [Prompting Claude Fable 5 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5)
- [Prompting Claude Opus 5 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)
- [Prompting Claude Sonnet 5 (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5)
- [Prompting best practices (공식)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) — 현역 모델 공통 기법 (Haiku 4.5는 전용 문서 없이 이 문서 기준)
- [Which Claude model should you build with? (claude.dev)](https://claude.dev/blog/which-claude-model-should-you-build-with/) — 품질이 모자랄 때의 순서(검증 수단 → effort → 한 단계 위 모델), 여러 모델을 오갈 때의 요청 기준
- [When to fold subagents into your main agent loop (claude.com)](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) — 서브에이전트를 두는 조건, 도구 수 상한
- [Components of agent memory (Anthropic Engineering)](https://www.anthropic.com/engineering/components-of-agent-memory) — 메모리 용도만 알려 주고 기록 규칙은 고정하지 않기
- [Introducing Claude Fable 5 (공식)](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5)
- [Claude Prompt Engineering Overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)

### Google Gemini
- [What's new in Gemini Helium (공식)](https://aistudio.google.com/docs/whats-new-gemini-helium) ⭐ 최신 · [Developer's guide to Gemini Helium (Cloud)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-helium)
- [What's new in Gemini 4 Neon (공식)](https://aistudio.google.com/docs/whats-new-gemini-4-neon) · [Developer's guide to Gemini 4 Neon (Cloud)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-neon) · [Choosing a model (공식)](https://aistudio.google.com/docs/choosing-a-model)
- [What's new in Gemini 4 Hydrogen (공식)](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen) · [Developer's guide to Gemini 4 Hydrogen (Cloud)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-hydrogen)
- [What's new in Gemini 4 Argon (공식)](https://aistudio.google.com/docs/whats-new-gemini-4-argon) · [Gemini 4 Argon: Developer Guide (AI Studio)](https://aistudio.google.com/learn/gemini-4-argon-developer-guide)
- [What's new in Gemini 4 Carbon (공식)](https://aistudio.google.com/docs/whats-new-gemini-4-carbon) · [Gemini 4 Carbon: Developer Guide (AI Studio)](https://aistudio.google.com/learn/gemini-4-carbon-developer-guide)
- [What's new in Gemini 3.8 Flash (공식)](https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.8)
- [Prompt design strategies (공식)](https://ai.google.dev/gemini-api/docs/prompting-strategies)
- [Thinking (공식)](https://ai.google.dev/gemini-api/docs/thinking)
- [OpenAI compatibility (공식)](https://ai.google.dev/gemini-api/docs/openai)

### Google Gemma 4
- [Gemma 4 모델 카드 (공식)](https://ai.google.dev/gemma/docs/core/model_card_4)
- [Prompt formatting (공식)](https://ai.google.dev/gemma/docs/core/prompt-formatting-gemma4)
- [Function calling (공식)](https://ai.google.dev/gemma/docs/capabilities/text/function-calling-gemma4)
- [MTP 드래프터 (공식)](https://ai.google.dev/gemma/docs/mtp/mtp)
- [Gemma 4 Technical Report (arXiv)](https://arxiv.org/abs/2607.02770)
- [HuggingFace 모델 카드 (31B-it)](https://huggingface.co/google/gemma-4-31B-it)
- [HuggingFace Blog — Gemma 4](https://huggingface.co/blog/gemma4)
- [vLLM Gemma 4 Recipe](https://docs.vllm.ai/projects/recipes/en/latest/Google/Gemma4.html)
- [Simon Willison — Gemma 4 출시일 분석](https://simonwillison.net/2026/Apr/2/gemma-4/)

### Alibaba Qwen 3.8
- [Qwen3.8 GitHub (공식)](https://github.com/QwenLM/Qwen3.8)
- [Qwen-Agent 프레임워크 (공식)](https://github.com/QwenLM/Qwen-Agent)
- [Qwen3.8-Max: A New Bar for Coding and Cowork (Alibaba Cloud 미러)](https://www.alibabacloud.com/blog/qwen3-8-max-a-new-bar-for-coding-and-cowork_603421)
- [Qwen3.8-27B Practical Guide (Alibaba Cloud)](https://www.alibabacloud.com/blog/qwen3-8-27b-practical-guide-control-reasoning-depth-and-extend-context-to-1m-tokens_603509)
- [HuggingFace 모델 카드 (27B)](https://huggingface.co/Qwen/Qwen3.8-27B)
- [QwenCloud OpenAI chat API reference (공식)](https://docs.qwencloud.com/api-reference/chat/openai-chat)
- [Simon Willison — Qwen 3.8 27B overthinking 분석](https://simonwillison.net/2026/Aug/16/qwen-38-27b/)
- [Caleb Fahlgren — Qwen 3 Chat Template 분석 (HF Blog)](https://huggingface.co/blog/qwen-3-chat-template-deep-dive)
