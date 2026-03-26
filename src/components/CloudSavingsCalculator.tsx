import React, { useId, useMemo, useState } from "react";

/** Mesma lógica da página /calculadora (Lambda + otimizações FinOps). */
function calculateSavings(invocations: number, memory: number, timeMs: number) {
  const invocationCost = (invocations / 1_000_000) * 0.2;
  const computeCost =
    invocations * (timeMs / 1000) * (memory / 1024) * 0.0000166667;
  const currentMonthlyCost = invocationCost + computeCost;

  const optimalMemory = Math.max(128, Math.min(3008, memory * 0.7));
  const rightSizingSavings =
    memory > 0
      ? ((memory - optimalMemory) / memory) * computeCost * 0.8
      : 0;
  const gravitonSavings = computeCost * 0.2;
  const concurrencySavings = timeMs > 1000 ? computeCost * 0.1 : 0;
  const layersSavings = invocations > 1_000_000 ? invocationCost * 0.05 : 0;

  const totalSavings =
    rightSizingSavings + gravitonSavings + concurrencySavings + layersSavings;
  const savingsPercentage =
    currentMonthlyCost > 0 ? (totalSavings / currentMonthlyCost) * 100 : 0;

  return { totalSavings, savingsPercentage };
}

type Props = {
  /** Classes extras no wrapper (ex.: mb-12 na página calculadora) */
  className?: string;
};

export default function CloudSavingsCalculator({ className = "" }: Props) {
  const uid = useId().replace(/:/g, "");
  const [invocations, setInvocations] = useState(1_000_000);
  const [memory, setMemory] = useState(1024);
  const [timeMs, setTimeMs] = useState(500);

  const { totalSavings, savingsPercentage } = useMemo(
    () => calculateSavings(invocations, memory, timeMs),
    [invocations, memory, timeMs],
  );

  return (
    <div
      className={`not-prose card-featured mb-12 ${className}`.trim()}
      data-component="cloud-savings-calculator"
    >
      <div className="mb-8">
        <h2 className="heading-2 m-0">Configure seu ambiente atual</h2>
        <p className="text-small mb-0">
          Preencha os dados abaixo para calcular sua economia potencial
        </p>
      </div>

      <div className="grid-3 mb-8">
        <div className="space-y-2">
          <label className="form-label" htmlFor={`calc-inv-${uid}`}>
            {" "}
            📊 Invocações Mensais{" "}
          </label>
          <input
            id={`calc-inv-${uid}`}
            type="number"
            className="form-input"
            placeholder="Ex: 1000000"
            value={Number.isFinite(invocations) ? invocations : 0}
            onChange={(e) =>
              setInvocations(parseFloat(e.target.value) || 0)
            }
            min={0}
          />
          <p className="text-caption mb-0">Número de execuções por mês</p>
        </div>

        <div className="space-y-2">
          <label className="form-label" htmlFor={`calc-mem-${uid}`}>
            {" "}
            💾 Memória (MB){" "}
          </label>
          <input
            id={`calc-mem-${uid}`}
            type="number"
            className="form-input"
            placeholder="Ex: 1024"
            value={Number.isFinite(memory) ? memory : 0}
            onChange={(e) => setMemory(parseFloat(e.target.value) || 0)}
            min={0}
          />
          <p className="text-caption mb-0">Memória RAM por execução</p>
        </div>

        <div className="space-y-2">
          <label className="form-label" htmlFor={`calc-time-${uid}`}>
            {" "}
            ⏱️ Tempo (ms){" "}
          </label>
          <input
            id={`calc-time-${uid}`}
            type="number"
            className="form-input"
            placeholder="Ex: 500"
            value={Number.isFinite(timeMs) ? timeMs : 0}
            onChange={(e) => setTimeMs(parseFloat(e.target.value) || 0)}
            min={0}
          />
          <p className="text-caption mb-0">Duração média por execução</p>
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-emerald-500/30 bg-linear-to-r from-emerald-600/20 to-cyan-600/20 p-8 text-center">
        <p className="form-label mb-2">💰 Sua Economia Estimada</p>
        <p className="mb-2 text-5xl font-bold text-emerald-400 tabular-nums">
          ${totalSavings.toFixed(2)}
        </p>
        <p className="text-body mb-0">por mês</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1">
          <span className="font-semibold text-emerald-400 tabular-nums">
            {savingsPercentage.toFixed(1)}% de redução
          </span>
        </div>
      </div>

      <div className="text-center">
        <button type="button" className="btn-primary">
          {" "}
          📥 Baixar Relatório Completo{" "}
        </button>
        <p className="text-caption mt-3 mb-0">
          Receba análise detalhada e recomendações personalizadas
        </p>
      </div>
    </div>
  );
}
