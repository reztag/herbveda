import React from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Leaf, Sparkles } from 'lucide-react';
import { auth, provider } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { FEATURED_GARDEN_IMAGES } from '../lib/ui-content';
import { useAuthState } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { enterGuestMode } = useAuthState();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (error) {
      console.error('Login Failed:', error);
    }
  };

  const handleGuestBrowse = () => {
    enterGuestMode();
    navigate('/');
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center px-6"
      style={{ backgroundImage: `url(${FEATURED_GARDEN_IMAGES.hero})` }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(28,70,41,0.72),rgba(27,44,31,0.56))]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,224,166,0.26),_transparent_25%),radial-gradient(circle_at_bottom_left,_rgba(190,234,190,0.18),_transparent_22%)]" />

      <div className="botanical-shell relative z-10 w-full max-w-xl border-white/40 bg-white/88 p-10 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[2rem] bg-[rgba(221,240,208,0.84)] text-[var(--leaf)] shadow-md">
          <Leaf size={36} />
        </div>
        <p className="mt-6 text-[11px] font-black uppercase tracking-[0.2em] text-[var(--leaf-deep)]/72">
          <span className="inline-flex items-center gap-2">
            <Sparkles size={13} />
            Welcome to the garden
          </span>
        </p>
        <h1 className="botanical-title mt-4 text-5xl text-[var(--leaf-deep)]">HerbVeda</h1>
        <p className="mt-4 text-base leading-8 text-[var(--muted)]">
          Sign in to browse herbs, save your trail through the library, and keep the nursery map close by.
        </p>

        <button
          onClick={handleLogin}
          className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-[1.6rem] border border-[var(--line)] bg-white px-5 py-4 font-bold text-[var(--ink)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="h-6 w-6"
          />
          Sign in with Google
        </button>

        <button
          onClick={handleGuestBrowse}
          className="mt-4 inline-flex w-full items-center justify-center gap-3 rounded-[1.6rem] border border-[rgba(47,122,69,0.15)] bg-[rgba(235,245,226,0.78)] px-5 py-4 font-bold text-[var(--leaf-deep)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[rgba(235,245,226,0.95)] hover:shadow-md"
        >
          <Leaf size={18} />
          Browse as guest
        </button>

        <p className="mt-6 text-xs text-[var(--muted)]">
          Guest browsing keeps the chat temporary. Signed-in sessions can keep chat history.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
