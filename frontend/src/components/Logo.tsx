/** Um F de formulário contínuo: os furos são a haste, as linhas são os braços. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 21 21" className="h-[1.35em] w-auto" aria-hidden="true">
        <g fill="currentColor">
          <circle cx="2.6" cy="2.6" r="2.6" />
          <circle cx="2.6" cy="10.4" r="2.6" />
          <circle cx="2.6" cy="18.2" r="2.6" />
          <path d="M7.6 0H21v5.2H7.6zM7.6 7.8h9.2V13H7.6z" />
        </g>
      </svg>
      <span
        className="font-extrabold tracking-tight"
        style={{ fontStretch: "112%" }}
      >
        FinançasFáceis
      </span>
    </span>
  );
}
