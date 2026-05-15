import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Circle, Loader2, LockKeyhole, Mail, Shield, Sparkles, UserRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = {
  email: '',
  password: '',
  confirmPassword: '',
  role: 'agent',
};

const passwordRules = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'Contains a number', test: (value) => /\d/.test(value) },
  { label: 'Contains a special character', test: (value) => /[^A-Za-z0-9]/.test(value) },
  { label: 'Contains uppercase and lowercase', test: (value) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
];

function getPasswordStrength(password) {
  return passwordRules.reduce((score, rule) => score + (rule.test(password) ? 1 : 0), 0);
}

function strengthMeta(score) {
  if (score <= 1) {
    return { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-500' };
  }

  if (score === 2 || score === 3) {
    return { label: 'Moderate', color: 'bg-amber-500', text: 'text-amber-500' };
  }

  return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-500' };
}

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const passwordStrength = useMemo(() => getPasswordStrength(form.password), [form.password]);
  const strength = strengthMeta(passwordStrength);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const switchMode = (nextMode) => {
    setErrors({});
    setForm(initialForm);
    setMode(nextMode);
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (mode === 'register') {
      if (form.password !== form.confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match';
      }

      if (!form.role) {
        nextErrors.role = 'Role is required';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    try {
      setIsSubmitting(true);
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = {
        email: form.email,
        password: form.password,
        role: form.role,
      };

      const response = await api.post(endpoint, payload);

      const nextAuth = {
        token: response.data.token,
        user: response.data.user,
      };

      login(nextAuth);
      toast.success(mode === 'login' ? 'Login successful. Welcome back.' : 'Account created successfully.');

      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || 'Something went wrong. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.25),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.96),rgba(15,23,42,1))] px-4 py-8 text-slate-100 sm:px-6 lg:px-10">
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 p-4 shadow-[0_30px_120px_rgba(15,23,42,0.35)] backdrop-blur-2xl"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.28),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.2),transparent_35%),linear-gradient(135deg,rgba(255,255,255,0.14),rgba(255,255,255,0.04))]" />
          <div className="relative grid min-h-[760px] overflow-hidden rounded-[1.75rem] border border-white/20 bg-slate-950/70 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative hidden overflow-hidden border-r border-white/10 p-10 text-white lg:flex lg:flex-col lg:justify-between">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:72px_72px] opacity-25" />
              <div className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
              <div className="absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

              <div className="relative z-10 flex items-center gap-3 text-sm font-medium text-slate-200">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
                  <Shield className="h-5 w-5 text-indigo-200" />
                </div>
                TicketFlow Pro
              </div>

              <div className="relative z-10 max-w-xl space-y-6">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-indigo-200/90">Glassmorphism Auth</p>
                <h1 className="text-5xl font-semibold leading-tight text-white">
                  A polished login and onboarding experience for modern support teams.
                </h1>
                <p className="max-w-lg text-base leading-7 text-slate-300">
                  Register team members, assign roles, and return to the dashboard with an authentication flow that feels premium and focused.
                </p>
              </div>

              <div className="relative z-10 grid gap-3 sm:grid-cols-3">
                {['Slide + fade transitions', 'Password strength feedback', 'Secure token sessions'].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/8 px-4 py-4 text-sm text-slate-200 shadow-lg shadow-black/10">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative flex items-center justify-center p-4 sm:p-6 lg:p-10">
              <div className="w-full max-w-xl">
                <div className="mb-6 flex items-center justify-between rounded-full border border-white/10 bg-white/5 p-1 text-sm text-slate-200 backdrop-blur">
                  {['login', 'register'].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => switchMode(item)}
                      className={`flex-1 rounded-full px-4 py-3 font-medium transition ${mode === item ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-300 hover:text-white'}`}
                    >
                      {item === 'login' ? 'Sign in' : 'Create account'}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0, x: mode === 'login' ? -24 : 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: mode === 'login' ? 24 : -24 }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="rounded-[1.75rem] border border-white/15 bg-white/92 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.22)] backdrop-blur-xl"
                  >
                    <div className="mb-8 flex items-start justify-between gap-4">
                      <div>
                        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-950/20">
                          {mode === 'login' ? <LockKeyhole className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
                        </div>
                        <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
                          {mode === 'login' ? 'Welcome back' : 'Create your account'}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          {mode === 'login'
                            ? 'Sign in to continue managing tickets and assignments.'
                            : 'Create a new team member and assign the right role.'}
                        </p>
                      </div>

                      <div className="hidden rounded-2xl bg-slate-100 p-3 text-slate-500 sm:block">
                        <Sparkles className="h-5 w-5" />
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div>
                        <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            className={`w-full rounded-2xl border bg-white px-10 py-3.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${errors.email ? 'border-rose-300' : 'border-slate-200'}`}
                            placeholder="you@company.com"
                          />
                        </div>
                        {errors.email && <p className="mt-2 text-sm text-rose-500">{errors.email}</p>}
                      </div>

                      {mode === 'register' && (
                        <div>
                          <label htmlFor="role" className="mb-2 block text-sm font-medium text-slate-700">Role</label>
                          <select
                            id="role"
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            className={`w-full rounded-2xl border bg-white px-4 py-3.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${errors.role ? 'border-rose-300' : 'border-slate-200'}`}
                          >
                            <option value="admin">Admin</option>
                            <option value="agent">Agent</option>
                          </select>
                          {errors.role && <p className="mt-2 text-sm text-rose-500">{errors.role}</p>}
                        </div>
                      )}

                      <div>
                        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                        <div className="relative">
                          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            className={`w-full rounded-2xl border bg-white px-10 py-3.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${errors.password ? 'border-rose-300' : 'border-slate-200'}`}
                            placeholder="••••••••"
                          />
                        </div>
                        {errors.password && <p className="mt-2 text-sm text-rose-500">{errors.password}</p>}
                      </div>

                      <AnimatePresence>
                        {mode === 'register' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, y: -8 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -8 }}
                            transition={{ duration: 0.24 }}
                            className="space-y-5 overflow-hidden"
                          >
                            <div>
                              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-slate-700">Confirm password</label>
                              <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                className={`w-full rounded-2xl border bg-white px-4 py-3.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${errors.confirmPassword ? 'border-rose-300' : 'border-slate-200'}`}
                                placeholder="Repeat password"
                              />
                              {errors.confirmPassword && <p className="mt-2 text-sm text-rose-500">{errors.confirmPassword}</p>}
                            </div>

                            <div>
                              <div className="mb-2 flex items-center justify-between text-sm">
                                <span className="font-medium text-slate-700">Password strength</span>
                                <span className={`font-semibold ${strength.text}`}>{strength.label}</span>
                              </div>
                              <div className="grid grid-cols-4 gap-2">
                                {Array.from({ length: 4 }).map((_, index) => (
                                  <div
                                    key={index}
                                    className={`h-2 rounded-full ${index < passwordStrength ? strength.color : 'bg-slate-200'}`}
                                  />
                                ))}
                              </div>
                              <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4">
                                {passwordRules.map((rule) => {
                                  const passed = rule.test(form.password);
                                  return (
                                    <div key={rule.label} className="flex items-center gap-3 text-sm">
                                      {passed ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4 text-slate-300" />}
                                      <span className={passed ? 'text-slate-700' : 'text-slate-500'}>{rule.label}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                        {mode === 'login' ? 'Sign in' : 'Create account'}
                      </button>

                      <button
                        type="button"
                        onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
                      </button>
                    </form>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}