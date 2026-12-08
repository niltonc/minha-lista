import { useEffect } from 'react'
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { AuthProvider } from './lib/auth'
import CreateList from './pages/CreateList'
import Landing from './pages/Landing'
import ManageList from './pages/ManageList'
import MyLists from './pages/MyLists'
import NotFound from './pages/NotFound'
import PublicList from './pages/PublicList'

/** Volta ao topo a cada troca de página e respeita âncoras como /#como-funciona. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname, hash])
  return null
}

function SiteLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Landing />} />
          <Route path="criar" element={<CreateList />} />
          <Route path="minhas-listas" element={<MyLists />} />
          <Route path="painel/:id" element={<ManageList />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="l/:slug" element={<PublicList />} />
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  )
}
