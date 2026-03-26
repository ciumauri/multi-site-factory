import React, { useMemo, useState } from "react";
import { Calculator, Server } from "lucide-react";

type Props = {
  /** Preço On-Demand por hora (USD), ex.: 0.1449 */
  hourlyUsd: number;
  /** Ex.: r5.large — exibido no título */
  instanceType: string;
};

const HOUR_PRESETS: { label: string; hours: number }[] = [
  { label: "Comercial (~176 h)", hours: 176 },
  { label: "Intermitente (~120 h)", hours: 120 },
  { label: "24/7 (~720 h)", hours: 720 },
];

export default function Ec2CostCalculator({ hourlyUsd, instanceType }: Props) {
  const [hours, setHours] = useState(720);

  const row = useMemo(() => {
    const od = hourlyUsd * hours;
    const after30 = od * 0.7;
    const after40 = od * 0.6;
    const after70 = od * 0.3;
    return {
      od,
      after30,
      after40,
      after70,
      save30: od - after30,
      save40: od - after40,
      save70: od - after70,
    };
  }, [hourlyUsd, hours]);

  return (
    <div
      className="not-prose my-10 rounded-xl border border-cyan-500/30 bg-slate-900 p-6 text-left shadow-xl [color-scheme:dark]"
      data-component="ec2-cost-calculator"
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Calculator className="shrink-0 text-cyan-400" size={26} aria-hidden />
        <div>
          <h3 className="m-0 text-lg font-bold text-white">
            Estimativa de custo EC2 — {instanceType}
          </h3>
          <p className="mt-1 mb-0 flex flex-wrap items-center gap-2 text-sm text-slate-400">
            <Server size={14} className="text-slate-500" aria-hidden />
            On-Demand de referência:{" "}
            <span className="font-mono text-cyan-300">
              ${hourlyUsd.toFixed(4)}/h
            </span>{" "}
            (base do artigo, us-east-1)
          </p>
        </div>
      </div>

      <div className="mb-6">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Horas ligadas no mês
        </p>
        <div className="mb-3 flex flex-wrap gap-2">
          {HOUR_PRESETS.map((p) => (
            <button
              key={p.hours}
              type="button"
              onClick={() => setHours(p.hours)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                hours === p.hours
                  ? "border-cyan-500 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={24}
          max={744}
          step={8}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          className="w-full accent-cyan-500"
          aria-label="Horas de uso no mês"
        />
        <p className="mt-1 font-mono text-sm text-slate-400">{hours} h/mês</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">
            On-Demand
          </p>
          <p className="m-0 text-2xl font-bold text-white">
            ${row.od.toFixed(2)}
          </p>
          <p className="mt-1 mb-0 text-xs text-slate-500">Referência mensal</p>
        </div>
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-emerald-400/90">
            Maior economia (ex. Spot ~70%)
          </p>
          <p className="m-0 text-2xl font-bold text-emerald-400">
            ${row.after70.toFixed(2)}
          </p>
          <p className="mt-1 mb-0 text-xs text-emerald-200/80">
            −${row.save70.toFixed(2)} vs On-Demand
          </p>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">
            ~30% abaixo (RI / SP típico)
          </p>
          <p className="m-0 text-xl font-semibold text-slate-100">
            ${row.after30.toFixed(2)}
          </p>
          <p className="mt-1 mb-0 text-xs text-slate-500">
            Economia ~${row.save30.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">
            ~40% abaixo (ex. SP compute)
          </p>
          <p className="m-0 text-xl font-semibold text-slate-100">
            ${row.after40.toFixed(2)}
          </p>
          <p className="mt-1 mb-0 text-xs text-slate-500">
            Economia ~${row.save40.toFixed(2)}
          </p>
        </div>
      </div>

      <p className="mt-4 mb-0 text-xs leading-relaxed text-slate-500">
        Números educativos (descontos médios). Spot varia por AZ; use o Cost
        Explorer para seu perfil real.
      </p>
    </div>
  );
}
