import { api } from '../api/client'
import type { Cadastro, CadastroCriado, Sessao, TermoConsentimento, TermoResponsabilidade, UsuarioAutenticado } from '../api/types'

export const authService = {
  login: (email: string, senha: string) => api.post<Sessao>('/auth/login', { email, senha }),
  me: () => api.get<UsuarioAutenticado>('/auth/me'),
  logout: () => api.post<void>('/auth/logout'),
  recuperarSenha: (email: string) => api.post<{ mensagem: string }>('/auth/recuperar-senha', { email }),
  redefinirSenha: (dados: { token: string; novaSenha: string; confirmacaoSenha: string }) =>
    api.post<{ mensagem: string }>('/auth/redefinir-senha', dados),

  termoPrimeiroAcesso: () => api.get<TermoResponsabilidade>('/auth/primeiro-acesso/termo'),
  definirSenhaPrimeiroAcesso: (dados: { novaSenha: string; confirmacaoSenha: string; aceiteTermo: boolean; versaoTermo: string }) =>
    api.post<Sessao>('/auth/primeiro-acesso', dados),

  // RF01 – cadastro do paciente
  termoConsentimento: () => api.get<TermoConsentimento>('/auth/termo-consentimento'),
  cadastrar: (dados: Cadastro) => api.post<CadastroCriado>('/auth/register', dados),
}
