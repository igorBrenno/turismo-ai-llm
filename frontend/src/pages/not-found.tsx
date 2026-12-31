import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// Página exibida para qualquer rota que não existe
export default function NotFound() {
  const { currentUser } = useAuth();
  const destino = currentUser ? '/dashboard' : '/';

  return (
    <div className="min-h-screen bg-[#fbf9fa] flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-xl bg-[#041627] text-white flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#505f76]">Erro 404</p>
          <h1 className="text-2xl font-bold text-[#041627]">Página não encontrada</h1>
          <p className="text-sm text-[#44474c]">
            O endereço que você acessou não existe ou foi removido. Confira o link ou volte para o início.
          </p>
        </div>
        <Link
          to={destino}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#041627] text-white text-sm font-semibold rounded-lg hover:bg-[#112336] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {currentUser ? 'Voltar para o Dashboard' : 'Ir para o login'}
        </Link>
      </div>
    </div>
  );
}
