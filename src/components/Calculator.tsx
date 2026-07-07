import React, { useState, useEffect } from "react";
import { Calculator as CalcIcon, TrendingDown, DollarSign } from "lucide-react";

export default function FinOpsCalculator() {
  const [computeTime, setComputeTime] = useState(1000); // ms
  const [invocations, setInvocations] = useState(10000000); // 10M
  const [memory, setMemory] = useState(2048); // MB
  const [savings, setSavings] = useState(150.75); // Valor inicial para teste
  const [email, setEmail] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(false);

  // Lógica simplificada de cálculo de economia
  useEffect(() => {
    // Cálculo mais simples e visível
    const invocationCost = (invocations / 1000000) * 0.2; // $0.20 por 1M
    const computeCost =
      invocations * (computeTime / 1000) * (memory / 1024) * 0.0000166667;
    const totalCost = invocationCost + computeCost;
    const savings = totalCost * 0.4 * 30; // 40% de economia mensal

    console.log("Cálculo:", {
      invocationCost,
      computeCost,
      totalCost,
      savings,
    });

    setSavings(savings);
  }, [computeTime, invocations, memory]);

  const handleDownloadReport = () => {
    setShowEmailForm(true);
  };

  const handleSubmitEmail = async (e: any) => {
    e.preventDefault();

    if (!email || !email.includes("@")) {
      alert("Por favor, insira um email válido");
      return;
    }

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          site_id: "finops",
          interest_area: "finops:calculator",
          source_post: "como-economizar-lambda",
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert(
          "Relatório enviado para " +
            email +
            "! Verifique sua caixa de entrada.",
        );
        setShowEmailForm(false);
        setEmail("");
      } else {
        alert("Erro: " + (data.error || "Tente novamente mais tarde."));
      }
    } catch (error) {
      console.error("Error submitting email:", error);
      alert("Erro de conexão. Tente novamente mais tarde.");
    }
  };

  return (
    <div className="not-prose my-8 rounded-xl border border-cyan-500/20 bg-gray-800 p-6 shadow-2xl scheme:dark">
      <div className="flex items-center gap-3 mb-6">
        <CalcIcon className="text-cyan-500" size={24} />
        <h3 className="text-xl font-bold text-white m-0">
          Calculadora de ROI FinOps
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-mono text-gray-400 mb-1">
              Invocações mensais
            </label>
            <input
              type="number"
              value={invocations}
              onChange={(e) => setInvocations(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-cyan-500 focus:border-cyan-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-mono text-gray-400 mb-1">
              Tempo de Execução (ms)
            </label>
            <input
              type="range"
              min="100"
              max="3000"
              step="100"
              value={computeTime}
              onChange={(e) => setComputeTime(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
            <span className="text-xs text-gray-500">{computeTime}ms</span>
          </div>
          <div>
            <label className="block text-sm font-mono text-gray-400 mb-1">
              Memória (MB)
            </label>
            <input
              type="range"
              min="128"
              max="3008"
              step="128"
              value={memory}
              onChange={(e) => setMemory(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
            <span className="text-xs text-gray-500">{memory}MB</span>
          </div>
        </div>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-emerald-500/10 flex flex-col justify-center items-center">
          <p className="text-gray-400 font-mono text-sm uppercase tracking-wider">
            Cenário ilustrativo (30 dias)
          </p>
          <div className="mt-2 flex items-center gap-2">
            <TrendingDown className="text-emerald-400" size={32} aria-hidden />
            <span className="text-4xl font-bold tabular-nums text-emerald-400">
              {Number.isFinite(savings) ? `$${savings.toFixed(2)}` : "—"}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-4 text-center italic">
            Baseado em otimização de Provisioned Concurrency e Arm64 (Graviton).
          </p>
        </div>
      </div>

      {!showEmailForm ? (
        <button
          onClick={handleDownloadReport}
          className="w-full mt-6 bg-cyan-500 hover:bg-cyan-600 text-gray-900 font-bold py-3 rounded transition-colors flex items-center justify-center gap-2"
        >
          <DollarSign size={18} />
          Baixar Relatório Completo de Otimização (PDF)
        </button>
      ) : (
        <form onSubmit={handleSubmitEmail} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-mono text-gray-400 mb-1">
              E-mail para receber o relatório
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-cyan-500 focus:border-cyan-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-gray-900 font-bold py-3 rounded transition-colors"
          >
            Enviar Relatório por E-mail
          </button>
        </form>
      )}
    </div>
  );
}
