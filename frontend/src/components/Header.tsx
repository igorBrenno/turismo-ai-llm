import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { TrendingUp, Bell, HelpCircle, LogOut, User, Menu, X } from 'lucide-react';
import { signOut } from 'firebase/auth'; // Import do método de logout do Firebase
import { auth } from '../firebaseConfig'; // Substitui a importação do supabase
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../contexts/AuthContext';
import { useCityAlerts } from '../hooks/useCityAnalysis';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/pesquisa', label: 'Pesquisa' },
  { to: '/alertas', label: 'Alertas' },
  { to: '/graficos', label: 'Gráficos' },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-4 py-2 rounded-md font-semibold transition-colors ${
    isActive ? 'bg-[#d2e4fb] text-[#0b1d2d]' : 'text-[#505f76] hover:text-[#041627]'
  }`;

// Guia rápido exibido pelo botão de ajuda
const AJUDA = [
  { titulo: 'Dashboard', texto: 'visão geral da sua cidade: indicadores, mapa de risco e alertas detectados pela IA.' },
  { titulo: 'Pesquisa', texto: 'busca pontos turísticos de qualquer cidade no Google Places.' },
  { titulo: 'Alertas', texto: 'registre ocorrências e crie buscas personalizadas para a IA procurar nos comentários.' },
  { titulo: 'Gráficos', texto: 'ranking do índice de perigo de cada ponto e exportação dos dados.' },
  { titulo: 'Sino', texto: 'mostra quantos alertas da sua cidade ainda não foram resolvidos.' },
];

const SEM_SPOTS: never[] = [];

export default function Header() {
  const [menuPerfilAberto, setMenuPerfilAberto] = useState(false);
  const [menuNavAberto, setMenuNavAberto] = useState(false);
  const [menuAjudaAberto, setMenuAjudaAberto] = useState(false);
  const currentUser = useAuth()
  const navigate = useNavigate();
  const { profile } = useProfile(); // Puxa os dados reais do banco ou fallback

  // Alertas não resolvidos da cidade do usuário (mesma fonte da tabela de ocorrências do Dashboard)
  const cidade = currentUser.currentUser?.cityChoiceForAnalysis;
  const { alerts } = useCityAlerts(cidade?.placeId, cidade?.name, SEM_SPOTS);
  const alertasPendentes = alerts.length;

  const irParaOcorrencias = () => {
    const tabela = document.getElementById('ocorrencias');
    if (tabela) tabela.scrollIntoView({ behavior: 'smooth' });
    else navigate('/dashboard#ocorrencias');
  };

  const handleLogout = async () => {
    try {
      setMenuPerfilAberto(false);
      // Remove a sessão do usuário no Firebase
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const handleProfile = () => {
    setMenuPerfilAberto(false);
    navigate('/profile');
  };

  return (
    <header className="bg-white border-b border-[#E2E8F0] px-4 md:px-6 py-3 md:py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2 md:gap-8">
        {/* Botão do menu (apenas mobile) */}
        <button
          className="md:hidden p-2 -ml-2 text-[#505f76] hover:text-[#041627]"
          onClick={() => setMenuNavAberto(!menuNavAberto)}
          aria-label={menuNavAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuNavAberto}
        >
          {menuNavAberto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#041627] text-white rounded">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight leading-none">
            FEASE<br/><span className="text-[#505f76] text-sm">AI</span>
          </span>
        </div>

        {/* Links de Navegação (desktop) */}
        <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
          {LINKS.map(link => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Links de Navegação (mobile): painel abaixo do header */}
      {menuNavAberto && (
        <nav className="md:hidden absolute left-0 right-0 top-full bg-white border-b border-[#E2E8F0] shadow-md px-4 py-2 flex flex-col gap-1 text-sm font-medium">
          {LINKS.map(link => (
            <NavLink key={link.to} to={link.to} className={navLinkClass} onClick={() => setMenuNavAberto(false)}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}

      {/* Notificações & Perfil */}
      <div className="flex items-center gap-3 md:gap-6">
        <div className="flex items-center gap-1 md:gap-3 text-[#505f76]">
          <button
            className="relative p-1 hover:text-[#041627]"
            onClick={irParaOcorrencias}
            aria-label={`${alertasPendentes} alertas pendentes`}
            title={alertasPendentes > 0 ? `${alertasPendentes} alertas pendentes na sua cidade` : 'Nenhum alerta pendente'}
          >
            <Bell className="w-5 h-5" />
            {alertasPendentes > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#ba1a1a] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {alertasPendentes > 99 ? '99+' : alertasPendentes}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              className="p-1 hover:text-[#041627] relative z-20"
              onClick={() => setMenuAjudaAberto(!menuAjudaAberto)}
              aria-label="Ajuda"
              aria-expanded={menuAjudaAberto}
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {menuAjudaAberto && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuAjudaAberto(false)}></div>
                <div className="absolute right-0 top-10 w-72 max-w-[calc(100vw-2rem)] bg-white border border-[#E2E8F0] rounded-md shadow-lg p-4 z-20 text-left space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#041627]">Como usar o FEASE AI</p>
                  <ul className="space-y-2.5">
                    {AJUDA.map(item => (
                      <li key={item.titulo} className="text-xs text-[#44474c] leading-relaxed">
                        <span className="font-semibold text-[#041627]">{item.titulo}:</span> {item.texto}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bloco do Perfil com Dropdown */}
        <div className="flex items-center gap-3 border-l border-[#E2E8F0] pl-3 md:pl-6 relative">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-[#1b1c1d]">
              { currentUser.currentUser?.userName }
            </p>
          </div>
          
          <button 
            onClick={() => setMenuPerfilAberto(!menuPerfilAberto)}
            className="focus:outline-none hover:opacity-80 transition-opacity relative z-20"
          >
            <img 
              src={profile?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"} 
              alt="Avatar" 
              className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0]"
            />
          </button>

          {/* Menu Dropdown de Perfil */}
          {menuPerfilAberto && (
            <>
              {/* Backdrop invisível para fechar o menu ao clicar fora */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setMenuPerfilAberto(false)}
              ></div>
              
              <div className="absolute right-0 top-12 mt-2 w-48 bg-white border border-[#E2E8F0] rounded-md shadow-lg py-1 z-20 text-left">
                {/* Informações visíveis apenas em telas menores (Mobile) */}
                <div className="px-4 py-2 border-b border-[#E2E8F0] sm:hidden">
                  <p className="text-sm font-semibold text-[#1b1c1d]">
                    { currentUser.currentUser?.userName }
                  </p>
                </div>

                <button 
                  onClick={handleProfile}
                  className="w-full px-4 py-2.5 text-xs text-[#44474c] hover:bg-slate-50 font-medium flex items-center gap-2 transition-colors"
                >
                  <User className="w-3.5 h-3.5" /> Meu Perfil
                </button>

                <button 
                  onClick={handleLogout}
                  className="w-full px-4 py-2.5 text-xs text-rose-700 hover:bg-rose-50 font-medium flex items-center gap-2 border-t border-[#E2E8F0] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sair da Conta
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}