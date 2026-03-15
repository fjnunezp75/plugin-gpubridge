# @gpubridge/plugin-gpubridge

ElizaOS plugin for [GPU-Bridge](https://gpubridge.xyz) — 30 AI services via one endpoint.

## Install

```bash
npm install @gpubridge/plugin-gpubridge
```

## Setup

```bash
GPUBRIDGE_API_KEY=gpub_...  # Get at https://gpubridge.xyz
GPUBRIDGE_MODEL=llm-4090    # Optional, default: llm-4090
```

Or use **x402 autonomous payments** (no API key needed — agent pays with USDC on Base L2):
```bash
# Leave GPUBRIDGE_API_KEY unset — plugin will use x402 flow
```

## Register in your ElizaOS agent

```typescript
import { gpuBridgePlugin } from '@gpubridge/plugin-gpubridge';

const agent = new AgentRuntime({
    plugins: [gpuBridgePlugin],
    // ...
});
```

## Supported model types

| ModelType | Service | Description |
|-----------|---------|-------------|
| `TEXT_SMALL` | `llm-4090` | Fast LLM inference (Llama 70B) |
| `TEXT_LARGE` | `llm-4090` | LLM with higher token limit |
| `TEXT_EMBEDDING` | `embedding-l4` | 1024-dim text embeddings |
| `IMAGE` | `image-4090` | Image generation (FLUX/SD) |

## All 30 services

GPU-Bridge also exposes STT (Whisper), TTS, video, PDF parsing, reranking, NSFW detection, and more via the client directly:

```typescript
import { GPUBridgeClient } from '@gpubridge/plugin-gpubridge/client';

const client = new GPUBridgeClient({ apiKey: 'gpub_...' });
const text = await client.transcribeAudio('https://example.com/audio.mp3');
const image = await client.generateImage('a cyberpunk city at night');
```

Full catalog: `curl https://api.gpubridge.xyz/catalog`

## Links

- Website: https://gpubridge.xyz
- Registry: [elizaos-plugins/registry](https://github.com/elizaos-plugins/registry)
