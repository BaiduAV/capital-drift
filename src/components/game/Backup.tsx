import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useGame } from '@/context/game-context';
import { maxBackupBytes, readBackup } from '@/engine/persistence';
import { computeEquity } from '@/engine/invariants';
import type { GameState } from '@/engine/types';

export default function Backup() {
  const { state, locale, restoreGame } = useGame();
  const pt = locale === 'pt-BR';
  const [pending, setPending] = useState<GameState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fail = () => setError(pt ? 'Arquivo inválido, incompatível ou maior que 4 MiB.' : 'Invalid or incompatible file, or larger than 4 MiB.');
  function download() {
    try {
      const raw = JSON.stringify(state);
      readBackup(raw);
      const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
      const link = document.createElement('a');
      link.download = `capital-drift-${state.seed}-d${state.dayIndex}.json`;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError('');
    } catch { fail(); }
  }
  async function select(file: File) {
    setBusy(true);
    setError('');
    setPending(undefined);
    try {
      if (file.size > maxBackupBytes) return fail();
      setPending(readBackup(await file.text()));
    } catch { fail(); } finally { setBusy(false); }
  }
  return <section className="space-y-2 border-t pt-3 text-xs">
    <h3 className="font-semibold">{pt ? 'Cópia da partida' : 'Game backup'}</h3>
    <Button size="sm" variant="secondary" onClick={download}>{pt ? 'Exportar partida' : 'Export game'}</Button>
    <label className="block">{pt ? 'Importar partida' : 'Import game'} (.json)
      <input type="file" accept=".json,application/json" disabled={busy} className="mt-1 block w-full file:rounded file:p-2 file:bg-secondary file:text-foreground" onChange={e => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (file) void select(file);
      }}/>
    </label>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {pending && <div className="space-y-2 rounded border p-2">
      <p>Seed {pending.seed} · D{pending.dayIndex} · {computeEquity(pending).toLocaleString(locale, {style:'currency',currency:'BRL'})}</p>
      <p>{pt ? 'A importação substitui a partida atual. Exporte antes para guardá-la.' : 'Import replaces this game. Export it first to keep it.'}</p>
      <Button size="sm" onClick={() => {
        if (restoreGame(pending)) toast.success(pt ? 'Partida importada' : 'Game imported');
        else setError(pt ? 'Falha ao salvar. Partida atual mantida.' : 'Could not save. Current game kept.');
      }}>{pt ? 'Substituir partida' : 'Replace game'}</Button>
      <Button size="sm" variant="ghost" onClick={() => setPending(undefined)}>{pt ? 'Descartar' : 'Discard'}</Button>
    </div>}
  </section>;
}
