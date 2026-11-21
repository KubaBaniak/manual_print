/** Publiczne flagi build-time, które decydują, czy CMP w ogóle się renderuje. */
interface ConsentFlags {
  gtmId?: string;
  demo?: string;
  noindex?: string;
}

/**
 * Baner działa, gdy jest GTM ID albo włączone demo.
 * Preview (PUBLIC_NOINDEX=1) pokazuje go tylko w trybie demo.
 */
function isConsentEnabled(flags: ConsentFlags): boolean {
  if (flags.demo === '1') return true;
  if (flags.noindex === '1') return false;
  return Boolean(flags.gtmId?.trim());
}

/** Jedno źródło prawdy dla ConsentScripts i przycisku w stopce. */
export function consentEnabledFromEnv(): boolean {
  return isConsentEnabled({
    gtmId: import.meta.env.PUBLIC_GTM_ID,
    demo: import.meta.env.PUBLIC_CONSENT_DEMO,
    noindex: import.meta.env.PUBLIC_NOINDEX,
  });
}
