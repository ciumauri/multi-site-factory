import React, { useState, useEffect } from "react";
import { Calculator as CalcIcon, TrendingDown, DollarSign } from "lucide-react";

export default function FinOpsCalculator() {
  const [computeTime, setComputeTime] = useState(500); // ms
  const [invocations, setInvocations] = useState(1000000); // 1M
  const [memory, setMemory] = useState(1024); // MB
  const [savings, setSavings] = useState(0);
  const [email, setEmail] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(false);

  // Lógica simplificada de cálculo de economia
  useEffect(() => {
    const baseCost =
      (invocations / 1000000) *
      (computeTime / 1000) *
      (memory / 1024) *
      0.0000166667;
    const optimizedCost = baseCost * 0.6; // Simulação de 40% de economia
    setSavings(baseCost - optimizedCost);
  }, [computeTime, invocations, memory]);

  const handleDownloadReport = () => {
    setShowEmailForm(true);
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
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
          interest_area: "AWS Lambda",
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
    <div className="my-8 p-6 bg-brand-surface border border-brand-cyan/20 rounded-xl shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <CalcIcon className="text-brand-cyan" size={24} />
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
              className="w-full bg-brand-dark border border-gray-700 rounded px-3 py-2 text-brand-cyan focus:border-brand-cyan outline-none"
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
              className="w-full accent-brand-cyan"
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
              className="w-full accent-brand-cyan"
            />
            <span className="text-xs text-gray-500">{memory}MB</span>
          </div>
        </div>

        <div className="bg-brand-dark/50 p-6 rounded-lg border border-brand-emerald/10 flex flex-col justify-center items-center">
          <p className="text-gray-400 font-mono text-sm uppercase tracking-wider">
            Economia Estimada
          </p>
          <div className="flex items-center gap-2 mt-2">
            <TrendingDown className="text-brand-emerald" size={32} />
            <span className="text-4xl font-bold text-brand-emerald">
              ${savings.toFixed(2)}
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
          className="w-full mt-6 bg-brand-cyan hover:bg-cyan-500 text-brand-dark font-bold py-3 rounded transition-colors flex items-center justify-center gap-2"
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
              className="w-full bg-brand-dark border border-gray-700 rounded px-3 py-2 text-brand-cyan focus:border-brand-cyan outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-brand-emerald hover:bg-emerald-500 text-brand-dark font-bold py-3 rounded transition-colors"
          >
            Enviar Relatório por E-mail
          </button>
        </form>
      )}
    </div>
  );
}
