export type CaptionStyle = 'creative' | 'formal'

const CREATIVE_PROMPT =
  'Generate one short, creative, cinematic, poetic caption for this image. Return caption text only.'

const FORMAL_PROMPT =
  'Generate one concise, formal, and descriptive caption for this image. Return caption text only.'

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'
const MODEL_FALLBACKS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash-latest', 'gemini-1.5-flash']
const PREFERRED_MODELS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash-latest', 'gemini-1.5-flash']

type GeminiModel = {
  name?: string
  supportedGenerationMethods?: string[]
}

function normalizeModelId(modelName: string): string {
  return modelName.replace(/^models\//, '')
}

function getModelScore(modelId: string): number {
  const preferredIndex = PREFERRED_MODELS.indexOf(modelId)
  if (preferredIndex >= 0) {
    return preferredIndex
  }

  if (modelId.includes('flash')) {
    return 100
  }

  return 200
}

async function listGenerateContentModels(apiKey: string): Promise<string[]> {
  const response = await fetch(`${API_BASE}?key=${apiKey}`)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data?.error?.message || 'Failed to list Gemini models.')
  }

  const models: GeminiModel[] = Array.isArray(data?.models) ? data.models : []

  const discovered = models
    .filter((model) => model.supportedGenerationMethods?.includes('generateContent') && model.name)
    .map((model) => normalizeModelId(model.name as string))
    .filter((modelId) => !/embedding|aqa|tts|image|veo|nano/i.test(modelId))
    .sort((a, b) => getModelScore(a) - getModelScore(b))

  const merged = [...discovered, ...MODEL_FALLBACKS]
  return [...new Set(merged)]
}

export function isGeminiAuthError(message: string): boolean {
  return /401|403|api key|permission|unauthorized|forbidden/i.test(message)
}

export async function generateCaption(
  base64Data: string,
  mimeType: string,
  style: CaptionStyle,
  apiKey: string,
): Promise<string> {
  const prompt = style === 'creative' ? CREATIVE_PROMPT : FORMAL_PROMPT
  const candidateModels = await listGenerateContentModels(apiKey)

  let lastErrorMessage = 'Failed to generate caption.'

  for (const model of candidateModels) {
    const apiUrl = `${API_BASE}/${normalizeModelId(model)}:generateContent`

    try {
      const response = await fetch(`${apiUrl}?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const message = data?.error?.message || 'Failed to generate caption.'
        lastErrorMessage = message

        // Try next model if this one is unavailable.
        if (
          response.status === 404 ||
          /not found for api version|not supported for generatecontent|unsupported/i.test(message)
        ) {
          continue
        }

        throw new Error(message)
      }

      const caption = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!caption) {
        throw new Error('No caption generated. Try another image.')
      }

      return caption.trim()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong.'
      lastErrorMessage = message

      if (isGeminiAuthError(message)) {
        throw new Error(message)
      }
    }
  }

  throw new Error(lastErrorMessage)
}