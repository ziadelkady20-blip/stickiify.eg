import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, Phone, Eye, EyeOff } from "lucide-react";
import { useApp } from "../store/AppContext";
import { Button } from "../components/ui";

type Mode = "login" | "register";

export default function Auth({ mode }: { mode: Mode }) {
  const { t, lang, login, register, toast } = useApp();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const isLogin = mode === "login";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = isLogin ? login(form.email, form.password) : register(form.name, form.email, form.password, form.phone);
    if (res.ok) {
      toast(res.message);
      navigate("/dashboard");
    } else {
      toast(res.message, "error");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Stickiify" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-black text-brand-black dark:text-brand-white">
            {isLogin ? t.auth.login : t.auth.register}
          </h1>
          <p className="mt-2 text-brand-black/60 dark:text-brand-white/60">
            {isLogin ? t.slogan : lang === "en" ? "Join the Stickiify community" : "انضم لمجتمع ستيكفاي"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 md:p-8 space-y-4">
          {!isLogin && (
            <>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-black/40" />
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t.auth.name}
                  className="w-full rounded-xl bg-white/70 dark:bg-brand-black/40 border border-brand-green/20 pl-11 pr-4 py-3 outline-none focus:border-brand-lime"
                />
              </div>
              <div className="relative">
                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-black/40" />
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={t.auth.phone}
                  className="w-full rounded-xl bg-white/70 dark:bg-brand-black/40 border border-brand-green/20 pl-11 pr-4 py-3 outline-none focus:border-brand-lime"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-black/40" />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={t.auth.email}
              className="w-full rounded-xl bg-white/70 dark:bg-brand-black/40 border border-brand-green/20 pl-11 pr-4 py-3 outline-none focus:border-brand-lime"
            />
          </div>

          <div className="relative">
            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-black/40" />
            <input
              type={showPw ? "text" : "password"}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={t.auth.password}
              className="w-full rounded-xl bg-white/70 dark:bg-brand-black/40 border border-brand-green/20 pl-11 pr-11 py-3 outline-none focus:border-brand-lime"
            />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-black/40">
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {isLogin && (
            <div className="text-right">
              <a href="#" className="text-sm text-brand-lime hover:underline">
                {t.auth.forgot}
              </a>
            </div>
          )}

          <Button type="submit" size="lg" className="w-full">
            {isLogin ? t.auth.login : t.auth.register}
          </Button>

          {isLogin && (
            <p className="text-center text-xs text-brand-black/50 dark:text-brand-white/50">
              {lang === "en"
                ? "Use your account credentials to continue."
                : "استخدم بيانات حسابك للمتابعة."}
            </p>
          )}
        </form>

        <p className="text-center mt-6 text-sm text-brand-black/60 dark:text-brand-white/60">
          {isLogin ? t.auth.noAccount : t.auth.hasAccount}{" "}
          <Link to={isLogin ? "/register" : "/login"} className="text-brand-lime font-bold hover:underline">
            {isLogin ? t.auth.register : t.auth.login}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
