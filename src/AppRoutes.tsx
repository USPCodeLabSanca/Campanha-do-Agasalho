import { Route, Routes } from 'react-router'

import { SiteLayout } from './layouts/SiteLayout'
import { AdminLayout } from './layouts/AdminLayout'

import { Home } from './pages/Home'
import { Campaign } from './pages/Campaign'
import { HowToHelp } from './pages/HowToHelp'
import { CollectionPoints } from './pages/CollectionPoints'
import { Entities } from './pages/Entities'
import { Impact } from './pages/Impact'
import { Participate } from './pages/Participate'
import { Shop } from './pages/Shop'
import { NotFound } from './pages/NotFound'
import { AdminLogin } from './pages/admin/AdminLogin'
import { AdminHome } from './pages/admin/AdminHome'
import { AdminCollectionPoints } from './pages/admin/AdminCollectionPoints'
import { AdminEntities } from './pages/admin/AdminEntities'
import { AdminProducts } from './pages/admin/AdminProducts'
import { AdminEditions } from './pages/admin/AdminEditions'
import { AdminTimeline } from './pages/admin/AdminTimeline'
import { AdminContacts } from './pages/admin/AdminContacts'
import { AdminParticipate } from './pages/admin/AdminParticipate'
import { AdminEvents } from './pages/admin/AdminEvents'
import { AdminMemories } from './pages/admin/AdminMemories'

const isAdminEnabled = import.meta.env.VITE_ADMIN_ENABLED === 'true'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/campanha" element={<Campaign />} />
        <Route path="/como-ajudar" element={<HowToHelp />} />
        <Route path="/pontos-coleta" element={<CollectionPoints />} />
        <Route path="/entidades" element={<Entities />} />
        <Route path="/impacto" element={<Impact />} />
        <Route path="/lojinha" element={<Shop />} />
        <Route path="/participe" element={<Participate />} />
        <Route path="/*" element={<NotFound />} />
      </Route>

      {isAdminEnabled && (
        <>
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route
              path="pontos-de-coleta"
              element={<AdminCollectionPoints />}
            />
            <Route path="entidades" element={<AdminEntities />} />
            <Route path="produtos" element={<AdminProducts />} />
            <Route path="edicoes" element={<AdminEditions />} />
            <Route path="memorias" element={<AdminMemories />} />
            <Route path="linha-do-tempo" element={<AdminTimeline />} />
            <Route path="eventos" element={<AdminEvents />} />
            <Route path="contatos" element={<AdminContacts />} />
            <Route path="participe" element={<AdminParticipate />} />
          </Route>
        </>
      )}
    </Routes>
  )
}
