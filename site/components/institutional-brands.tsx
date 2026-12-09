import { useId } from 'react';

// Janelas da régua original: os pixels e as proporções das marcas são preservados.
const source = '/images/angicos/regua-logos-transparente.png';
const brands = {
  mec: { name: 'Ministério da Educação', viewBox: '10110 477 2287 746' },
  governo: { name: 'Governo do Brasil — Do lado do povo brasileiro', viewBox: '12729 56 3364 1558' },
  memorial: { name: 'Memorial Paulo Freire', viewBox: '204 185 1303 1348' },
  rn: { name: 'Governo do Rio Grande do Norte — SEEC', viewBox: '2076 420 1689 990' },
  angicos: { name: 'Secretaria Municipal de Educação de Angicos', viewBox: '4317 345 1399 1140' },
  ufersa: { name: 'Universidade Federal Rural do Semi-Árido — UFERSA', viewBox: '6286 410 2870 946' },
};

function Brand({ id }: { id: keyof typeof brands }) {
  const brand = brands[id];
  const clipId = `brand-${useId().replaceAll(':', '')}`;
  const [x, y, width, height] = brand.viewBox.split(' ').map(Number);
  return <svg className="institutional-logo" viewBox={brand.viewBox} role="img" aria-label={brand.name} preserveAspectRatio="xMidYMid meet"><defs><clipPath id={clipId} clipPathUnits="userSpaceOnUse"><rect x={x} y={y} width={width} height={height} /></clipPath></defs><image href={source} width="16201" height="1826" clipPath={`url(#${clipId})`} /></svg>;
}

export default function InstitutionalBrands() {
  return <div className="footer-institutions">
    <div className="federal-brands" role="group" aria-label="Ministério da Educação e Governo do Brasil">
      <div className="federal-brand"><Brand id="mec" /></div>
      <div className="federal-brand"><Brand id="governo" /></div>
    </div>
    <div className="footer-partners"><p className="partner-label">Demais instituições</p><div className="partner-brands" role="list" aria-label="Demais instituições do Seminário">
      {(['memorial', 'rn', 'angicos', 'ufersa'] as const).map(id => <div className="partner-brand" key={id} role="listitem"><Brand id={id} /></div>)}
    </div></div>
  </div>;
}
