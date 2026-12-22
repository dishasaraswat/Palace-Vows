import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Spinner from './components/Spinner';

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Home = lazy(() => import('./pages/Home'));
const Venues = lazy(() => import('./pages/Venues'));
const VenueDetail = lazy(() => import('./pages/VenueDetail'));
const FindMyPalace = lazy(() => import('./pages/FindMyPalace'));
const Compare = lazy(() => import('./pages/Compare'));
const Vendors = lazy(() => import('./pages/Vendors'));
const VendorDetail = lazy(() => import('./pages/VendorDetail'));
const JoinNetwork = lazy(() => import('./pages/JoinNetwork'));
const Contact = lazy(() => import('./pages/Contact'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const GetQuote = lazy(() => import('./pages/GetQuote'));
const BudgetCalculator = lazy(() => import('./pages/BudgetCalculator'));
const AdminApp = lazy(() => import('./admin/AdminApp'));
const { About, Privacy, Terms, NotFound } = {
  About: lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.About }))),
  Privacy: lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.Privacy }))),
  Terms: lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.Terms }))),
  NotFound: lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.NotFound }))),
};

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/signup" element={<Navigate to="/" replace />} />
        <Route path="/account" element={<Navigate to="/" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute admin>
              <AdminApp />
            </ProtectedRoute>
          }
        />

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/venues" element={<Venues />} />
          <Route path="/venues/hotel" element={<Venues presetType="hotel" />} />
          <Route path="/venues/royal-heritage" element={<Venues presetType="fort-heritage-resort" />} />
          <Route path="/venues/fort-heritage-resort" element={<Navigate to="/venues/royal-heritage" replace />} />
          <Route path="/venues/:slug" element={<VenueDetail />} />
          <Route path="/find-my-palace" element={<FindMyPalace />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/vendors" element={<Vendors category="photographer" />} />
          <Route path="/vendors/photographer" element={<Vendors category="photographer" />} />
          <Route path="/vendors/wedding-favor" element={<Vendors category="wedding-favor" />} />
          <Route path="/vendors/:slug" element={<VendorDetail />} />
          <Route path="/join-network" element={<JoinNetwork />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/about" element={<About />} />
          <Route path="/get-quote" element={<GetQuote />} />
          <Route path="/plan/budget-calculator" element={<BudgetCalculator />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
