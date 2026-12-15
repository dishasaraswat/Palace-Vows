import { NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import {
  Building2,
  Camera,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Settings,
  Users,
  ClipboardList,
  BookOpen,
  Newspaper,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Dashboard from './pages/Dashboard';
import VenuesAdmin from './pages/VenuesAdmin';
import VendorsAdmin from './pages/VendorsAdmin';
import ApplicationsAdmin from './pages/ApplicationsAdmin';
import EnquiriesAdmin from './pages/EnquiriesAdmin';
import MessagesAdmin from './pages/MessagesAdmin';
import UsersAdmin from './pages/UsersAdmin';
import CitiesAdmin from './pages/CitiesAdmin';
import SettingsAdmin from './pages/SettingsAdmin';
import StaticPagesAdmin from './pages/StaticPagesAdmin';
import BlogAdmin from './pages/BlogAdmin';

const links = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/venues', icon: Building2, label: 'Venues' },
  { to: '/admin/vendors', icon: Camera, label: 'Vendors' },
  { to: '/admin/applications', icon: ClipboardList, label: 'Applications' },
  { to: '/admin/enquiries', icon: FileText, label: 'Enquiries' },
  { to: '/admin/messages', icon: Mail, label: 'Messages' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/cities', icon: MapPin, label: 'Cities' },
  { to: '/admin/pages', icon: BookOpen, label: 'Static Pages' },
  { to: '/admin/blog', icon: Newspaper, label: 'Blog' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminApp() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen bg-blush font-poppins">
      <aside className="hidden w-64 shrink-0 bg-wine p-6 text-cream md:block">
        <p className="font-playfair text-2xl text-gold">Palace Vows Admin</p>
        <nav className="mt-8 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-maroon text-gold' : 'hover:bg-maroon/60'}`
              }
            >
              <l.icon size={16} /> {l.label}
            </NavLink>
          ))}
        </nav>
        <button
          className="mt-10 flex items-center gap-2 text-sm text-gold"
          onClick={() => {
            logout();
            navigate('/admin/login');
          }}
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>
      <div className="flex-1 overflow-auto">
        <div className="flex gap-2 overflow-x-auto bg-wine p-3 text-cream md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="whitespace-nowrap rounded-full bg-maroon px-3 py-1 text-xs">
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="p-4 md:p-8">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="venues" element={<VenuesAdmin />} />
            <Route path="vendors" element={<VendorsAdmin />} />
            <Route path="applications" element={<ApplicationsAdmin />} />
            <Route path="enquiries" element={<EnquiriesAdmin />} />
            <Route path="messages" element={<MessagesAdmin />} />
            <Route path="users" element={<UsersAdmin />} />
            <Route path="cities" element={<CitiesAdmin />} />
            <Route path="pages" element={<StaticPagesAdmin />} />
            <Route path="blog" element={<BlogAdmin />} />
            <Route path="settings" element={<SettingsAdmin />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
