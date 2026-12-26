import { useState } from 'react';
import { Flag } from 'lucide-react';
import { toast } from 'sonner';
import { useGame } from '@/context/game-context';
import { journey, scenarios, scenarioIds, type Scenario } from '@/engine/journey';
import { INITIAL_CASH } from '@/engine/params';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function Journey() {
  const { state, locale, newGame, equity } = useGame();
  const [selected, select] = useState<Scenario>();
  const { level, milestones, challenge } = journey(state);
  const pt = locale === 'pt-BR';
  const money = (v: number) => v.toLocaleString(locale, { style: 'currency', currency: 'BRL' });
  const titles = pt ? ['Primeiros passos', 'Acumulação', 'Expansão', 'Independência'] : ['First steps', 'Accumulation', 'Growth', 'Independence'];
  const next = milestones.find(m => m.reached < 0);
  const status = challenge?.result === 'won' ? (pt ? 'Meta atingida' : 'Goal met') :
    challenge?.result === 'lost' ? (pt ? 'Meta não atingida' : 'Goal missed') :
    (pt ? 'Em andamento' : 'In progress');
  return <section className="rounded-lg border border-primary/25 bg-card text-xs">
    {challenge && <div role="status" className="space-y-1 border-b p-3">
      <strong className="text-primary">{status} · D{Math.min(state.dayIndex, challenge.days)}/{challenge.days} · {money(challenge.target)}</strong>
      <p>{challenge[locale]}</p>
      {challenge.close !== undefined && <p>{pt ? 'Fechamento' : 'Close'} {money(challenge.close)}
        {challenge.realReturn !== undefined && <> · {pt ? 'Retorno real' : 'Real return'} {(challenge.realReturn * 100).toFixed(2)}%</>}</p>}
    </div>}
    <details>
      <summary className="cursor-pointer p-3 font-medium">
        <Flag className="mx-2 inline h-4 w-4 text-primary"/>
        {pt ? 'Nível' : 'Level'} {level} · {titles[level-1]} {next && <> · {money(next.target)} / D{next.day}+</>}
        <span className="ml-3 text-primary">{pt ? 'Metas e desafios' : 'Goals and challenges'}</span>
      </summary>
      <div className="space-y-3 px-4 pb-4">
        <p>{pt ? 'Feche um pregão com o patrimônio indicado a partir do dia da meta. Cada meta vale um nível.' : 'Close at or above each target on or after its day to earn a level.'}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {milestones.map(({ day, target, reached }, i) => <div key={day} className="rounded-md bg-secondary/50 p-3">
            <strong>{(pt ? ['Curto', 'Médio', 'Longo'] : ['Short', 'Medium', 'Long'])[i]} · D{day}+</strong>
            <p className="my-1">{money(target)} · {reached >= 0 ? '✓ D' + reached : money(Math.max(0,target-equity)) + (pt ? ' restantes' : ' left')}</p>
            <progress className="w-full accent-emerald-500" aria-label={'D'+day} max={1} value={reached >= 0 ? 1 : Math.max(0, Math.min(1, (equity-INITIAL_CASH)/(target-INITIAL_CASH), state.dayIndex/day))}/>
          </div>)}
        </div>
        <h3 className="font-semibold">{pt ? 'Desafios inspirados na história brasileira' : 'Challenges inspired by Brazilian history'}</h3>
        <p>{pt ? 'Cenários fictícios com semente fixa. Alcance a meta no fechamento do dia indicado.' : 'Fictional fixed-seed scenarios. Reach the target at the indicated close.'}</p>
        {scenarioIds.map(id => {
          const s = scenarios[id];
          return <div key={id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
            <div><p>{s[locale]}</p><strong>D{s.days} · {money(INITIAL_CASH*(1+s.gain))}</strong></div>
            <Button size="sm" variant="secondary" onClick={() => select(id)}>{pt ? 'Jogar' : 'Play'} {s.seed.toString().slice(0,4)}</Button>
          </div>;
        })}
      </div>
    </details>
    <Dialog open={!!selected} onOpenChange={open => !open && select(undefined)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{pt ? 'Iniciar desafio?' : 'Start challenge?'}</DialogTitle>
          <DialogDescription>{selected && scenarios[selected][locale]} {pt ? 'Isso substitui a partida atual. Para guardá-la, exporte em Configurações antes de continuar.' : 'This replaces your game. Export it in Settings first to keep it.'}</DialogDescription>
        </DialogHeader>
        <Button onClick={() => {
          if (selected && !newGame(scenarios[selected].seed, selected)) toast.error(pt ? 'Falha ao salvar. Partida mantida.' : 'Save failed. Game kept.');
        }}>{pt ? 'Substituir e iniciar' : 'Replace and start'}</Button>
        <Button variant="ghost" onClick={() => select(undefined)}>{pt ? 'Cancelar' : 'Cancel'}</Button>
      </DialogContent>
    </Dialog>
  </section>;
}
