import { createHash } from 'node:crypto';

export function emailMessageId(protocol, version, domain) {
  const hash = createHash('sha256').update(protocol + '/' + version).digest('hex');
  return `<angicos.${hash}@${domain}>`;
}
