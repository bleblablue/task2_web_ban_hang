import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useStore } from './context/StoreContext'
import { HomePage, ProductsPage, ProductDetailPage, CartPage, CheckoutPage } from './pages/PublicPages'
import { LoginPage, RegisterPage, ProfilePage, OrdersPage } from './pages/AccountPages'
import { SellerDashboardPage, SellerProductsPage, SellerOrdersPage, AdminDashboardPage, ForbiddenPage } from './pages/ManagementPages'

function RequireAuth({ children }) {
  const { currentUser } = useStore()
  return currentUser ? children : <Navigate to="/login" replace />
}

function RequireSeller({ children }) {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.role !== 'user' || !currentUser.isSeller) return <ForbiddenPage />
  return children
}

function RequireAdmin({ children }) {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.role !== 'admin') return <ForbiddenPage />
  return children
}

export default function App() {
  return <Layout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/products" element={<ProductsPage />} />
    <Route path="/products/:id" element={<ProductDetailPage />} />
    <Route path="/cart" element={<CartPage />} />
    <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
    <Route path="/orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />
    <Route path="/seller" element={<RequireSeller><SellerDashboardPage /></RequireSeller>} />
    <Route path="/seller/products" element={<RequireSeller><SellerProductsPage /></RequireSeller>} />
    <Route path="/seller/orders" element={<RequireSeller><SellerOrdersPage /></RequireSeller>} />
    <Route path="/admin" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
    <Route path="*" element={<div className="container page-container"><h1>404 · Không tìm thấy trang</h1></div>} />
  </Routes></Layout>
}
