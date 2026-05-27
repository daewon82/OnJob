import OpenAI from 'openai'

// 싱글톤 클라이언트
let client: OpenAI | null = null

export function getOpenAIClient(): OpenAI {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set')
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return client
}

export function isOpenAIEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY
}
