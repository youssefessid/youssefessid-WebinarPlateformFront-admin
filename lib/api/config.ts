// Update the API configuration to have more reasonable timeouts
export const API_CONFIG = {
  // Timeouts (in milliseconds)
  API_TIMEOUT: 5000 as const, // Reduced to 5 seconds for better UX

  // Number of retries
  MAX_RETRIES: 1 as const, // Reduced to 1 retry

  // Delay between retries (in milliseconds)
  RETRY_DELAY: 1000 as const, // 1 second
}

