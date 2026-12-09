/**
 * TonYoga™ logo — round emblem with "Since 1986", "Tony Sanchez Yoga" and ™ (transparent PNG).
 * onDark: white ring, lettering and ™ for dark backgrounds (photos, footer, admin sidebar).
 */
export default function Logo({ size, className = "", onDark = false }) {
  const style = size ? { width: size, height: size } : undefined;
  return (
    <img
      src={onDark ? "/brand/logo-on-dark.png" : "/brand/logo.png"}
      alt="TonYoga™"
      style={style}
      className={`object-contain shrink-0 ${className}`}
      loading="eager"
      decoding="async"
    />
  );
}
