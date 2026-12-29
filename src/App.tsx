import { Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RequireAuth } from './components/RequireAuth';
import { RequireAdmin } from './components/RequireAdmin';
import { RequireNonAdmin } from './components/RequireNonAdmin';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { CartFlyProvider } from './contexts/CartFlyContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ColorModeProvider } from './contexts/ColorModeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Home from './pages/Home';
import Category from './pages/Category';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Account from './pages/Account';
import OrderDetail from './pages/OrderDetail';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminCategories from './pages/admin/Categories';
import AdminOrders from './pages/admin/Orders';
import AdminSettings from './pages/admin/Settings';

export default function App() {
    return (
        <ColorModeProvider>
            <ThemeProvider>
                <AuthProvider>
                    <NotificationProvider>
                        <CartProvider>
                            <CartFlyProvider>
                                <div className="flex min-h-screen flex-col">
                                    <Header />
                                    <main className="flex-1">
                                        <Routes>
                                            {/* Área da loja: o administrador é redirecionado para /admin. */}
                                            <Route element={<RequireNonAdmin />}>
                                                <Route path="/" element={<Home />} />
                                                <Route path="/categoria/:slug" element={<Category />} />
                                                <Route path="/produto/:slug" element={<Product />} />
                                                <Route path="/carrinho" element={<Cart />} />
                                                <Route path="/login" element={<Login />} />
                                                <Route element={<RequireAuth />}>
                                                    <Route path="/checkout" element={<Checkout />} />
                                                    <Route path="/conta" element={<Account />} />
                                                    <Route path="/conta/pedido/:id" element={<OrderDetail />} />
                                                    <Route path="/notificacoes" element={<Notifications />} />
                                                </Route>
                                            </Route>
                                            <Route element={<RequireAdmin />}>
                                                <Route path="/admin" element={<AdminDashboard />} />
                                                <Route path="/admin/produtos" element={<AdminProducts />} />
                                                <Route path="/admin/categorias" element={<AdminCategories />} />
                                                <Route path="/admin/pedidos" element={<AdminOrders />} />
                                                <Route path="/admin/configuracoes" element={<AdminSettings />} />
                                            </Route>
                                        </Routes>
                                    </main>
                                    <Footer />
                                </div>
                            </CartFlyProvider>
                        </CartProvider>
                    </NotificationProvider>
                </AuthProvider>
            </ThemeProvider>
        </ColorModeProvider>
    );
}