import {
  useState,
} from "react";

import {
  motion,
} from "framer-motion";

import {
  Eye,
  EyeOff,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import PageShell from "../components/layout/PageShell";

import LuxuryButton from "../components/ui/LuxuryButton";

import {
  registerUser,
  loginUser,
} from "../services/authService";

import {
  useAuth,
} from "../context/AuthContext";

function AuthPage() {
  const [mode, setMode] =
    useState("login");

  const [showPassword,
    setShowPassword] =
    useState(false);

  const [formData,
    setFormData] =
    useState({
      artistName: "",
      username: "",
      email: "",
      password: "",
    });

  const [loading,
    setLoading] =
    useState(false);

  const navigate =
    useNavigate();

  const { login } =
    useAuth();

  const isLogin =
    mode === "login";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleSubmit =
    async (e) => {
      e.preventDefault();

      try {
        setLoading(true);

        let data;

        if (isLogin) {
          data =
            await loginUser({
              email:
                formData.email,
              password:
                formData.password,
            });
        } else {
          data =
            await registerUser(
              formData
            );
        }

        login(data);

        navigate(
          "/dashboard"
        );
      } catch (error) {
        alert(
          error.response?.data
            ?.message ||
            "Authentication failed"
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <PageShell>
      <div className="mx-auto grid min-h-[calc(100vh-7rem)] max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
        <motion.div
          initial={{
            opacity: 0,
            y: 24,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="hidden lg:block"
        >
          <p className="mb-5 text-xs uppercase tracking-[0.7em] text-[#a8171f]">
            Private Access
          </p>

          <h1 className="anthem-title text-[8.5vw] leading-[0.78] tracking-[-0.08em]">
            ENTER THE
            <span className="block text-[#8f171b]">
              SOCIETY
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-white/55">
            Create your identity,
            design your artist
            world, upload your
            work, sell digital
            art, and collaborate
            with creators inside
            Anthem.
          </p>
        </motion.div>

        <motion.div
          initial={{
            opacity: 0,
            scale: 0.96,
            y: 24,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          className="luxury-panel blood-glow mx-auto w-full max-w-xl rounded-[2rem] p-6 sm:p-8"
        >
          <div className="mb-8 flex rounded-full border border-white/10 bg-black/40 p-1">
            <button
              onClick={() =>
                setMode("login")
              }
              className={`flex-1 rounded-full px-5 py-3 text-xs font-black uppercase tracking-[0.28em] transition ${
                isLogin
                  ? "bg-[#971b20] text-white"
                  : "text-white/45"
              }`}
            >
              Login
            </button>

            <button
              onClick={() =>
                setMode("signup")
              }
              className={`flex-1 rounded-full px-5 py-3 text-xs font-black uppercase tracking-[0.28em] transition ${
                !isLogin
                  ? "bg-[#971b20] text-white"
                  : "text-white/45"
              }`}
            >
              Signup
            </button>
          </div>

          <form
            onSubmit={
              handleSubmit
            }
            className="space-y-5"
          >
            {!isLogin && (
              <>
                <Input
                  label="Artist Name"
                  name="artistName"
                  placeholder="Atrium"
                  onChange={
                    handleChange
                  }
                />

                <Input
                  label="Username"
                  name="username"
                  placeholder="atrium"
                  onChange={
                    handleChange
                  }
                />
              </>
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="artist@anthem.com"
              onChange={
                handleChange
              }
            />

            <div>
              <label className="mb-2 block text-xs uppercase tracking-[0.35em] text-white/45">
                Password
              </label>

              <div className="relative">
                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  onChange={
                    handleChange
                  }
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/10 bg-black/45 px-5 py-4 pr-14 text-white outline-none placeholder:text-white/20 focus:border-[#971b20]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-white/40"
                >
                  {showPassword ? (
                    <EyeOff
                      size={18}
                    />
                  ) : (
                    <Eye
                      size={18}
                    />
                  )}
                </button>
              </div>
            </div>

            <LuxuryButton
              className="w-full"
            >
              {loading
                ? "Loading..."
                : isLogin
                ? "Enter Anthem"
                : "Join Society"}
            </LuxuryButton>
          </form>
        </motion.div>
      </div>
    </PageShell>
  );
}

function Input({
  label,
  ...props
}) {
  return (
    <div>
      <label className="mb-2 block text-xs uppercase tracking-[0.35em] text-white/45">
        {label}
      </label>

      <input
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-black/45 px-5 py-4 text-white outline-none placeholder:text-white/20 focus:border-[#971b20]"
      />
    </div>
  );
}

export default AuthPage;