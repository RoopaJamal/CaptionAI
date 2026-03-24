import { isGeminiAuthError } from '@/lib/gemini'

describe('isGeminiAuthError', () => {
  it('detects explicit 401 and 403 errors', () => {
    expect(isGeminiAuthError('Request failed with status 401')).toBe(true)
    expect(isGeminiAuthError('HTTP 403 forbidden')).toBe(true)
  })

  it('detects common API key auth wording', () => {
    expect(isGeminiAuthError('Invalid API key provided')).toBe(true)
    expect(isGeminiAuthError('Permission denied for this operation')).toBe(true)
    expect(isGeminiAuthError('Unauthorized request')).toBe(true)
  })

  it('does not treat non-auth failures as auth issues', () => {
    expect(isGeminiAuthError('Network timeout while contacting model')).toBe(false)
    expect(isGeminiAuthError('Rate limit exceeded')).toBe(false)
  })
})
