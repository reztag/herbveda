import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Home,
  Leaf,
  LogOut,
  MapPin,
  ScanSearch,
  Search,
  Sparkles,
  Settings,
} from 'lucide-react';
import SettingsModal from './SettingsModal';
import { useAuthState } from '../context/AuthContext';
import { CATEGORY_META } from '../lib/ui-content';

const routeClass = ({ isActive }) =>
  `group flex items-center rounded-[1.5rem] px-3 py-3 transition ${
    isActive
      ? 'bg-white text-[var(--leaf-deep)] shadow-md ring-1 ring-[rgba(47,122,69,0.1)]'
      : 'text-[var(--muted)] hover:bg-white/70 hover:text-[var(--leaf-deep)]'
  }`;

const iconSize = 22;

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const navigate = useNavigate();
  const { isGuest, logout, user } = useAuthState();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <aside className={`relative z-10 flex h-screen flex-col border-r border-[var(--line)] bg-[linear-gradient(180deg,rgba(221,240,208,0.78),rgba(248,243,230,0.94))] px-3 py-4 transition-all duration-300 ${isOpen ? 'w-72' : 'w-24'}`}>
      <div className="botanical-noise absolute inset-0 opacity-35" />
      <div className="relative flex items-center justify-between px-2 pb-4">
        {isOpen ? (
          <div>
            <p className="text-lg font-extrabold uppercase tracking-[0.15em] text-[var(--leaf-deep)]">Garden Menu</p>
            <p className="mt-2 max-w-[13rem] text-sm font-semibold leading-6 text-[var(--leaf-deep)]/78">
              Cheerful routes for herbs, maps, and scans.
            </p>
          </div>
        ) : null}
        <button onClick={() => setIsOpen((value) => !value)} className="rounded-2xl bg-white/70 p-3 text-[var(--leaf-deep)] shadow-sm transition hover:bg-white">
          <ChevronRight size={18} className={`transition ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <div className="relative flex flex-1 flex-col overflow-hidden px-2">
        <div className="overflow-y-auto flex-1 min-h-0">
          <NavLink to="/" end className={routeClass}>
            <Home size={iconSize} className="shrink-0 transition group-hover:scale-110" />
            {isOpen ? <span className="ml-3 text-xs font-black uppercase tracking-[0.2em]">Garden Home</span> : null}
          </NavLink>

          <NavLink to="/search" className={routeClass}>
            <Search size={iconSize} className="shrink-0 transition group-hover:scale-110" />
            {isOpen ? <span className="ml-3 text-xs font-black uppercase tracking-[0.2em]">Find a Plant</span> : null}
          </NavLink>

          <NavLink to="/identify" className={routeClass}>
            <ScanSearch size={iconSize} className="shrink-0 transition group-hover:scale-110" />
            {isOpen ? (
              <div className="ml-3 flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-[0.2em]">AI Identifier</span>
                <span className="rounded-full bg-[rgba(231,186,87,0.24)] px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em] text-[var(--leaf-deep)]">live</span>
              </div>
            ) : null}
          </NavLink>

          <NavLink to="/nearby-nurseries" className={routeClass}>
            <MapPin size={iconSize} className="shrink-0 transition group-hover:scale-110" />
            {isOpen ? <span className="ml-3 text-xs font-black uppercase tracking-[0.2em]">Nearby Nursery</span> : null}
          </NavLink>

          <div>
            <button
              type="button"
              onClick={() => {
                if (!isOpen) setIsOpen(true);
                setIsCategoriesOpen((value) => !value);
              }}
              className="group flex w-full items-center rounded-[1.5rem] px-3 py-3 text-left text-[var(--muted)] transition hover:bg-white/70 hover:text-[var(--leaf-deep)]"
            >
              <Leaf size={iconSize} className="shrink-0 transition group-hover:scale-110" />
              {isOpen ? (
                <>
                  <span className="ml-3 flex-grow text-xs font-black uppercase tracking-[0.2em]">Categories</span>
                  {isCategoriesOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </>
              ) : null}
            </button>

            {isOpen && isCategoriesOpen ? (
              <div className="ml-7 mt-2 flex flex-col gap-2 border-l border-[rgba(47,122,69,0.12)] pl-4">
                {Object.values(CATEGORY_META).map((category) => (
                  <NavLink key={category.title} to={`/category/${category.title}`} className="rounded-2xl px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--muted)] transition hover:bg-white/70 hover:text-[var(--leaf-deep)]">
                    {category.title}
                  </NavLink>
                ))}
              </div>
            ) : null}
          </div>

          {isOpen ? (
            <div className="botanical-shell mt-4 rounded-[1.8rem] border-[rgba(47,122,69,0.12)] bg-[linear-gradient(135deg,rgba(255,249,239,0.96),rgba(232,243,221,0.94))] p-4">
              <div className="flex items-center gap-2 text-[var(--leaf-deep)]">
                <Compass size={iconSize} />
                <p className="text-[11px] font-black uppercase tracking-[0.2em]">Today's trail</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                Start with a plant search, compare categories, then hop into the nursery map if you want to bring one home.
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="relative border-t border-[var(--line)] px-2 pt-4">
        {isOpen ? (
          <div className="mb-3 flex items-center gap-2 px-3 text-[11px] font-black uppercase tracking-[0.18em] text-[var(--muted)]">
            <Sparkles size={13} className="text-[var(--gold)]" />
            {isGuest ? 'Guest session' : user?.displayName ? `${user.displayName.split(' ')[0]}'s session` : 'Garden session'}
          </div>
        ) : null}
        <button onClick={() => setShowSettings(true)} className="group flex w-full items-center rounded-[1.5rem] px-3 py-3 text-[var(--muted)] transition hover:bg-white/70 hover:text-[var(--leaf-deep)]">
          <Settings size={iconSize} className="shrink-0 transition group-hover:rotate-45" />
          {isOpen ? <span className="ml-3 text-xs font-black uppercase tracking-[0.2em]">Settings</span> : null}
        </button>
        <button onClick={handleLogout} className="group flex w-full items-center rounded-[1.5rem] px-3 py-3 text-[#aa4538] transition hover:bg-[#fff0ec]">
          <LogOut size={iconSize} className="shrink-0 transition group-hover:translate-x-1" />
          {isOpen ? <span className="ml-3 text-xs font-black uppercase tracking-[0.2em]">{isGuest ? 'Exit guest mode' : 'Logout'}</span> : null}
        </button>
      </div>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </aside>
  );
};

export default Sidebar;
