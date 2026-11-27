// Avatar gerado a partir do endereço da carteira, no estilo "carimbo" do Elo.
// O mesmo endereço gera sempre o mesmo desenho; endereços diferentes geram desenhos diferentes.
// (O MetaMask não compartilha nome nem foto da conta com sites, então o endereço é o que temos.)

const INKS = ["#B03A22", "#1B1A17", "#2F5D3A", "#8A5A00"]; // carimbo, tinta, sucesso, atenção

// Lê o endereço como uma sequência de números de 0 a 255.
function bytesOf(address: string) {
  const hex = address.toLowerCase().replace(/^0x/, "").padEnd(40, "0");
  return Array.from({ length: 20 }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16));
}

export default function AddressAvatar({ address, size = 28 }: { address: string; size?: number }) {
  const b = bytesOf(address);

  const main = INKS[b[0] % INKS.length];
  const accent = INKS[(b[0] + 1 + (b[1] % (INKS.length - 1))) % INKS.length]; // sempre diferente da principal
  const rings = 1 + (b[2] % 3); // 1 a 3 anéis internos
  const rotation = Math.round((b[3] / 255) * 360);
  const dashedOuter = b[4] % 2 === 1;
  const markAngle = (b[5] / 255) * Math.PI * 2;
  const hasChord = b[6] % 3 !== 0;
  const fillCenter = b[7] % 2 === 0;

  // Posição da marca quadrada sobre o anel externo.
  const markX = 20 + Math.cos(markAngle) * 15;
  const markY = 20 + Math.sin(markAngle) * 15;

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="flex-none">
      <circle cx="20" cy="20" r="19" fill="#FBF8F0" />
      <circle
        cx="20"
        cy="20"
        r="17"
        fill="none"
        stroke={main}
        strokeWidth="2.5"
        strokeDasharray={dashedOuter ? "4 2.5" : undefined}
      />
      {Array.from({ length: rings }, (_, i) => (
        <circle key={i} cx="20" cy="20" r={12 - i * 4} fill="none" stroke={i % 2 ? accent : main} strokeWidth="2" />
      ))}
      {fillCenter && <circle cx="20" cy="20" r="2.2" fill={accent} />}
      {hasChord && (
        <line
          x1="20"
          y1="4"
          x2="20"
          y2="36"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${rotation} 20 20)`}
        />
      )}
      <rect x={markX - 2.5} y={markY - 2.5} width="5" height="5" fill={accent} transform={`rotate(45 ${markX} ${markY})`} />
    </svg>
  );
}
