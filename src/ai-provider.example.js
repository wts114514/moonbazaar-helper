// 开源示例 AI 提供商占位实现：不包含任何真实密钥、私有端点或计费逻辑。
const EXAMPLE_AI_PROVIDER = {
  id: 'example',
  name: '示例提供商（占位）',
  baseUrl: 'https://example.com/v1',
  defaultModel: 'example-model',
  models: ['example-model'],
  noAuth: false,
  free: true,
};

async function askExampleAI(payload = {}, apiKey = '') {
  const prompt = String(payload.prompt || '');
  if (!prompt) return { error: '缺少 prompt' };
  // 示例实现：直接返回本地占位文本。接入真实服务时，请在此处使用你自己的
  // OpenAI 兼容端点与 API Key（不要提交任何密钥到仓库）。
  return {
    content: `[开源示例响应]\n${prompt.slice(0, 200)}`,
    provider: EXAMPLE_AI_PROVIDER.id,
    model: payload.model || EXAMPLE_AI_PROVIDER.defaultModel,
    used: 0,
    limit: 100,
    isPro: false,
    hasKey: !!apiKey,
  };
}

module.exports = { EXAMPLE_AI_PROVIDER, askExampleAI };
