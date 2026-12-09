import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function createSmtpTransport({ host, port, tls, caFile, python, localHostname }) {
  return payload => new Promise((resolve, reject) => {
    const child = spawn(python, [fileURLToPath(new URL('./mec-smtp.py', import.meta.url))], { stdio: ['pipe', 'pipe', 'pipe'] });
    let output = '';
    const timer = setTimeout(() => { child.kill(); reject(new Error('Tempo limite no SMTP. Confira o relay antes de reiniciar o envio.')); }, 45000);
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.resume();
    child.stdin.on('error', () => {});
    child.on('error', () => { clearTimeout(timer); reject(new Error('Não foi possível iniciar Python 3.')); });
    child.on('close', code => {
      clearTimeout(timer);
      let result;
      try { result = JSON.parse(output); } catch { reject(new Error('Resposta inesperada do transporte SMTP.')); return; }
      if (code !== 0 || result.ok !== true) reject(new Error(`Relay não confirmou a operação (${result.kind || 'erro'}${result.code ? ', código ' + result.code : ''})${result.message ? ': ' + result.message : '.'}`));
      else resolve(result);
    });
    child.stdin.end(JSON.stringify({ host, port, tls, caFile, localHostname, ...payload }));
  });
}
