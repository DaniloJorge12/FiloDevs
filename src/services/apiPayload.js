export function apiList(payload, ...fields) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.dados?.itens)) return payload.dados.itens
  for (const field of fields) {
    if (Array.isArray(payload?.[field])) return payload[field]
  }
  throw new Error('Não foi possível ler a lista recebida do servidor.')
}

export function apiItem(payload) {
  return payload?.dados?.item ?? payload?.data ?? payload?.item ?? payload
}
