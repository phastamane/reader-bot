import 'dotenv/config'

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing env: ${name}`)
  return value
}

export const env = {
  API_ID: Number(required('API_ID')),
  API_HASH: required('API_HASH'),
}
