export interface Representante {
  id: string
  nome: string
  whatsapp: string
  linkCadastro: string
}

export const REPRESENTANTES: Record<string, Representante> = {
  "110956": {
    id: "110956",
    nome: "Francisco Eliedisom Dos Santos",
    whatsapp: "5584981321396",
    linkCadastro: "https://associarse.com.br"
  },
  "88389": {
    id: "88389",
    nome: "Wagner Cruz Vieira",
    whatsapp: "5521996098857",
    linkCadastro: "https://wagner.associarse.com.br"
  },
  "114874": {
      id: "114874",
      nome: "Renato De Fátima De Oliveira",
      whatsapp: "5524999827813",
     linkCadastro: "https://associarse.com.br/114874"
    },
  "109636": {
      id: "109636",
      nome: "Joao Marcio De Assafrao",
      whatsapp: "5521970792051",
     linkCadastro: "https://associarse.com.br/109636"
    },
  "117623": {
      id: "117623",
      nome: "José Fernando Dos Santos Silva",
      whatsapp: "556291476631",
     linkCadastro: "https://associarse.com.br/117623"
    },
  "164146": {
      id: "164146",
      nome: "Wanessa Kristiny Chagas Faustino",
      whatsapp: "5563992182456",
      linkCadastro: "https://associarse.com.br/164146"
    },
  "135302": {
      id: "135302",
      nome: "Antonia Erivania Delmiro Jacinto",
      whatsapp: "558498410187",
      linkCadastro: "https://associarse.com.br/135302"
    },
  "192218": {
      id: "192218",
      nome: "Jean Barreto Gabriel",
      whatsapp: "5521975969506",
     linkCadastro: "https://barretoconecta.associarse.com.br"
    },
  "3685": {
      id: "3685",
      nome: "Gustavo Santos Paiva",
      whatsapp: "5591920077366",
      linkCadastro: "https://associarse.com.br/3685"
    },

  "135302": {
      id: "135302",
      nome: "Antonia Erivania Delmiro Jacinto",
      whatsapp: "558498410187",
      linkCadastro: "https://associarse.com.br/135302"
    },

  "137126": {
      id: "137126",
      nome: "Pablo De Carvalho Ferreira",
      whatsapp: "5521991787186",
      linkCadastro: "https://associarse.com.br/137126"
    },
};

// Define o representante padrão que aparece quando acessam a raiz do site (ex: /)
export const REPRESENTANTE_PADRAO: Representante = REPRESENTANTES["110956"];
