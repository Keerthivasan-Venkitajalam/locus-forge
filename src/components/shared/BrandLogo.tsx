import { Link } from "react-router-dom";

interface BrandLogoProps {
  compact?: boolean;
  withTagline?: boolean;
  showText?: boolean;
  className?: string;
  textClassName?: string;
  href?: string;
}

export function BrandLogo({
  compact = false,
  withTagline = false,
  showText = true,
  className,
  textClassName,
  href = "/",
}: BrandLogoProps) {
  const logoSize = compact ? 30 : 36;

  return (
    <Link to={href} className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <img
        src="/logo.png"
        alt="Locus Forge logo"
        width={logoSize}
        height={logoSize}
        className="rounded-xl object-contain"
      />

      {showText && (
        <span className={`min-w-0 ${textClassName ?? ""}`}>
          <span className="font-display font-bold text-[15px] text-white leading-none block">Locus <span className="grad-text-loop">Forge</span></span>
          {withTagline && (
            <span className="text-[10px] font-mono tracking-wide text-[var(--t2)] block mt-1">
              Autonomous Software Factory
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
