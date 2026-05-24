export type CarteiraScope = {
  isAdmin: boolean
  carteiraIds: string[]
}

export async function getPermittedCarteiras(): Promise<CarteiraScope> {
  return {
    isAdmin: true,
    carteiraIds: [],
  }
}
