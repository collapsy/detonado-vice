import { migrateUfoProgress } from "./ufo-first";
// Persistência 100% local (versão estática pública): o checklist e o
// saldo do Family Savings vivem no localStorage do navegador de cada
// jogador. Sem servidor, sem conta, sem coleta de dados — limpar os
// dados do site apaga o progresso.
//
// A interface é a mesma da versão com servidor (getProgress/setState/
// getSavings/setSavings), para o restante do app não mudar.

export type ItemState = "pendente" | "feito" | "perdi";

const PROGRESS_KEY = "detonado-vice-progresso-v1";
const UFO_MIGRATION_KEY = "detonado-vice-ovni-primeira-etapa-v1";
const SAVINGS_KEY = "detonado-vice-family-savings-v1";

type ProgressMap = Record<string, ItemState>;

function readProgress(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      window.localStorage.setItem(UFO_MIGRATION_KEY, "1");
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const out: ProgressMap = {};
    for (const [id, state] of Object.entries(parsed)) {
      if (state === "pendente" || state === "feito" || state === "perdi") {
        out[id] = state;
      }
    }
    if (!window.localStorage.getItem(UFO_MIGRATION_KEY)) {
      const migrated = migrateUfoProgress(out);
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(migrated));
        window.localStorage.setItem(UFO_MIGRATION_KEY, "1");
      } catch { /* fallback: usa o estado migrado nesta sessão */ }
      return migrated;
    }
    return out;
  } catch {
    return {};
  }
}

function writeProgress(map: ProgressMap) {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Armazenamento cheio/bloqueado: o app continua utilizável na sessão.
  }
}

export const api = {
  async getProgress(_args: Record<string, never> = {}) {
    const map = readProgress();
    const entries = Object.entries(map);
    return {
      doneIds: entries.filter(([, s]) => s === "feito").map(([id]) => id),
      lostIds: entries.filter(([, s]) => s === "perdi").map(([id]) => id),
      touchedIds: entries.map(([id]) => id),
    };
  },

  async setState(args: { itemId: string; state: ItemState }) {
    const map = readProgress();
    map[args.itemId] = args.state;
    writeProgress(map);
    return { itemId: args.itemId, state: args.state };
  },

  async setDone(args: { itemId: string; done: boolean }) {
    const state: ItemState = args.done ? "feito" : "pendente";
    const map = readProgress();
    map[args.itemId] = state;
    writeProgress(map);
    return { itemId: args.itemId, done: args.done };
  },

  async getSavings(_args: Record<string, never> = {}) {
    try {
      const raw = window.localStorage.getItem(SAVINGS_KEY);
      const balance = raw ? Number.parseInt(raw, 10) : 0;
      return { balance: Number.isFinite(balance) && balance > 0 ? balance : 0 };
    } catch {
      return { balance: 0 };
    }
  },

  async setSavings(args: { balance: number }) {
    const balance = Math.min(100_000_000, Math.max(0, Math.trunc(args.balance)));
    try {
      window.localStorage.setItem(SAVINGS_KEY, String(balance));
    } catch {
      // idem: conveniência local
    }
    return { balance };
  },
};
