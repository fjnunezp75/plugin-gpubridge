/**
 * GPU-Bridge Plugin for ElizaOS
 */

import type {
    GenerateTextParams,
    IAgentRuntime,
    Plugin,
} from '@elizaos/core';
import { ModelType, logger } from '@elizaos/core';
import { z } from 'zod';
import { GPUBridgeClient } from './client';

const configSchema = z.object({
    GPUBRIDGE_API_KEY: z.string().optional(),
    GPUBRIDGE_MODEL: z.string().default('llm-4090'),
    GPUBRIDGE_MAX_TOKENS: z.string().transform(Number).default('512'),
});

type GPUBridgeConfig = z.infer<typeof configSchema>;

let client: GPUBridgeClient | null = null;
let config: GPUBridgeConfig | null = null;

export const gpuBridgePlugin: Plugin = {
    name: 'plugin-gpubridge',
    description: 'GPU-Bridge integration for ElizaOS — 30 AI services (LLM, image, embeddings, STT) via one endpoint. Supports x402 autonomous payments.',

    async init(_, runtime: IAgentRuntime): Promise<void> {
        try {
            const raw = {
                GPUBRIDGE_API_KEY: runtime.getSetting('GPUBRIDGE_API_KEY') || process.env.GPUBRIDGE_API_KEY,
                GPUBRIDGE_MODEL: runtime.getSetting('GPUBRIDGE_MODEL') || process.env.GPUBRIDGE_MODEL || 'llm-4090',
                GPUBRIDGE_MAX_TOKENS: runtime.getSetting('GPUBRIDGE_MAX_TOKENS') || process.env.GPUBRIDGE_MAX_TOKENS || '512',
            };

            config = configSchema.parse(raw);
            client = new GPUBridgeClient({ apiKey: config.GPUBRIDGE_API_KEY });

            if (!config.GPUBRIDGE_API_KEY) {
                logger.warn('GPU-Bridge: No API key set. Using x402 autonomous payment mode. Set GPUBRIDGE_API_KEY for standard auth.');
            } else {
                logger.info('GPU-Bridge plugin initialized.');
            }
        } catch (err) {
            logger.error('GPU-Bridge plugin init failed:', err);
            throw err;
        }
    },

    models: {
        [ModelType.TEXT_SMALL]: async (runtime: IAgentRuntime, params: GenerateTextParams): Promise<string> => {
            if (!client) throw new Error('GPU-Bridge client not initialized');
            const prompt = typeof params.prompt === 'string' ? params.prompt : String(params.prompt);
            return client.generateText(prompt, config?.GPUBRIDGE_MAX_TOKENS || 512);
        },

        [ModelType.TEXT_LARGE]: async (runtime: IAgentRuntime, params: GenerateTextParams): Promise<string> => {
            if (!client) throw new Error('GPU-Bridge client not initialized');
            const prompt = typeof params.prompt === 'string' ? params.prompt : String(params.prompt);
            return client.generateText(prompt, config?.GPUBRIDGE_MAX_TOKENS || 1024);
        },

        [ModelType.TEXT_EMBEDDING]: async (runtime: IAgentRuntime, params: { text: string }): Promise<number[]> => {
            if (!client) throw new Error('GPU-Bridge client not initialized');
            return client.getEmbedding(params.text);
        },

        [ModelType.IMAGE]: async (runtime: IAgentRuntime, params: { prompt: string }): Promise<string> => {
            if (!client) throw new Error('GPU-Bridge client not initialized');
            return client.generateImage(params.prompt);
        },
    },
};
