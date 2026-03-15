/**
 * GPU-Bridge Plugin for ElizaOS
 *
 * Provides GPU inference via GPU-Bridge — 30 AI services (LLM, image, embeddings,
 * STT, TTS, video, PDF parsing) through a single POST endpoint.
 * Supports API key auth and x402 autonomous payments (USDC on Base L2).
 *
 * Services: llm-4090, embedding-l4, image-4090, whisper-l4, tts-l4, rerank, pdf-parse, +more
 */

export { gpuBridgePlugin as default } from './plugin';
export { gpuBridgePlugin } from './plugin';
