# 🗺️ turismo-llm

## ✨ Visão Geral

O **turismo-ai** é um sistema automatizado de auditoria e fiscalização digital desenvolvido para auxiliar órgãos públicos na gestão e monitoramento de pontos turísticos. A ferramenta resolve o problema da ineficiência e do alto custo da fiscalização manual, antecipando-se aos problemas ao transformar relatos espontâneos da internet em dados acionáveis antes mesmo de virarem denúncias formais.

**Objetivo:** Coletar, processar e categorizar automaticamente comentários de grandes plataformas turísticas utilizando Modelos de Linguagem (LLMs), permitindo que a administração pública identifique irregularidades, riscos de segurança e descumprimentos de normas de forma rápida e inteligente.

## 🔑 Funcionalidades Chave

O sistema opera com base em três pilares principais:

* **📥 Coleta Automatizada (Scraping):**
    * Monitoramento e extração de comentários de plataformas como Google Maps, TripAdvisor e Reclame Aqui.
* **🤖 Triagem Inteligente (LLM):**
    * Processamento de linguagem natural com prompts calibrados para extrair sentimentos, identificar problemas estruturais e separar desabafos de infrações reais.
* **🚨 Painel de Alertas e Gravidade:**
    * Geração de alertas automatizados categorizados pelo nível de criticidade:
        * **Conforme:** Comentários positivos ou dentro da normalidade.
        * **Segurança:** Infrações diretas à integridade física ou operacional do local.
        * **Denúncia:** Relatos formais de abusos ou problemas graves recorrentes.
        * **Crítico:** Casos com altíssima probabilidade de ilegalidade imediata.

## 🧠 Matriz de Análise da LLM (Regras de Negócio)

A inteligência artificial avalia os textos coletados com base nas seguintes diretrizes:

| Categoria | O que a LLM deve buscar no texto | Exemplo de Gatilho (Trigger) |
| :--- | :--- | :--- |
| **Conformidade** | Problemas de infraestrutura, limpeza, horários descumpridos e acessibilidade. | *"Não tinha rampa para cadeirante"*, *"Banheiros imundos"*. |
| **Suspeita de Ilegalidade** | Cobranças abusivas, venda casada, racismo, homofobia, agressão verbal/física, falta de alvará. | *"Me cobraram o dobro por ser estrangeiro"*, *"O segurança nos ameaçou"*. |
| **Falso Positivo** | Reclamações puramente subjetivas, gosto pessoal ou fatores externos (clima, etc). | *"Choveu o dia todo"*, *"Achei o picolé meio sem gosto"*. |

---

## 📊 Índice de Perigo (0 a 100)

Cada ponto turístico recebe um **índice de perigo de 0 a 100**, calculado a cada varredura a partir das reviews coletadas do Google Maps.

### 1. Pontos por alerta

A LLM lê as reviews com texto e, para cada relato de perigo, gera um alerta com um tipo. Cada tipo soma pontos conforme a gravidade:

| Tipo de perigo | Pontos |
| :--- | :---: |
| Crime grave (`CRIME_GRAVE`) | 20 |
| Furto (`FURTO`) | 20 |
| Golpe (`GOLPE`) | 15 |
| Infraestrutura perigosa (`INFRAESTRUTURA_PERIGOSA`) | 8 |
| Outro (`OUTRO`) | 5 |
| Tipo não reconhecido | 1 |

A soma dos pontos de todos os alertas do ponto é o seu **total de pontos**. Ocorrências registradas manualmente na tela de Alertas **não** entram no índice.

### 2. Fórmula

```
índice = total de pontos ÷ ((reviews + 5) × 20) × 100      (limitado a 100)
```

- **reviews**: quantidade de reviews coletadas do ponto na última varredura (com ou sem texto).
- **× 20**: o peso do perigo mais grave. Assim, **100** significaria que todas as reviews relatam um crime grave.
- **+ 5 (suavização)**: cada ponto recebe 5 reviews "neutras" a mais. Isso evita que locais com poucas avaliações dominem o ranking por causa de um único relato.
- Pontos com **menos de 5 reviews** não recebem índice e aparecem como **"Dados insuficientes"** (os alertas continuam valendo).

### 3. Exemplos

| Situação | Cálculo | Índice |
| :--- | :--- | :---: |
| 1 golpe em 6 reviews | 15 ÷ ((6 + 5) × 20) × 100 | 6,8 |
| 1 golpe em 30 reviews | 15 ÷ ((30 + 5) × 20) × 100 | 2,1 |
| 2 crimes graves + 1 infraestrutura em 12 reviews | 48 ÷ ((12 + 5) × 20) × 100 | 14,1 |
| Nenhum alerta | 0 | 0 |

### 4. Classificação de risco

| Índice | Classificação |
| :--- | :--- |
| 0 | Sem risco detectado |
| maior que 0 e menor que 10 | Risco moderado |
| 10 ou mais (≈ 1 crime grave a cada 10 reviews) | Alto risco |

### Onde fica no código

- Cálculo: `calcular_indice_perigo` e `PESOS_PERIGO` em [`backend/adapters/ai/open_ai.py`](backend/adapters/ai/open_ai.py).
- Exibição e limiar de alto risco: [`frontend/src/utils/dangerScore.ts`](frontend/src/utils/dangerScore.ts).
- Conversão de dados gravados com fórmulas antigas: [`backend/scripts/recalcular_indice_perigo.py`](backend/scripts/recalcular_indice_perigo.py) (rode sem argumentos para simular e com `--aplicar` para gravar).

---

## 🛠️ Tecnologias Utilizadas

| Categoria | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Frontend** | [React / TypeScript] | Dashboard de visualização dos alertas e relatórios de auditoria. |
| **Backend** | [Python / FastAPI ou Flask] | API para gerenciar o fluxo de dados e requisições da IA. |
| **Inteligência Artificial**| [OpenAI API] | Integração com LLM e calibração de prompts. |
| **Banco de Dados** | [PostgreSQL / Supabase] | Armazenamento dos comentários minerados, alertas gerados e autenticação de usuários. |
| **Web Scraping** | [BeautifulSoup / Selenium] | Ferramentas para extração automatizada dos dados das plataformas. |

---

## 🚀 Como Executar o Projeto Localmente

Siga os passos abaixo para configurar e rodar o projeto em sua máquina:

### Pré-requisitos

Você deve ter o seguinte software instalado:

* `Git` Ferramenta de controle de versionamento.
* `Node.js` (Para o ambiente do painel/frontend).
* `Python 3.10+` (Para os scripts de IA, scraping e backend).
* Banco de dados configurado localmente.

### 1. Clonagem e Navegação

```bash
git clone https://github.com/igorBrenno/turismo-ai-llm.git

cd frontend
```



### 4. Instalando bibliotecas e extenções do front

```bash
npm install
```

### 3.  Rodando o front-end

```bash
npm run dev
```

## Em outro cmd
### Backend

### 1. entra no arquivo backend

```bash
cd backend
```

### 2. cria ambiente virtual

```bash
python -m venv venv
```


### 3. entra no ambiente virtual

```bash
venv/script/activate
```
### 4. Instalar os requirimentos

```bash
pip install -r requirements.txt
```

### 5. iniciar o servidor FastApi

```bash
uvicorn main:app --reload
```