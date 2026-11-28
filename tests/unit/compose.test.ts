import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

type Service = {
  ports?: string[];
  env_file?: unknown;
  cap_drop?: string[];
  security_opt?: string[];
  secrets?: string[];
  environment?: Record<string, string>;
};
type Compose = { services: Record<string, Service> };

const base = parse(readFileSync('compose.yaml', 'utf8')) as Compose;
const app = parse(readFileSync('compose.app.yaml', 'utf8')) as Compose;
const services = { ...base.services, ...app.services };

describe('compose', () => {
  it('publica toda porta só em 127.0.0.1', () => {
    const ports = Object.values(services).flatMap((s) => s.ports ?? []);
    expect(ports.length).toBeGreaterThan(0);
    for (const p of ports) expect(p).toMatch(/^127\.0\.0\.1:/);
  });

  it('usa as portas do host do Lyssxz (3002, 5434, 1027, 8027)', () => {
    const host = Object.values(services)
      .flatMap((s) => s.ports ?? [])
      .map((p) => p.match(/:\$\{\w+:-(\d+)\}:/)?.[1])
      .sort();
    expect(host).toEqual(['1027', '3002', '5434', '8027']);
  });

  it('não tem serviço s3 na F0', () => {
    expect(services.s3).toBeUndefined();
  });

  it('endurece o app: cap_drop ALL, no-new-privileges e os dois secrets do CriptEnv', () => {
    const a = app.services.app;
    expect(a.cap_drop).toEqual(['ALL']);
    expect(a.security_opt).toContain('no-new-privileges:true');
    expect(a.secrets).toEqual(['criptenv_api_key', 'criptenv_vault_password']);
  });

  it('nenhum serviço usa env_file', () => {
    for (const s of Object.values(services)) expect(s.env_file).toBeUndefined();
  });

  it('CRIPTENV_PROJECT tem como padrão o projeto lyssxz', () => {
    expect(app.services.app.environment?.CRIPTENV_PROJECT).toBe(
      '${CRIPTENV_PROJECT:-ab941cc3-6387-41ef-9552-05e677673348}',
    );
  });

  it('.dockerignore deixa fora todo .env em qualquer pasta, menos o .env.example', () => {
    const lines = readFileSync('.dockerignore', 'utf8').split('\n').map((l) => l.trim());
    expect(lines).toContain('**/.env*');
    expect(lines).toContain('!**/.env.example');
  });
});
