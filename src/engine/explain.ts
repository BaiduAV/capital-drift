import type { EventType } from './types';

export function explain(type: EventType, locale: 'pt-BR' | 'en') {
  const pt = locale === 'pt-BR';
  switch (type) {
    case 'RATE_HIKE': case 'RATE_CUT': case 'RATE_HOLD':
      return pt ? 'O CDI acompanha a Selic em vigor. Se a taxa de mercado subir, o preço de um prefixado tende a cair. Uma decisão já esperada pode ter pouco efeito.' : 'CDI follows the effective Selic. Higher market yields usually lower fixed-rate bond prices. Expected decisions may have little impact.';
    case 'INFLATION_UP': case 'INFLATION_DOWN': case 'INFLATION_RELEASE':
      return pt ? 'Compare o retorno com a inflação para medir poder de compra. O IPCA+ corrige o principal, mas o preço de venda também depende dos juros reais.' : 'Compare returns with inflation to measure purchasing power. IPCA+ adjusts principal but its resale value also depends on real yields.';
    case 'CREDIT_DOWNGRADE': case 'FISCAL_STRESS':
      return pt ? 'Mais risco pode elevar o retorno exigido pelos compradores e reduzir o preço de revenda de títulos.' : 'Higher risk can raise required yields and lower bond resale prices.';
    case 'FX_SHOCK': case 'COMMODITY_BOOM':
      return pt ? 'Dólar e commodities afetam receitas e custos de forma diferente. Compare exportadoras com empresas que importam insumos.' : 'Currency and commodities affect revenue and costs differently. Compare exporters with companies that import inputs.';
    case 'IPO_ANNOUNCED': case 'IPO_BOOKBUILDING': case 'IPO_LISTED':
      return pt ? 'O dinheiro reservado fica indisponível até a alocação. Com demanda alta, a quantidade recebida pode ser menor que a solicitada.' : 'Reserved cash is unavailable until allocation. High demand can reduce the shares received.';
    case 'MARGIN_CALL':
      return pt ? 'A queda desde o pico acionou vendas automáticas para recompor o caixa. Confira os limites em Configurações.' : 'Drawdown triggered automatic sales to rebuild cash. Check the thresholds in Settings.';
    default:
      return pt ? 'Ativos expostos ao mesmo choque podem oscilar juntos. Veja na carteira quanto do patrimônio depende desse mercado.' : 'Assets exposed to the same shock may move together. Check your portfolio exposure to this market.';
  }
}
