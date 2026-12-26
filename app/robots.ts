import type { MetadataRoute } from 'next'

const trainingBots = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'meta-externalagent',
  'MistralAI-Training',
  'Amazonbot',
  'CCBot',
  'Bytespider',
]

const userBots = [
  'ChatGPT-User',
  'Claude-User',
  'Perplexity-User',
  'meta-externalfetcher',
  'MistralAI-User',
  'Amzn-User',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: trainingBots, disallow: '/' },
      { userAgent: userBots, disallow: '/' },
    ],
  }
}