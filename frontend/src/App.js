import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./components/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Assets from "./pages/Assets";
import AssetForm from "./pages/AssetForm";
import AssetDetail from "./pages/AssetDetail";
import Employees from "./pages/Employees";
import Categories from "./pages/Categories";
import Reports from "./pages/Reports";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: "#141414",
              border: "1px solid #27272A",
              color: "#fff",
              borderRadius: 2,
              fontFamily: "IBM Plex Sans, sans-serif",
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path="/register" element={<Register/>}/>
          <Route element={<ProtectedRoute><AppLayout/></ProtectedRoute>}>
            <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
            <Route path="/dashboard" element={<Dashboard/>}/>
            <Route path="/assets" element={<Assets/>}/>
            <Route path="/assets/new" element={<AssetForm/>}/>
            <Route path="/assets/:id" element={<AssetDetail/>}/>
            <Route path="/assets/:id/edit" element={<AssetForm/>}/>
            <Route path="/employees" element={<Employees/>}/>
            <Route path="/categories" element={<Categories/>}/>
            <Route path="/reports" element={<Reports/>}/>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
