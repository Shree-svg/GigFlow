import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui';

// Quick demo autofill and the localStorage API override exist only in
// explicit public-demo builds (VITE_PUBLIC_DEMO=true). In default builds
// this folds to false and the demo credentials are dead-code-eliminated.
const PUBLIC_DEMO = import.meta.env.VITE_PUBLIC_DEMO === 'true';

const particleSeeds = Array.from({ length: 20 }, () => ({
  left: Math.random() * 100,
  top: Math.random() * 100,
  xOffset: Math.random() * 20 - 10,
  duration: 4 + Math.random() * 4,
  delay: Math.random() * 4,
}));

// Floating particle background
const Particles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {particleSeeds.map((particle, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 rounded-full bg-primary-container/40"
        style={{ left: `${particle.left}%`, top: `${particle.top}%` }}
        animate={{
          y: [0, -30, 0], x: [0, particle.xOffset, 0], opacity: [0.2, 0.6, 0.2],
        }}
        transition={{ duration: particle.duration, repeat: Infinity, delay: particle.delay }}
      />
    ))}
  </div>
);

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Sales User' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState(
    (PUBLIC_DEMO ? localStorage.getItem('VITE_API_URL') : null) || import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://smart-leads-api-50yq.onrender.com/api' : 'http://localhost:5001/api')
  );

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password, form.role);
      navigate('/dashboard');
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Authentication failed';
      setError(errMsg);
      
      const isNetErr = errMsg.toLowerCase().includes('network') || 
                       errMsg.toLowerCase().includes('cors') || 
                       errMsg.toLowerCase().includes('failed to fetch');
      if (isNetErr && PUBLIC_DEMO) {
        setShowApiConfig(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full bg-transparent border-none text-on-surface font-hanken text-sm focus:ring-0 pl-10 pr-10 py-2.5';
  const wrapCls = 'relative flex items-center border border-outline-variant/50 rounded-lg bg-surface-container-low group-focus-within:border-primary-container group-focus-within:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden bg-grid-pattern">
      <Particles />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Glass card */}
        <div className="glass-panel rounded-xl overflow-hidden shadow-[0_0_60px_rgba(0,245,255,0.06)]">

          {/* Header */}
          <div className="p-6 border-b border-primary-container/10 text-center relative">
            {PUBLIC_DEMO && (
            <button
              type="button"
              onClick={() => setShowApiConfig((p) => !p)}
              className="absolute right-4 top-4 text-on-surface-variant hover:text-primary-container transition-colors"
              title="Configure API Connection"
            >
              <span className="material-symbols-outlined text-sm">settings</span>
            </button>
            )}
            <motion.div
              className="flex items-center justify-center gap-3 mb-3"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="w-10 h-10 rounded-xl bg-primary-container/10 border border-primary-container/30 flex items-center justify-center animate-glow">
                <span className="material-symbols-outlined text-primary-fixed">hub</span>
              </div>
              <h1 className="font-sora font-bold text-2xl text-primary-container tracking-tight">LeadStream</h1>
            </motion.div>
            <p className="font-mono text-[10px] tracking-widest text-on-surface-variant">INTELLIGENCE HUB ACCESS</p>
          </div>

          {/* Form area */}
          <form onSubmit={handleSubmit} className="p-6 pb-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login' : 'register'}
                initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                {/* Name (register only) */}
                {!isLogin && (
                  <div className="relative group">
                    <label className="font-mono text-[10px] tracking-widest text-on-surface-variant block mb-2 uppercase">Full Name</label>
                    <div className={wrapCls}>
                      <span className="material-symbols-outlined text-on-surface-variant ml-3 text-sm absolute left-0">person</span>
                      <input type="text" value={form.name} onChange={set('name')} placeholder="Agent Name" className={inputCls} required />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div className="relative group">
                  <label className="font-mono text-[10px] tracking-widest text-on-surface-variant block mb-2 uppercase">Email Address</label>
                  <div className={wrapCls}>
                    <span className="material-symbols-outlined text-on-surface-variant absolute left-3 text-sm">mail</span>
                    <input type="email" value={form.email} onChange={set('email')} placeholder="agent@leadstream.ai" className={inputCls} required />
                  </div>
                </div>

                {/* Password */}
                <div className="relative group">
                  <label className="font-mono text-[10px] tracking-widest text-on-surface-variant block mb-2 uppercase">Security Key</label>
                  <div className={wrapCls}>
                    <span className="material-symbols-outlined text-on-surface-variant absolute left-3 text-sm">lock</span>
                    <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="••••••••" className={inputCls} required minLength={6} />
                    <button type="button" onClick={() => setShowPass((p) => !p)} className="absolute right-3 text-on-surface-variant hover:text-primary-container transition-colors">
                      <span className="material-symbols-outlined text-sm">{showPass ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                {/* Role (register) */}
                {!isLogin && (
                  <div>
                    <label className="font-mono text-[10px] tracking-widest text-on-surface-variant block mb-2 uppercase">Role</label>
                    <div className={`${wrapCls} relative`}>
                      <span className="material-symbols-outlined text-on-surface-variant absolute left-3 text-sm">badge</span>
                      <select value={form.role} onChange={set('role')} className="w-full bg-transparent border-none text-on-surface font-hanken text-sm focus:ring-0 pl-10 py-2.5 appearance-none">
                        <option value="Sales User" className="bg-surface-container">Sales User</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex flex-col gap-2 p-3 rounded-lg bg-error-container/20 border border-error/30 text-error font-hanken text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">error</span>
                      <span className="flex-1">{error}</span>
                      {PUBLIC_DEMO && !showApiConfig && (
                        <button
                          type="button"
                          onClick={() => setShowApiConfig(true)}
                          className="px-2 py-0.5 text-[10px] uppercase font-mono bg-error/10 hover:bg-error/20 border border-error/30 rounded text-error transition-colors"
                        >
                          Configure API
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* API Config Panel */}
                {PUBLIC_DEMO && showApiConfig && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg bg-surface-container border border-primary-container/20 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-primary-fixed">API Connection Settings</span>
                      <button
                        type="button"
                        onClick={() => setShowApiConfig(false)}
                        className="text-on-surface-variant hover:text-primary-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-on-surface-variant font-hanken">
                      Unable to reach API server. Paste your Render backend URL below (must end with <code className="bg-surface-container-low px-1 py-0.5 rounded text-primary-fixed">/api</code>):
                    </p>
                    <div className="relative flex items-center border border-outline-variant/50 rounded-lg bg-surface-container-low">
                      <span className="material-symbols-outlined text-on-surface-variant absolute left-3 text-sm">link</span>
                      <input
                        type="url"
                        value={apiUrl}
                        onChange={(e) => setApiUrl(e.target.value)}
                        placeholder="https://your-api.onrender.com/api"
                        className="w-full bg-transparent border-none text-on-surface font-hanken text-xs focus:ring-0 pl-10 pr-3 py-2"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          localStorage.setItem('VITE_API_URL', apiUrl.trim());
                          window.location.reload();
                        }}
                        className="px-3 py-1 text-[10px] uppercase tracking-wider font-mono bg-primary-container text-on-primary-container rounded-md hover:bg-primary-container/80 transition-colors"
                      >
                        Save & Retry
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Submit */}
                <Button variant="primary" loading={loading} className="w-full justify-center mt-2">
                  <span>{isLogin ? 'Initialize Session' : 'Create Account'}</span>
                  <span className="material-symbols-outlined text-sm">{isLogin ? 'arrow_forward' : 'how_to_reg'}</span>
                </Button>
              </motion.div>
            </AnimatePresence>
          </form>

          {/* Demo Credentials Auto-Fill */}
          {isLogin && PUBLIC_DEMO && (
            <div className="px-6 pb-4">
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, email: 'admin@smartleads.com', password: 'Password123' })}
                  className="px-3 py-1 text-[10px] uppercase tracking-wider font-mono bg-primary-container/10 border border-primary-container/20 rounded-md text-primary-fixed hover:bg-primary-container/20 transition-colors"
                >
                  Admin Login
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, email: 'sales@smartleads.com', password: 'Password123' })}
                  className="px-3 py-1 text-[10px] uppercase tracking-wider font-mono bg-secondary-container/10 border border-secondary-container/20 rounded-md text-secondary-fixed hover:bg-secondary-container/20 transition-colors"
                >
                  Sales Login
                </button>
              </div>
            </div>
          )}

          {/* Footer toggle */}
          <div className="px-6 py-4 bg-surface-container-low border-t border-primary-container/10 text-center">
            <p className="font-hanken text-sm text-on-surface-variant">
              {isLogin ? 'New operative?' : 'Already an operative?'}{' '}
              <button
                type="button"
                onClick={() => { setIsLogin((p) => !p); setError(''); }}
                className="font-mono text-xs text-primary-fixed hover:text-primary-container transition-colors hover:underline ml-1"
              >
                {isLogin ? 'REQUEST ACCESS' : 'SIGN IN'}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
