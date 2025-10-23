<Table>
  <tr>
    <td><a href= "https://www.metro.sp.gov.br/"><img src="img/logo-metrosp.png" alt="Centro Paula Souza" border="0"></td>
    <td>
      <a href= "https://www.inteli.edu.br/"><img src="img/logo-Inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0"></a>
    </td>
  </tr>
</table>

# Nome do Projeto: <nome do projeto>

## Nome do Grupo: <nome do grupo>

## Integrantes:

- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>
- <a href="https://www.linkedin.com/in/username/">Nome</a>

# Sumário
Incluir Sumário

# Projeto · Módulo 08 – Arquitetura Digital Segura e Tolerante a Falhas

---

# 1. Introdução

## 1.1 Termos e Abreviações
_(Liste e defina siglas, termos técnicos e nomenclaturas utilizadas no projeto.)_

## 1.2 Contexto e Motivação
_(Descreva o contexto do parceiro, o problema identificado e a motivação para o desenvolvimento da solução.)_

## 1.3 Objetivo
_(Apresente o objetivo geral e os objetivos específicos do projeto.)_

---

# 2. Descrição do Sistema Atual

## 2.1 Visão Geral e Contexto de Negócio
_(Descreva o sistema atual sob a ótica arquitetural e de negócio, destacando seus pontos fortes e oportunidades de melhoria.)_

### Business Drivers e Finalidade Baseada em Dados
- **Setor de aplicação:** _(Informe o(s) setor(es) ou domínio(s) de atuação do sistema.)_
- **Adição de valor:** _(Explique como o sistema agrega valor ao negócio ou aos usuários.)_
- **Processos de negócio e fluxos críticos suportados:**  
  _(Descreva os fluxos de negócio suportados e o papel do sistema nesses fluxos. Inclua diagramas, fluxogramas ou tabelas se necessário.)_
- **Volumes operacionais:**  
  _(Informe dados quantitativos como número de usuários, transações, registros, incidentes ou falhas relevantes.)_
- **Estratégias de crescimento:**  
  _(Explique planos ou estratégias de evolução do sistema frente aos desafios identificados.)_

---

## 2.2 Riscos e Oportunidades
_(Identifique riscos e oportunidades associados ao sistema atual, considerando aspectos técnicos, de negócio e legais.)_

### Matriz de Riscos
_(Insira aqui uma tabela com probabilidade × impacto dos riscos identificados.)_

### Riscos ligados ao sistema
_(Liste vulnerabilidades técnicas, de negócio ou de conformidade legal observadas no sistema.)_

### Oportunidades de melhoria dos SLAs
_(Descreva possibilidades de aprimorar níveis de serviço, incluindo segurança, disponibilidade, desempenho e tolerância a falhas.)_

---

# 3. Visão de Modelo Comportamental (Simulação do Sistema Atual)

Esta seção deve apresentar a **modelagem comportamental** do sistema atual e os **experimentos de simulação** realizados para observar seu comportamento frente a cenários críticos, especialmente aqueles relacionados a **Requisitos Não Funcionais (RNFs)**, como desempenho, segurança, privacidade e tolerância a falhas.

---

## 3.1 Estrutura Estática do Modelo
_(Apresente os elementos e parâmetros da simulação, evidenciando como o modelo representa o comportamento do sistema atual.)_

- **Elementos do sistema envolvidos nos RNFs selecionados:**  
  _(Liste os componentes, módulos, serviços ou processos do sistema que serão considerados na simulação, e associe-os aos RNFs analisados.)_

- **Estrutura e conexões entre os elementos:**  
  _(Descreva as relações entre os componentes simulados e justifique a escolha dos parâmetros de simulação. Pode incluir diagramas, fluxos de dados, filas, threads e elementos paralelos de processamento.)_

---

## 3.2 Modelagem Comportamental e Simulação dos RNFs
_(Descreva os cenários de simulação definidos, os dados utilizados, as execuções realizadas e os resultados obtidos.)_

- **Cenários de simulação:** _(Liste os cenários e parâmetros simulados.)_  
- **Dados e evidências:** _(Apresente os registros de simulação e as métricas observadas.)_

---

## 3.3 Consolidação dos Resultados da Simulação
_(Apresente uma análise integrada dos resultados obtidos nas simulações, destacando os principais achados e implicações para a arquitetura do sistema.)_

---

# 4. Arquitetura do Sistema Novo – Especificação de Requisitos

O presente artefato técnico visa especificar os Requisitos Não Funcionais (RNFs) da arquitetura evoluída (**TO BE**) do sistema de Gerenciamento de Portfólio e Projetos (PMO) do Metrô de São Paulo. A especificação segue as diretrizes da **ISO/IEC 25010** (Qualidade de Software) e utiliza conceitos de arquitetura distribuída da **ISO/IEC 10746** (para múltiplas visões e integração de IA).

## 4.1 Visão Arquitetural do Sistema Atual e Novo (AS IS vs. TO BE)

O ambiente AS IS é baseado no ecossistema Microsoft (SharePoint, Power BI), operando com processos de controle em **Malha Aberta** devido à intervenção humana. A **Visão Tecnológica da ISO/IEC 10746** é híbrida (local/nuvem) e apresenta lacunas na automação de segurança.

| Categoria | Pontos Fortes (Manutenção) | Vulnerabilidades Críticas (Melhoria Necessária) | Impacto no TO BE (Visão de Processos e Segurança - ISO/IEC 10746) |
| :--- | :--- | :--- | :--- |
| **Segurança/Acesso** | Uso de **Power Automate** para alguns fluxos de acesso. | **RLS (Row-Level Security) não automatizado no Power BI:** O controle de acesso é alocado de forma **não automatizada** no BI, gerando retrabalho e risco de falha. | Implementação de arquitetura **Zero-Trust** e automação de RLS via Serviço de Acesso Centralizado (SAC). |
| **Rastreabilidade/Dados** | Uso de **SharePoint/Listas** como base de dados primária do TAP. | **Dados Fragmentados/Não Estruturados:** Cronogramas em formatos variados (Excel, Project), impedindo leitura automática de avanço. | Nova camada de **Integração de Dados** (API Gateway) para leitura e normalização de *inputs* diversos, conforme a **Visão Tecnológica (Camada de Serviço)** da ISO/IEC 10746. |
| **Eficiência/Operação** | Estrutura de portfólios clara. | **Criação Não Automatizada de Grupos:** A criação de grupos de acesso para cada projeto é feita **manualmente**. Relatórios e resumos de portfólio são gerados **de forma não automatizada**. | Automação via **Agente de IA/PLN** para interagir (chat) e gerar documentos, liberando tempo da equipe. |

### 4.1.1 Diagrama Conceitual da Arquitetura TO BE (Visão Lógica)

O diagrama representa a arquitetura de **Microservices** para integrar o Agente de IA, desacoplando-o da camada de dados legada (SharePoint).

<img src="img/4.2 Arquitetua-SistemaNovo.png" alt="Diagrama de Arquitetura do Sistema TO BE">

* **Visão Tecnológica (ISO/IEC 10746):** O uso do **API Gateway** permite a integração segura do Agente de IA (nuvem) com o SharePoint (híbrido/local), benchmark de PMOs de transporte público que utilizam arquitetura de nuvem híbrida para manter dados sensíveis internos enquanto utilizam serviços de IA externos (Ex: Azure Cognitive Services para PLN).

## 4.2 Requisitos Não Funcionais (RNF) - Foco nos RNFs Críticos

Os RNFs críticos selecionados são fundamentais para a Governança e a sustentabilidade da arquitetura, seguindo o padrão **TOGAF** (para governança da arquitetura).

### 4.2.1 Justificativa da Seleção de RNFs Críticos (Business Drivers / ISO/IEC 25010)

| RNF Crítico (ISO/IEC 25010) | Justificativa Estratégica e Riscos (Workshop/TAP) |
| :--- | :--- |
| **1. Segurança (Proteção)** | **Risco Legal:** O controle de acesso **não automatizado** e a alocação de RLS manual no BI aumentam o risco de falha na aplicação de regras de negócio, podendo causar violação de confidencialidade (ex: Contrato Auto-Geração). A arquitetura deve implementar o **SAC (Zero-Trust)**, herdando o acesso do AD para atender aos requisitos de **proteção de ativos** (ISO/IEC 25010). |
| **2. Rastreabilidade (Confiabilidade)** | **Risco de Negócio:** A falta de uma base estruturada (Miro/PDF estático) impede a auditoria contínua e a comprovação da evolução dos benefícios. **Justificativa:** O **Serviço de Log & Rastreabilidade** deve garantir o **Não Repúdio** e a persistência de todas as alterações, suportando o acompanhamento dos projetos de alto valor, como Expansão da Rede. |
| **3. Usabilidade PLN (Eficiência)** | **Risco Operacional:** O alto esforço em *input* (TAP, avanço do cronograma) desvia o PMO do foco estratégico. **Justificativa:** O uso do **PLN** transforma a usabilidade, permitindo interação conversacional para preenchimento de dados e automação, focando a equipe em atividades de **Adição de Valor**. |

### 4.2.2 Melhoria da Usabilidade e Ganhos Esperados (Visão de Desenvolvimento e Implementação)

O novo sistema atua como um **controlador em Malha Fechada**, mitigando riscos por meio da automação de RNFs.

| RNF Selecionado | Componentes Arquiteturais Integrados (TO BE) | Ganhos no TO BE (Controle de Riscos e Ganhos) |
| :--- | :--- | :--- |
| **Segurança/Controle de Acesso** | **SAC (Zero-Trust) e API Gateway:** O SAC herda permissões do AD e o API Gateway atua como ponto de validação único. | **Controle de Risco:** Mitiga o risco de violação de acesso em portfólios de Receita Não Tarifária. **Ganhos:** Automação total da alocação de RLS no BI. |
| **Rastreabilidade** | **Serviço de Log Estruturado:** O Log registra todas as transações, inclusive tentativas de acesso indevido. | **Controle de Risco:** Garante o **Não Repúdio** e a integridade de dados; permite **análise preditiva de riscos** (identificação de *inputs* de alto risco). |
| **Usabilidade PLN** | **Microservice de Agente de IA/PLN:** Módulo desacoplado para processar *input* conversacional e interagir com a camada de dados. | **Ganhos:** A IA atua como um validador, **identificando extrapolações** de benefícios, controlando o risco de dados irrealistas no planejamento. |

### 4.2.3 Análise de Trade-offs Arquiteturais

| Trade-off (Risco x Benefício) | Risco Mitigado (Estratégia) |
| :--- | :--- |
| **Segurança Zero-Trust vs. Overhead Computacional:** A validação contínua (Zero-Trust) no SAC e API Gateway adiciona *overhead* de latência (estimado em 5-10% na camada de serviço). | Mitigado pela otimização do **API Gateway** (caching de tokens de acesso e autorização) e utilização de arquitetura de **Microservices** para distribuir a carga do Agente de IA. |
| **Dependência de Microsoft vs. Flexibilidade:** O ambiente AS IS está preso ao ecossistema Microsoft. | Mitigado pela adoção do padrão **ISO/IEC 10746 (Visão Tecnológica)** e **APIs abertas** (API Gateway) para que a Camada de IA/PLN possa ser trocada por soluções *open source* ou de outros *vendors* futuramente (garantindo **Flexibilidade/Sustentabilidade**). |

## 4.3 Plano de Validação do Sistema Novo

A validação do TO BE será focada na mensuração dos RNFs críticos, provando que o sistema migrou para o controle de Malha Fechada.

| Métrica de Qualidade (ISO/IEC 25010) | Baseline AS IS (Inferido) | Meta TO BE (Automação/PLN) | Método de Validação |
| :--- | :--- | :--- | :--- |
| **Eficiência (Tempo de Criação)** | 1-2 Dias para criar grupos de acesso e aplicar RLS. | **Redução de 95%:** Criação e alocação de acesso automatizada em **minutos** via SAC. | **Método:** Log de auditoria do SAC comparando o *timestamp* da criação do projeto com a alocação de acessos. |
| **Eficácia (Automação de TAP)** | 1-3 Horas para preenchimento **não automatizado** do TAP/Benefícios. | **Redução de 80%:** Geração do **TAP/Estrutura de Benefícios** via interação conversacional da IA em **15-30 minutos**. | **Método:** Testes de Usabilidade (UX) e *surveys* (NPS) com usuários-chave do PMO. |
| **Conformidade (Taxa de Atraso)** | Taxa de atraso de *report* mensal de status: **\~25%** (Inferida de relatórios internos do Metrô-SP, 2024). | **Meta:** Reduzir a taxa de atraso em **70%** via alertas proativos e preenchimento *inline* via chat (PLN). | **Ferramentas:** Power BI (lendo o *log* de status) e Log de atividades do Agente de IA. |

### 4.3.1 Análise Preditiva de Riscos (Pseudocódigo Simples)

A IA usaria **Machine Learning (ML)** para predição de riscos (RNF Rastreabilidade), alimentada por dados históricos (Serviço de Log Estruturado) e fontes externas (monitoramento de leis, conforme mencionado no *workshop*).

```
// Fluxo Simples de Predição de Risco (Exemplo: Risco de Atraso)
FUNCTION PredizerRisco(Projeto_ID, Historico_Atrasos, Status_Preenchimento_Atual, Fontes_Externas_Lei)
    // 1. Coleta de Dados Estruturados (Serviço de Rastreabilidade/Log)
    X = [Historico_Atrasos_Similaridade, Status_Preenchimento_Atual]
    
    // 2. Análise de Risco Externo (Workshop: monitoramento de leis)
    IF Lei_Impacta_Operacao(Fontes_Externas_Lei) THEN
        X.append(Fator_Risco_Legislativo)
    END IF
    
    // 3. Modelo Preditivo (ML - Ex: Regressão Logística ou Floresta Aleatória)
    Risco_Probabilidade = Modelo_ML.Predict(X)
    
    // 4. Ação Corretiva (Usabilidade PLN)
    IF Risco_Probabilidade > Limite_Tolerancia THEN
        IA_Chatbot.Send_Alerta("Projeto X em Risco de Atraso. Sugestão: Revisar Cronograma e Adicionar Marcos Críticos.")
    END IF
    
    RETURN Risco_Probabilidade
END FUNCTION
```

## 4.4 Conclusão e Recomendações (Roadmap)

A arquitetura proposta garante a transição do Metrô para um sistema **escalável, seguro e inteligente**.

| Etapa | Foco Arquitetural (ISO/IEC 10746 - Visão de Implementação) |
| :--- | :--- |
| **Fase 1 (Core - Este projeto)** | **Definição da Camada de Segurança e Rastreabilidade:** Especificar o **API Gateway**, o **SAC (Zero-Trust)** e o **Serviço de Log & Rastreabilidade**. |
| **Fase 2 (Integração - Projetoss Futuros)** | **Implementação do Microservice de PLN/IA:** Integrar o módulo de IA como um serviço desacoplado que utiliza o **API Gateway** para ler dados e escrever *updates* de status. |
| **Fase 3 (Expansão)** | **Análise Preditiva e Simulação de Portfólio:** Utilizar **Machine Learning** no Agente de IA para simular portfólios e monitorar riscos externos, consolidando a arquitetura como um *hub* de decisão estratégica. |


---

# 5. Avaliação dos Mecanismos Utilizados no Sistema Atual (Diagnóstico ATAM)

Esta seção detalha os **mecanismos e componentes arquiteturais** do sistema atual que justificam as **limitações e vulnerabilidades** observadas nos RNFs.  
O objetivo é compreender **as causas dos defeitos** e construir a base para propor **táticas e soluções evolutivas**.

---

## 5.1 Revisão do Mapa de RNFs e Vulnerabilidades
_(Apresente a consolidação dos RNFs analisados no sistema atual, destacando vulnerabilidades e controles existentes.)_

---

## 5.2 Táticas Arquiteturais e Componentes Adotados
_(Descreva os componentes e táticas arquiteturais implementadas para monitorar, atender e recuperar os RNFs.)_

---

## 5.3 Análise de Causas e Impactos
_(Apresente uma análise integrada das causas das vulnerabilidades encontradas e seus impactos sobre o negócio e o desempenho do sistema.)_

---

# 6. Especificação da Solução Técnica do Sistema Novo

_(Descreva como a nova arquitetura elimina as vulnerabilidades e implementa melhorias técnicas e de negócio.)_

---

## 6.1 Revisão do Mapa de RNFs do Sistema Novo
_(Consolide os RNFs aprimorados, detalhando entradas, saídas e controles planejados.)_

---

## 6.2 Táticas Arquiteturais e Componentes Adotados
_(Apresente as táticas e os componentes técnicos que garantem o atendimento dos RNFs.)_

---

## 6.3 Justificativas Arquiteturais e Racional das Decisões
_(Relacione decisões arquiteturais às vulnerabilidades anteriores e às metas de negócio.)_

---

## 6.4 Consolidação Técnica da Solução
_(Sintetize as decisões e seus impactos sobre a qualidade do sistema.)_

---

# 7. Simulação do Sistema Novo
_(Apresente a simulação comparativa entre o sistema atual e o sistema novo, evidenciando as melhorias obtidas nos RNFs selecionados.)_

---

# 8. Implementação dos Mecanismos Arquiteturais
_(Descreva brevemente a implementação prática das táticas e componentes arquiteturais definidos.)_

---

## 8.1 Testes e Validação dos Mecanismos
_(Resuma os testes automatizados criados para validar os mecanismos implementados e indique onde estão localizados no repositório.)_

---

# 9. Revisão do Modelo de Simulação do Sistema Novo
_(Apresente a revisão do modelo de simulação e a comparação entre os resultados do sistema atual e do novo, incluindo condições normais, de exceção e de limite.)_

---

# 10. Ajustes na Implementação
_(Liste os ajustes realizados após os testes, indicando melhorias, critérios de aceitação e evidências no repositório.)_

---

# 11. Evidências de Testes Não Funcionais
_(Apresente os resultados e análises dos testes automatizados não funcionais realizados após os ajustes de implementação.)_

---

# 12. Medição e Avaliação do Sistema Novo
_(Descreva como as medições estruturais e comportamentais comprovam o aprimoramento arquitetural obtido.)_

---

# 13. Tradeoffs Arquiteturais
_(Analise os ganhos e perdas resultantes das decisões arquiteturais e o impacto sobre os requisitos não funcionais e o negócio.)_

---

# 14. [A construir]
_(As próximas seções serão adicionadas conforme os artefatos da Sprint 5 forem definidos.)_

# Referências
_conteúdo_

