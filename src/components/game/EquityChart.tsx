import { ComposedChart, Area, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface Props {
  chartData: { day: number; nominal: number; real: number; cdi: number }[];
  peak: number;
}

export default function EquityChart({ chartData, peak }: Props) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={chartData}>
        <XAxis dataKey="day" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
        <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" domain={['auto', 'auto']} />
        <Tooltip
          contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 11, fontFamily: 'JetBrains Mono', color: 'hsl(var(--foreground))' }}
          labelStyle={{ color: 'hsl(var(--primary))' }}
        />
        <Area dataKey="nominal" stroke="hsl(140, 70%, 50%)" fill="hsl(140, 70%, 50%)" fillOpacity={0.08} strokeWidth={1.5} name="Nominal" dot={false} />
        <Line dataKey="real" stroke="hsl(185, 70%, 50%)" strokeWidth={1} strokeDasharray="4 2" name="Real" dot={false} />
        <Line dataKey="cdi" stroke="hsl(220, 10%, 50%)" strokeWidth={1} strokeDasharray="2 2" name="CDI" dot={false} />
        {peak > 0 && <ReferenceLine y={peak} stroke="hsl(35, 90%, 55%)" strokeDasharray="3 3" strokeWidth={0.5} />}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
