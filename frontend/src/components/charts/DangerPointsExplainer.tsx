import { ShieldAlert } from 'lucide-react';

export default function DangerPointsExplainer() {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 shadow-sm flex items-start gap-3">
      <ShieldAlert className="w-5 h-5 shrink-0 text-[#ba1a1a] mt-0.5" />
      <p className="text-sm text-[#505f76] max-w-3xl">
        <strong className="text-[#041627]">Índice de perigo (0 a 100):</strong> cada relato de perigo encontrado pela IA
        soma pontos conforme a gravidade (crimes pesam mais que problemas leves). O índice compara esses pontos com o
        máximo possível para o número de reviews do local: 100 significaria que todas as reviews relatam crime grave.
        Locais com poucas reviews são suavizados, para que um único relato não domine o ranking.
      </p>
    </section>
  );
}
