import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Dashboard from './pages/dashboard';
import Login from './pages/login'
import Register from './pages/register'
import Profile from './pages/profile-settings'
import Pesquisa from './pages/city-search'
import SpotDetails from './pages/SpotDetails'
import AlertRules from './pages/alert-rules'
import Charts from './pages/charts'
import SpotAnalysis from './pages/spot-analysis'
import NotFound from './pages/not-found'
import { SearchContextProvider } from './contexts/SearchContext';
import MainLayout from './layouts/MainLayout';
import { AuthContextProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
export default function App() {
  


  function PrivateRoutes(){
    const {currentUser, loading} = useAuth();
    if(loading){
      return <div className="min-h-screen flex items-center justify-center">Verificando sessão...</div>;
    }
    return currentUser ? <Outlet/> : <Navigate to ="/" replace/>
  }
  
  return (
    <AuthContextProvider>
      <SearchContextProvider>  
        <BrowserRouter>
          <Routes>
            {/* Rota pública de login - não exibe o Header */}
            <Route path="/" element={<Login />} />
            {/* Rota de registro */}
            <Route path='/register' element={<Register/>}/>
            <Route element={<PrivateRoutes />} >



              <Route path='/profile' element={<Profile/>}/>

              <Route element = {<MainLayout />}>
                {/* Rotas administrativas - O Dashboard renderiza seu próprio Header */}
                <Route path="/dashboard" element={<Dashboard />} />

                <Route path='/pesquisa' element={<Pesquisa/>}/>

                <Route path="/spot/:id" element={<SpotDetails />} />

                <Route path='/alertas' element={<AlertRules/>}/>

                <Route path='/graficos' element={<Charts/>}/>

                <Route path='/graficos/spot/:cityId/:spotId' element={<SpotAnalysis/>}/>

                {/* <Route path="/pontos-turisticos" element={<PontosTuristicos />} /> */}
                
                {/* Endereços antigos que eram só placeholders: levam para onde o conteúdo existe hoje */}
                <Route path="/analise-detalhada" element={<Navigate to="/graficos" replace />} />
                <Route path="/configuracoes" element={<Navigate to="/profile" replace />} />
            </Route>
            </Route>

            {/* Qualquer outra rota */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ SearchContextProvider>
    </AuthContextProvider>
  );
}