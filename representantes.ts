export interface Representante {
  id: string
  nome: string
  whatsapp: string
  linkCadastro: string
}

const SUPABASE_URL = "https://cktcebakwzwiohuthriq.supabase.co"
const SUPABASE_KEY = "sb_publishable_98xjOgi8OuiOfzGP5Xx5IQ_nfqofurm"

export const REPRESENTANTE_PADRAO: Representante = {
  id: "110956",
  nome: "Francisco Eliedisom Dos Santos",
  whatsapp: "5584981321396",
  linkCadastro: "https://associarse.com.br",
}

type PaginaDeVendasRow = {
  ID: number | string
  NOME: string | null
  WHATSAPP: string | null
  LINKDECADASTRO: string | null
}

export async function buscarRepresentante(
  id: string
): Promise<Representante | null> {
  const idNumero = Number(id)
  if (!Number.isInteger(idNumero)) return null

  const endpoint =
    `${SUPABASE_URL}/rest/v1/paginadevendas` +
    `?ID=eq.${encodeURIComponent(String(idNumero))}` +
    `&select=ID,NOME,WHATSAPP,LINKDECADASTRO&limit=1`

  try {
    const res = await fetch(endpoint, {
      headers: { apikey: SUPABASE_KEY },
      cache: "no-store",
    })
    if (!res.ok) return null

    const rows = (await res.json()) as PaginaDeVendasRow[]
    const row = rows[0]
    if (!row || !row.NOME) return null

    const idStr = String(row.ID)
    const linkFallback =
      idStr === "110956"
        ? "https://associarse.com.br"
        : `https://associarse.com.br/${idStr}`

    return {
      id: idStr,
      nome: row.NOME,
      whatsapp: row.WHATSAPP ?? "",
      linkCadastro: row.LINKDECADASTRO?.trim() || linkFallback,
    }
  } catch {
    return null
  }
}
