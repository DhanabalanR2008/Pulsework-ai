export async function retryAIRequest(apiCall, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall()
    } catch (error) {
      const status = error?.status || error?.statusCode
      const retryableErrors = [429, 500, 502, 503, 504]

      if (!retryableErrors.includes(status) || attempt === maxRetries) {
        throw error
      }

      const delay = 2000 * Math.pow(2, attempt - 1)
      console.warn(
        `Gemini request failed (${status}). Retrying ${attempt}/${maxRetries - 1} after ${delay}ms`
      )
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}
