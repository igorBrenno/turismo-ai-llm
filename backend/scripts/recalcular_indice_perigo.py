"""Recalcula o danger_score gravado de todos os pontos para a escala 0–100 com suavização.

Os pontos foram analisados em épocas com fórmulas diferentes; o script desfaz a fórmula de cada época
(ver pontos_brutos) e aplica calcular_indice_perigo. Pontos já convertidos são ignorados.

Uso (a partir de backend/):
    python -m scripts.recalcular_indice_perigo            # simulação: só mostra o que mudaria
    python -m scripts.recalcular_indice_perigo --aplicar  # grava; o valor anterior fica em danger_score_escala_antiga
"""
import os
import sys
from datetime import datetime, timezone

from dotenv import load_dotenv

load_dotenv(".env.local" if os.path.exists(".env.local") else ".env")

from config.firebase import init_firebase  # noqa: E402
from adapters.ai.open_ai import PESOS_PERIGO, calcular_indice_perigo  # noqa: E402
from firebase_admin import firestore  # noqa: E402

PESO_MAXIMO = max(PESOS_PERIGO.values())

# Varreduras a partir deste dia gravaram pontos / reviews × 100; as anteriores gravaram a soma bruta dos pontos.
# (A coleção de alertas não serve de fonte: acumula alertas de varreduras antigas.)
INICIO_FORMULA_POR_100_REVIEWS = datetime(2026, 12, 31, tzinfo=timezone.utc)


def pontos_brutos(spot: dict) -> float | None:
    """Soma dos pontos dos alertas da última varredura do ponto, desfazendo a fórmula com que foi gravado."""
    score, total, varredura = spot.get("danger_score"), spot.get("total_reviews"), spot.get("ultima_varredura")
    if score is None:
        return None
    if varredura and varredura >= INICIO_FORMULA_POR_100_REVIEWS:
        spot["_formula_atual"] = True
        return round(score * total / 100, 6) if total else None
    return float(score)


def main(aplicar: bool):
    init_firebase()
    db = firestore.client()

    for cidade in db.collection("deep_analysis_status").list_documents():
        nome_cidade = (cidade.get().to_dict() or {}).get("city_name", cidade.id)

        mudancas, suspeitos = [], []
        for spot in cidade.collection("spots").stream():
            s = spot.to_dict()
            if s.get("danger_score_escala_antiga", "ausente") != "ausente":
                continue  # já convertido por uma execução anterior
            total = s.get("total_reviews")
            pontos = pontos_brutos(s)
            if pontos is not None and not s.get("_formula_atual") and pontos != int(pontos):
                suspeitos.append(s.get("nome"))
            novo = calcular_indice_perigo(pontos, total, PESO_MAXIMO) if total and pontos is not None else None
            mudancas.append((spot.reference, s.get("nome"), s.get("danger_score"), novo, total))
        if suspeitos:
            print(f"   ATENÇÃO: {len(suspeitos)} valores antigos não inteiros (fórmula desconhecida): {suspeitos[:5]}")

        com_indice = [m for m in mudancas if m[3] is not None]
        print(f"\n{nome_cidade}: {len(mudancas)} pontos | {len(com_indice)} com índice | "
              f"máx {max((m[3] for m in com_indice), default=0):.1f}")
        for _, nome, antigo, novo, total in sorted(com_indice, key=lambda m: -m[3])[:5]:
            print(f"   {antigo!s:>8} -> {novo:5.1f} | {total:>2} reviews | {nome}")

        if aplicar:
            batch, n = db.batch(), 0
            for ref, _, antigo, novo, _ in mudancas:
                batch.update(ref, {"danger_score": novo, "danger_score_escala_antiga": antigo})
                n += 1
                if n % 400 == 0:
                    batch.commit()
                    batch = db.batch()
            batch.commit()
            print(f"   gravado: {n} pontos")

    if not aplicar:
        print("\nSimulação: nada foi gravado. Rode com --aplicar para gravar.")


if __name__ == "__main__":
    main(aplicar="--aplicar" in sys.argv)
