// Pułapka na boty: pole `website` poza ekranem, niewidoczne dla czytników (aria-hidden) i klawiatury.
// Niekontrolowane: formularz czyta wartość z DOM przy wysyłce (bot wypełnia DOM, nie stan Reacta).
import type { ReactNode } from 'react';

export function Honeypot(): ReactNode {
  return (
    <div className="form-trap" aria-hidden="true">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}
