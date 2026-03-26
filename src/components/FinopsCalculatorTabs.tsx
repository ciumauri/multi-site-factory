import React, { useState } from "react";
import type { Ec2OnDemandOption } from "../lib/ec2-prices";
import Ec2CostCalculator from "./Ec2CostCalculator";
import CloudSavingsCalculator from "./CloudSavingsCalculator";

type Props = {
  ec2InstanceOptions: Ec2OnDemandOption[];
  defaultEc2InstanceType: string;
  ec2Region: string;
};

/** Uma calculadora visível por vez: EC2 (VM) vs Lambda (serverless). */
export default function FinopsCalculatorTabs({
  ec2InstanceOptions,
  defaultEc2InstanceType,
  ec2Region,
}: Props) {
  const [tab, setTab] = useState<"ec2" | "lambda">("ec2");

  const defaultRow =
    ec2InstanceOptions.find(
      (o) => o.instanceType === defaultEc2InstanceType,
    ) ?? ec2InstanceOptions[0];

  const tabBtn =
    "rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors";
  const active = "border-cyan-500 bg-cyan-500/15 text-cyan-200";
  const idle =
    "border-slate-600 bg-slate-800/80 text-slate-300 hover:border-slate-500";

  return (
    <div className="not-prose">
      <div
        className="mb-6 flex flex-wrap items-center justify-center gap-3"
        role="tablist"
        aria-label="Tipo de workload"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ec2"}
          className={`${tabBtn} ${tab === "ec2" ? active : idle}`}
          onClick={() => setTab("ec2")}
        >
          Instâncias EC2
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "lambda"}
          className={`${tabBtn} ${tab === "lambda" ? active : idle}`}
          onClick={() => setTab("lambda")}
        >
          Lambda (serverless)
        </button>
      </div>

      {tab === "ec2" ? (
        <>
          <p className="text-small mx-auto mb-8 max-w-2xl text-center text-gray-400">
            Selecione o tipo no menu abaixo (preço On-Demand em{" "}
            <span className="font-mono text-cyan-400">{ec2Region}</span>). Nos
            artigos do blog o tipo é o do próprio post.
          </p>
          <Ec2CostCalculator
            hourlyUsd={defaultRow.hourlyUsd}
            instanceType={defaultRow.instanceType}
            instanceOptions={ec2InstanceOptions}
            priceRegionLabel={ec2Region}
          />
        </>
      ) : (
        <>
          <p className="text-small mx-auto mb-8 max-w-2xl text-center text-gray-400">
            Economia estimada a partir de invocações, memória e duração — útil
            quando sua carga roda em funções, não em EC2 ligada 24h.
          </p>
          <CloudSavingsCalculator className="mb-0!" />
        </>
      )}
    </div>
  );
}
