"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface OmegaAnimationProps {
  onComplete?: () => void
  className?: string
}

export function OmegaAnimation({ onComplete, className }: OmegaAnimationProps) {
  const [phase, setPhase] = useState<"drawing" | "glow" | "complete">("drawing")

  useEffect(() => {
    // Fase 1: Desenho do símbolo (2s)
    const drawTimer = setTimeout(() => {
      setPhase("glow")
    }, 2000)

    // Fase 2: Brilho (1s)
    const glowTimer = setTimeout(() => {
      setPhase("complete")
    }, 3000)

    // Fase 3: Callback de conclusão (0.5s após glow)
    const completeTimer = setTimeout(() => {
      onComplete?.()
    }, 3500)

    return () => {
      clearTimeout(drawTimer)
      clearTimeout(glowTimer)
      clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-omega-dark transition-opacity duration-500",
        phase === "complete" && "pointer-events-none opacity-0",
        className
      )}
    >
      <div className="relative flex flex-col items-center gap-8">
        {/* Símbolo Omega */}
        <div className="relative">
          <svg
            viewBox="0 0 120 120"
            className={cn(
              "h-40 w-40 md:h-56 md:w-56",
              phase === "glow" && "animate-pulse"
            )}
          >
            {/* Círculo de fundo com glow */}
            <circle
              cx="60"
              cy="60"
              r="55"
              className={cn(
                "fill-none stroke-omega-light/20 transition-all duration-500",
                phase === "glow" && "stroke-omega-light/40"
              )}
              strokeWidth="1"
            />
            
            {/* Símbolo Omega - Ω */}
            <text
              x="60"
              y="78"
              textAnchor="middle"
              className={cn(
                "fill-primary-foreground text-[72px] font-bold transition-all duration-700",
                phase === "drawing" && "animate-omega-draw",
                phase === "glow" && "drop-shadow-[0_0_30px_rgba(255,255,255,0.8)]"
              )}
              style={{
                fontFamily: "serif",
              }}
            >
              Ω
            </text>
          </svg>

          {/* Efeito de partículas/brilho */}
          {phase === "glow" && (
            <div className="absolute inset-0 animate-ping">
              <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-omega-light/20 blur-xl" />
            </div>
          )}
        </div>

        {/* Texto "Sistema Ômega" */}
        <div
          className={cn(
            "flex flex-col items-center gap-2 text-primary-foreground transition-all duration-700",
            phase === "drawing" && "translate-y-4 opacity-0",
            (phase === "glow" || phase === "complete") && "translate-y-0 opacity-100"
          )}
        >
          <h1 className="text-3xl font-bold tracking-wider md:text-4xl">
            SISTEMA OMEGA
          </h1>
          <p className="text-sm tracking-widest text-primary-foreground/70 md:text-base">
            GESTAO DE RH E FINANCAS
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes omega-draw {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          50% {
            opacity: 0.5;
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-omega-draw {
          animation: omega-draw 1.5s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
