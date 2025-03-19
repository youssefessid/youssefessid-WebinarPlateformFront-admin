// Configuration for the APIs
export const API_CONFIG = {
  // Timeouts (in milliseconds)
  API_TIMEOUT: 15000 as const, // Increased to 15 seconds

  // Number of retries
  MAX_RETRIES: 2 as const,

  // Delay between retries (in milliseconds)
  RETRY_DELAY: 1000 as const, // 1 second
}

