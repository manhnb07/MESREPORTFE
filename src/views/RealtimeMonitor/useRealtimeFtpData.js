import { useCallback, useEffect, useRef, useState } from 'react';

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function generateMockConnection(id) {
  const status = randomFrom(['connected', 'connected', 'connected', 'warning', 'disconnected']);
  const throughput = Math.floor(Math.random() * 900) / 10 + 10; // 10-100 Mbps
  const ports = [21, 22, 990, 2121, 2222];
  const base = Math.floor(Math.random() * 255);
  return {
    id: `ftp-${id}`,
    name: `FTP Node ${id}`,
    status,
    host: `10.1.${id % 16}.${base}`,
    port: randomFrom(ports),
    throughputMbps: Math.floor(throughput),
    queueDepth: Math.floor(Math.random() * 200),
    last5Min: Array.from({ length: 20 }, () => Math.floor(Math.random() * 40) + 4),
    last60Min: Array.from({ length: 60 }, () => Math.floor(Math.random() * 60) + 6),
    avgLatencyMs: Math.floor(Math.random() * 120) + 20,
    errors24h: Math.floor(Math.random() * 15),
    peakMbps: Math.floor(throughput + Math.random() * 60),
    avgMbps: Math.floor(throughput - Math.random() * 10),
    logs: Array.from({ length: 120 }, (_, i) => `[#${i}] ${new Date().toISOString()} Node ${id}: OK`)
  };
}

function mutateConnection(conn) {
  const drift = (v, d) => Math.max(0, Math.floor(v + (Math.random() * d - d / 2)));
  const status = randomFrom([
    conn.status,
    conn.status,
    'connected',
    'warning',
    'disconnected'
  ]);
  const next = {
    ...conn,
    status,
    throughputMbps: drift(conn.throughputMbps, 6),
    queueDepth: drift(conn.queueDepth, 10),
    last5Min: [...conn.last5Min.slice(1), drift(30, 20)],
    last60Min: [...conn.last60Min.slice(1), drift(40, 30)],
    avgLatencyMs: drift(conn.avgLatencyMs, 10),
    errors24h: drift(conn.errors24h, 2),
    logs: [...conn.logs, `${new Date().toISOString()} ${conn.name} status=${status} thr=${conn.throughputMbps}`].slice(-200)
  };
  return next;
}

export function useRealtimeFtpData() {
  const [connections, setConnections] = useState(() => Array.from({ length: 18 }, (_, i) => generateMockConnection(i + 1)));
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [isPaused, setPaused] = useState(false);
  const timerRef = useRef(null);

  const tick = useCallback(() => {
    setConnections((prev) => prev.map(mutateConnection));
    setLastUpdatedAt(Date.now());
  }, []);

  const refresh = useCallback(() => {
    setIsLoading(true);
    // In real impl, call backend; here we simulate latency
    setTimeout(() => {
      setConnections((prev) => prev.map(mutateConnection));
      setIsLoading(false);
      setIsError(false);
      setLastUpdatedAt(Date.now());
    }, 450);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(tick, 1500);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [tick, isPaused]);

  // initial load
  useEffect(() => {
    setLastUpdatedAt(Date.now());
  }, []);

  return {
    connections,
    isLoading,
    isError,
    lastUpdatedAt,
    refresh,
    isPaused,
    setPaused
  };
}


