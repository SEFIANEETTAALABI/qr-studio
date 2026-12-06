import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  timeout: 15000,
})

/**
 * Les erreurs du backend sont du JSON, mais comme on demande un blob (PNG),
 * Axios les renvoie aussi sous forme de blob : on les relit pour afficher le message.
 */
async function extractMessage(err) {
  if (err.response) {
    const data = err.response.data
    if (data instanceof Blob) {
      try {
        const json = JSON.parse(await data.text())
        if (json.message) return json.message
      } catch {
        /* corps non JSON : on retombe sur le message générique */
      }
    }
    return `Erreur du serveur (code ${err.response.status}).`
  }
  if (err.code === 'ECONNABORTED') {
    return 'Le serveur met trop de temps à répondre.'
  }
  return "Impossible de joindre le serveur. Vérifiez que le backend est démarré (http://localhost:8080)."
}

/** Envoie la requête et retourne l'image PNG sous forme de Blob. */
export async function generateQr(payload) {
  try {
    const response = await api.post('/api/qr/generate', payload, { responseType: 'blob' })
    return response.data
  } catch (err) {
    throw new Error(await extractMessage(err))
  }
}

/** Retourne true si l'API répond. */
export async function checkHealth() {
  try {
    const { data } = await api.get('/api/qr/health', { timeout: 5000 })
    return data?.status === 'UP'
  } catch {
    return false
  }
}
