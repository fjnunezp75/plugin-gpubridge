/**
 * GPU-Bridge API client
 */

const GPUBRIDGE_API_URL = 'https://api.gpubridge.xyz/run';
const GPUBRIDGE_BASE_URL = 'https://api.gpubridge.xyz';

export interface GPUBridgeConfig {
    apiKey?: string;
    baseUrl?: string;
}

export interface GPUBridgeResponse {
    job_id: string;
    service: string;
    status: string;
    status_url?: string;
    output?: Record<string, unknown>;
    error?: string;
    estimated_cost_usd?: number;
}

export class GPUBridgeClient {
    private apiKey?: string;
    private baseUrl: string;

    constructor(config: GPUBridgeConfig = {}) {
        this.apiKey = config.apiKey;
        this.baseUrl = config.baseUrl || GPUBRIDGE_BASE_URL;
    }

    private getHeaders(): Record<string, string> {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (this.apiKey) {
            headers['Authorization'] = `Bearer ${this.apiKey}`;
        }
        return headers;
    }

    private async pollJob(statusUrl: string): Promise<GPUBridgeResponse> {
        for (let i = 0; i < 30; i++) {
            await new Promise(r => setTimeout(r, 1000));
            const resp = await fetch(`${this.baseUrl}${statusUrl}`, {
                headers: this.getHeaders(),
            });
            const data: GPUBridgeResponse = await resp.json();
            if (data.status === 'completed') return data;
            if (data.status === 'failed') throw new Error(`GPU-Bridge job failed: ${JSON.stringify(data)}`);
        }
        throw new Error('GPU-Bridge job timed out');
    }

    async run(service: string, input: Record<string, unknown>): Promise<GPUBridgeResponse> {
        const resp = await fetch(`${this.baseUrl}/run`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ service, input }),
        });

        if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(`GPU-Bridge error ${resp.status}: ${JSON.stringify(err)}`);
        }

        const data: GPUBridgeResponse = await resp.json();

        if (data.error) throw new Error(`GPU-Bridge error: ${data.error}`);

        // Handle async jobs
        if (data.status === 'pending' && data.status_url) {
            return this.pollJob(data.status_url);
        }

        return data;
    }

    async generateText(prompt: string, maxTokens = 512): Promise<string> {
        const data = await this.run('llm-4090', { prompt, max_tokens: maxTokens });
        return (data.output as Record<string, string>)?.text || '';
    }

    async getEmbedding(text: string): Promise<number[]> {
        const data = await this.run('embedding-l4', { texts: [text] });
        return (data.output as Record<string, number[]>)?.embedding || [];
    }

    async generateImage(prompt: string): Promise<string> {
        const data = await this.run('image-4090', { prompt, width: 512, height: 512 });
        return (data.output as Record<string, string>)?.url || '';
    }

    async transcribeAudio(audioUrl: string): Promise<string> {
        const data = await this.run('whisper-l4', { audio_url: audioUrl });
        return (data.output as Record<string, string>)?.text || '';
    }
}
