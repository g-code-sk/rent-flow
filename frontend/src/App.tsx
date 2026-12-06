import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute } from '@/components/auth/GuestRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { Notifications } from '@/components/ui/Notifications'
import { CalculatorPage } from '@/pages/CalculatorPage'
import { HomePage } from '@/pages/HomePage'
import { MethodologyPage } from '@/pages/MethodologyPage'
import { PlanPage } from '@/pages/PlanPage'
import { PrivacyPage } from '@/pages/PrivacyPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { SignInPage } from '@/pages/SignInPage'

function App() {
   return (
      <BrowserRouter>
         <Routes>
            <Route element={<AppLayout />}>
               <Route index element={<HomePage />} />
               <Route path="kalkulacka" element={<CalculatorPage />} />
               <Route path="plan" element={<PlanPage />} />
               <Route path="metodika" element={<MethodologyPage />} />
               <Route path="ochrana-udajov" element={<PrivacyPage />} />
               <Route element={<GuestRoute />}>
                  <Route path="registracia" element={<RegisterPage />} />
                  <Route path="prihlasenie" element={<SignInPage />} />
               </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
         </Routes>
         <Notifications />
      </BrowserRouter>
   )
}

export default App
