import React, { useMemo, useState } from "react";
import { Calculator, Server } from "lucide-react";
import type { Ec2OnDemandOption } from "../lib/ec2-prices";

type Props = {
  /** Preço On-Demand por hora (USD), ex.: 0.1449 */
  hourlyUsd: number;
  /** Ex.: r5.large — título quando não há seletor */
  instanceType: string;
  /** Várias instâncias (us-east-1): exibe seletor e ignora título fixo */
  instanceOptions?: Ec2OnDemandOption[];
  /** Região citada no texto de referência (default us-east-1) */
  priceRegionLabel?: string;
};

function initialPickerIndex(
  options: Ec2OnDemandOption[] | undefined,
  preferredType: string,
): number {
  if (!options?.length) return 0;
  const i = options.findIndex((o) => o.instanceType === preferredType);
  return i >= 0 ? i : 0;
}

const HOUR_PRESETS: { label: string; hours: number }[] = [
  { label: "Comercial (~176 h)", hours: 176 },
  { label: "Intermitente (~120 h)", hours: 120 },
  { label: "24/7 (~720 h)", hours: 720 },
];

export default function Ec2CostCalculator({
  hourlyUsd,
  instanceType,
  instanceOptions,
  priceRegionLabel = "us-east-1",
}: Props) {
  const showPicker = Boolean(instanceOptions && instanceOptions.length > 1);
  const [pickIdx, setPickIdx] = useState(() =>
    initialPickerIndex(instanceOptions, instanceType),
  );
  const [hours, setHours] = useState(720);

  const active = showPicker
    ? instanceOptions![pickIdx]
    : { hourlyUsd, instanceType };

  const refSuffix =
    showPicker
      ? `(On-Demand em ${priceRegionLabel})`
      : `(base do artigo, ${priceRegionLabel})`;

  const row = useMemo(() => {
    const od = active.hourlyUsd * hours;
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
  }, [active.hourlyUsd, hours]);

  return (
    <div
      className="not-prose card-featured my-10 text-left scheme-dark"
      data-component="ec2-cost-calculator"
    >
      {showPicker ? (
        <div className="mb-6">
          <label
            className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-500"
            htmlFor="ec2-instance-picker"
          >
            Tipo de instância ({priceRegionLabel})
          </label>
          <select
            id="ec2-instance-picker"
            className="form-input max-w-full font-mono text-base sm:max-w-md"
            value={pickIdx}
            onChange={(e) => setPickIdx(Number(e.target.value))}
          >
            {instanceOptions!.map((o, i) => (
              <option key={o.instanceType} value={i}>
                {o.instanceType} — ${o.hourlyUsd.toFixed(4)}/h
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Calculator className="shrink-0 text-cyan-400" size={26} aria-hidden />
        <div>
          <h3 className="m-0 text-lg font-bold text-white">
            Estimativa de custo EC2 — {active.instanceType}
          </h3>
          <p className="mt-1 mb-0 flex flex-wrap items-center gap-2 text-sm text-slate-400">
            <Server size={14} className="text-slate-500" aria-hidden />
            On-Demand de referência:{" "}
            <span className="font-mono text-cyan-300">
              ${active.hourlyUsd.toFixed(4)}/h
            </span>{" "}
            {refSuffix}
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
        <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">
            Maior economia (ex. Spot ~70%)
          </p>
          <p className="m-0 text-2xl font-bold text-white">
            ${row.after70.toFixed(2)}
          </p>
          <p className="mt-1 mb-0 text-xs text-slate-500">
            −${row.save70.toFixed(2)} vs On-Demand
          </p>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">
            ~30% abaixo (RI / SP típico)
          </p>
          <p className="m-0 text-2xl font-bold text-white">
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
          <p className="m-0 text-2xl font-bold text-white">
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
