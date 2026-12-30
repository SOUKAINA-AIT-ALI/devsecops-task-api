import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import { TasksProvider } from './context/TasksContext'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import Calendar from './pages/Calendar'
import Settings from './pages/Settings'
import AuthPage from './pages/AuthPage'
import Security from './pages/Security'

function App() {
 return <AuthProvider><Routes>
  <Route path="/login" element={<AuthPage mode="login"/>}/>
  <Route path="/register" element={<AuthPage mode="register"/>}/>
  <Route element={<ProtectedRoute/>}><Route element={<TasksProvider><MainLayout/></TasksProvider>}>
   <Route index element={<Navigate to="/dashboard" replace/>}/><Route path="dashboard" element={<Dashboard/>}/><Route path="tasks" element={<Tasks/>}/><Route path="calendar" element={<Calendar/>}/><Route path="settings" element={<Settings/>}/><Route path="security" element={<Security/>}/>
  </Route></Route><Route path="*" element={<Navigate to="/dashboard" replace/>}/>
 </Routes></AuthProvider>
}
export default App
