import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { AppShell } from "@/layouts/AppShell";

// Public pages
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import NotFound from "@/pages/NotFound";

// Customer pages
import CustomerDashboard from "@/pages/customer/CustomerDashboard";
import CatalogPage from "@/pages/customer/CatalogPage";
import ProductDetailsPage from "@/pages/customer/ProductDetailsPage";
import CartPage from "@/pages/customer/CartPage";
import CheckoutPage from "@/pages/customer/CheckoutPage";
import OrderHistoryPage from "@/pages/customer/OrderHistoryPage";
import OrderDetailsPage from "@/pages/customer/OrderDetailsPage";
import DeliveryTrackingPage from "@/pages/customer/DeliveryTrackingPage";
import NotificationsPage from "@/pages/customer/NotificationsPage";
import ProfilePage from "@/pages/customer/ProfilePage";

// RDC pages
import RdcDashboard from "@/pages/rdc/RdcDashboard";
import RdcInventoryPage from "@/pages/rdc/RdcInventoryPage";
import RdcOrdersPage from "@/pages/rdc/RdcOrdersPage";
import StockAdjustmentPage from "@/pages/rdc/StockAdjustmentPage";
import StockTransferPage from "@/pages/rdc/StockTransferPage";

// Logistics pages
import LogisticsDashboard from "@/pages/logistics/LogisticsDashboard";
import DeliveriesListPage from "@/pages/logistics/DeliveriesListPage";
import RouteMapPage from "@/pages/logistics/RouteMapPage";

// Driver pages
import DriverDashboard from "@/pages/driver/DriverDashboard";
import AssignedDeliveriesPage from "@/pages/driver/AssignedDeliveriesPage";
import DeliveryDetailsPage from "@/pages/driver/DeliveryDetailsPage";
import UpdateStatusPage from "@/pages/driver/UpdateStatusPage";
import ProofUploadPage from "@/pages/driver/ProofUploadPage";
import DriverMapPage from "@/pages/driver/DriverMapPage";

// Admin pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProductsPage from "@/pages/admin/AdminProductsPage";
import AdminPromotionsPage from "@/pages/admin/AdminPromotionsPage";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";
import AdminInventoryPage from "@/pages/admin/AdminInventoryPage";
import AdminOrdersPage from "@/pages/admin/AdminOrdersPage";
import AdminPaymentsPage from "@/pages/admin/AdminPaymentsPage";
import AdminDeliveriesPage from "@/pages/admin/AdminDeliveriesPage";
import AdminReportsPage from "@/pages/admin/AdminReportsPage";
import AdminCategoriesPage from "@/pages/admin/AdminCategoriesPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Customer */}
            <Route path="/customer" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><CustomerDashboard /></AppShell></ProtectedRoute>} />
            <Route path="/customer/catalog" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><CatalogPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/catalog/:id" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><ProductDetailsPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/cart" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><CartPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/checkout" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><CheckoutPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/orders" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><OrderHistoryPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/orders/:id" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><OrderDetailsPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/tracking" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><DeliveryTrackingPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/notifications" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><NotificationsPage /></AppShell></ProtectedRoute>} />
            <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={["customer"]}><AppShell><ProfilePage /></AppShell></ProtectedRoute>} />

            {/* RDC Staff */}
            <Route path="/rdc" element={<ProtectedRoute allowedRoles={["rdc_staff"]}><AppShell><RdcDashboard /></AppShell></ProtectedRoute>} />
            <Route path="/rdc/inventory" element={<ProtectedRoute allowedRoles={["rdc_staff"]}><AppShell><RdcInventoryPage /></AppShell></ProtectedRoute>} />
            <Route path="/rdc/orders" element={<ProtectedRoute allowedRoles={["rdc_staff"]}><AppShell><RdcOrdersPage /></AppShell></ProtectedRoute>} />
            <Route path="/rdc/stock-adjustment" element={<ProtectedRoute allowedRoles={["rdc_staff"]}><AppShell><StockAdjustmentPage /></AppShell></ProtectedRoute>} />
            <Route path="/rdc/transfers" element={<ProtectedRoute allowedRoles={["rdc_staff"]}><AppShell><StockTransferPage /></AppShell></ProtectedRoute>} />

            {/* Logistics */}
            <Route path="/logistics" element={<ProtectedRoute allowedRoles={["logistics"]}><AppShell><LogisticsDashboard /></AppShell></ProtectedRoute>} />
            <Route path="/logistics/deliveries" element={<ProtectedRoute allowedRoles={["logistics"]}><AppShell><DeliveriesListPage /></AppShell></ProtectedRoute>} />
            <Route path="/logistics/map" element={<ProtectedRoute allowedRoles={["logistics"]}><AppShell><RouteMapPage /></AppShell></ProtectedRoute>} />

            {/* Driver */}
            <Route path="/driver" element={<ProtectedRoute allowedRoles={["driver"]}><AppShell><DriverDashboard /></AppShell></ProtectedRoute>} />
            <Route path="/driver/deliveries" element={<ProtectedRoute allowedRoles={["driver"]}><AppShell><AssignedDeliveriesPage /></AppShell></ProtectedRoute>} />
            <Route path="/driver/deliveries/:id" element={<ProtectedRoute allowedRoles={["driver"]}><AppShell><DeliveryDetailsPage /></AppShell></ProtectedRoute>} />
            <Route path="/driver/deliveries/:id/update" element={<ProtectedRoute allowedRoles={["driver"]}><AppShell><UpdateStatusPage /></AppShell></ProtectedRoute>} />
            <Route path="/driver/deliveries/:id/proof" element={<ProtectedRoute allowedRoles={["driver"]}><AppShell><ProofUploadPage /></AppShell></ProtectedRoute>} />
            <Route path="/driver/map" element={<ProtectedRoute allowedRoles={["driver"]}><AppShell><DriverMapPage /></AppShell></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminDashboard /></AppShell></ProtectedRoute>} />
            <Route path="/admin/products" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminProductsPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/promotions" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminPromotionsPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminUsersPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/inventory" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminInventoryPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminOrdersPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/payments" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminPaymentsPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/deliveries" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminDeliveriesPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminReportsPage /></AppShell></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={["admin"]}><AppShell><AdminCategoriesPage /></AppShell></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
