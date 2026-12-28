import axios from 'axios'
import { uploadApi } from './endpoints'

const MAX_BYTES = 3 * 1024 * 1024

export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('The image must be smaller than 3 MB')
  }

  // 1. Ask OUR server for a signature (it knows the secret, the browser never does)
  const sig = await uploadApi.getSignature()

  // 2. Upload straight to Cloudinary
  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sig.apiKey)
  form.append('timestamp', String(sig.timestamp))
  form.append('signature', sig.signature)
  form.append('folder', sig.folder)

  // Plain axios on purpose: our own JWT must never be sent to a third-party server
  const response = await axios.post<{ secure_url: string }>(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    form,
  )
  return response.data.secure_url
}

/** Asks Cloudinary for a smaller, cropped, optimised copy so menu pages load fast on mobile. */
export function thumbUrl(url: string | null, width = 400): string | null {
  if (!url) return null
  const marker = '/image/upload/'
  if (!url.includes(marker)) return url
  const height = Math.round(width * 0.75)
  return url.replace(marker, `${marker}w_${width},h_${height},c_fill,q_auto,f_auto/`)
}