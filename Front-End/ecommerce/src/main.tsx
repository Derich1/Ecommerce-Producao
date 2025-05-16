import { createRoot } from 'react-dom/client'
import AppRoutes from './routes/routes.tsx'
import { store, persistor } from './Redux/store.ts'
import { Provider } from "react-redux"
import "./index.css"
import { AuthProvider } from './AuthContext.tsx'
import { PersistGate } from 'redux-persist/integration/react'
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')!).render(
  
    <Provider store={store}>
      <AuthProvider>
        <PersistGate loading={<div>Carregando...</div>} persistor={persistor}>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
        </PersistGate>
      </AuthProvider>
    </Provider>
  ,
)