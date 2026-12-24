"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { RedesignPageContent } from "@/domain/portfolio";
import { StageHeader } from "@/features/redesign/components/StageHeader";
import {
  createEngine,
  getMeasuredRpm,
  getPower,
  RPM,
  stepEngine,
} from "@/features/redesign/engine";
import { cn } from "@/lib/cn";

const formatRpm = (rpm: number) => Math.round(rpm).toLocaleString("en-US");
const formatPower = (rpm: number) => `${getPower(rpm).toFixed(1)} kW`;

/** One engine at full size. The number behind it is its speed, live. */
export function GensetStage({ redesign }: { redesign: RedesignPageContent }) {
  const [isOn, setIsOn] = useState(true);
  const [targetRpm, setTargetRpm] = useState<number>(RPM.start);
  const engineRef = useRef(createEngine());
  const stageRef = useRef<HTMLElement>(null);
  const rpmRef = useRef<HTMLSpanElement>(null);
  const powerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    engineRef.current.isOn = isOn;
    engineRef.current.targetRpm = targetRpm;
  }, [isOn, targetRpm]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let frame = 0;
    let previous = 0;

    function draw(now: number) {
      const engine = engineRef.current;
      stepEngine(engine, Math.min(0.1, (now - previous) / 1000));
      previous = now;
      const rpm = getMeasuredRpm(engine);
      if (rpmRef.current) rpmRef.current.textContent = formatRpm(rpm);
      if (powerRef.current) powerRef.current.textContent = formatPower(rpm);
      stage?.style.setProperty("--glow", engine.glow.toFixed(3));
      frame = requestAnimationFrame(draw);
    }

    /* The engine rests while it is scrolled out of sight. */
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      aria-label="Try the engine"
      className="redesign-stage genset-stage"
      style={{ "--glow": 1 } as CSSProperties}
    >
      <StageHeader redesign={redesign} />

      <p className="genset-number">
        <span ref={rpmRef}>{formatRpm(RPM.start)}</span>
      </p>
      <p className="genset-power">
        rpm, and making
        <span ref={powerRef} className={cn("genset-kw", !isOn && "text-current!")}>
          {formatPower(RPM.start)}
        </span>
      </p>

      <div className="genset-engine">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/redesigns/genset.webp"
          alt="Cutaway of a diesel engine driving a generator, its working parts in green"
          width={1477}
          height={956}
          fetchPriority="high"
          className="genset-grey"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/redesigns/genset.webp" alt="" width={1477} height={956} className="genset-live" />
      </div>

      <div className="genset-controls">
        <button type="button" onClick={() => setIsOn(!isOn)} className="genset-kill group">
          <span aria-hidden="true" className={cn("genset-knob", !isOn && "bg-[#00915f]!")} />
          {isOn ? "Kill the engine" : "Start it again"}
        </button>
        <label className={cn("block transition-opacity", !isOn && "opacity-40")}>
          <span className="block text-[1.0625rem] font-semibold">Drag to change the speed</span>
          <input
            type="range"
            min={RPM.min}
            max={RPM.max}
            step={10}
            value={targetRpm}
            disabled={!isOn}
            onChange={(event) => setTargetRpm(event.target.valueAsNumber)}
            aria-valuetext={`${targetRpm} rpm`}
            className="genset-speed"
            style={
              {
                "--at": `${((targetRpm - RPM.min) / (RPM.max - RPM.min)) * 100}%`,
              } as CSSProperties
            }
          />
        </label>
      </div>
    </section>
  );
}
