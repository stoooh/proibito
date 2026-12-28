/** Logo ufficiale ridisegnato in vettoriale dalla schermata. Da sostituire con il file originale del locale. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="55 440 966 223" className={className} role="img" aria-label="Proibito" fill="none" stroke="currentColor" strokeWidth="11">
      <path strokeWidth="8" d="M58 447H1016M58 656H1016" />
      <path strokeWidth="3" d="M58 457.5H1016M58 645.5H1016" />
      {/* P */}
      <path d="M62 493H100a44 44.5 0 0 1 0 89H68M68 488V622M85 582V622" />
      {/* R */}
      <path d="M178 493H216a44 44.5 0 0 1 0 89H184M184 488V622M213 582L240 617M229 582L256 617M234 617H267" />
      {/* O */}
      <circle cx="367" cy="553" r="64" />
      <path d="M367 489V617" />
      {/* I */}
      <path d="M468 493H515M468 617H515M491.5 493V617" />
      {/* B */}
      <path d="M547 493H588a39 42 0 0 1 0 84H552M552 535H594a41 41 0 0 1 0 82H547M552 488V622" />
      {/* I */}
      <path d="M672 493H719M672 617H719M695.5 493V617" />
      {/* T */}
      <path d="M753 493H856M753 512H856M804.5 512V622" />
      {/* O barrata */}
      <circle cx="948" cy="551" r="64" fill="#be3636" />
      <path d="M904 597L992 506" />
    </svg>
  );
}
