import { Link } from "react-router-dom";

function LuxuryButton({
  children,
  to,
  variant = "primary",
  className = "",
  type = "submit",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center rounded-full px-7 py-3 text-xs font-black uppercase tracking-[0.32em] transition duration-300";

  const styles =
    variant === "primary"
      ? "bg-[#971b20] text-white hover:bg-[#b6252b] blood-glow"
      : "border border-white/15 bg-white/5 text-white hover:bg-white/10";

  if (to) {
    return (
      <Link to={to} className={`${base} ${styles} ${className}`}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}

export default LuxuryButton;