<Table>
  <tr>
    <td><a href= "https://www.metro.sp.gov.br/"><img src="img/logo-metrosp.png" alt="Centro Paula Souza" border="0"></td>
    <td>
      <a href= "https://www.inteli.edu.br/"><img src="img/logo-Inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0"></a>
    </td>
  </tr>
</table>

# Nome do Projeto: Estação da Luz

## Nome do Grupo: Estação da Luz

## Integrantes:

- <a href="https://www.linkedin.com/in/felipefmsimao/">Felipe Simão</a>
- <a href="https://www.linkedin.com/in/larissa-temoteo/">Larissa Temoteo</a>
- <a href="https://www.linkedin.com/in/rodrigo-lee">Rodrigo Lee</a>
- <a href="https://www.linkedin.com/in/ryan-botelho-gartlan/">Ryan Gartlan</a>
- <a href="https://www.linkedin.com/in/tainacortez/">Tainá Cortez</a>
- <a href="https://www.linkedin.com/in/thiagogomesalmeida/">Thiago Gomes</a>
- <a href="https://www.linkedin.com/in/thiagovolcati/">Thiago Volcati</a>
- <a href="https://www.linkedin.com/in/yasmin-minario/">Yasmin Minário</a>

# Sumário

* [1. Introdução](#1-introdução)
  * [1.1 Termos e Abreviações](#11-termos-e-abreviações)
  * [1.2 Objetivo do Documento](#12-objetivo-do-documento)
* [2. Entendimento do Projeto e do Negócio](#2-entendimento-do-projeto-e-do-negócio)
  * [2.1 Contexto da Indústria do Parceiro](#21-contexto-da-indústria-do-parceiro)
  * [2.2 Problema](#22-problema)
  * [2.3 Visão do Projeto e do Produto](#23-visão-do-projeto-e-do-produto)
  * [2.4 Personas e Jornada do Usuário](#24-personas-e-jornada-do-usuário)
  * [2.5 Modelagem do Fluxo de Negócio](#25-modelagem-do-fluxo-de-negócio)
    * [2.5.1 Fluxo de Negócio do Processo Atual (AS-IS)](#251-fluxo-de-negócio-do-processo-atual-as-is)
  * [2.6 Matriz de Risco do Projeto](#26-matriz-de-risco-do-projeto)
  * [2.7 Matriz SWOT](#27-matriz-swot)
  * [2.8 Ideação](#28-ideação)
  * [2.9 Definição da Estratégia de Entrega para as Sprints 3, 4 e 5](#29-definição-da-estratégia-de-entrega-para-as-sprints-3-4-e-5)
  * [2.10 Canvas do Projeto](#210-canvas-do-projeto)
  * [2.11 Business Drivers](#211-business-drivers)
* [3. Requisitos do Projeto](#3-requisitos-do-projeto)
  * [3.1 Requisitos Funcionais (RFs)](#31-requisitos-funcionais-rfs)
  * [3.2 Requisitos Não Funcionais (RNFs)](#32-requisitos-não-funcionais-rnfs)
  * [3.3 Correlação RFs e RNFs](#33-correlação-rfs-e-rnfs)
  * [3.4 Casos de Uso](#34-casos-de-uso)
  * [3.5 Casos de Uso x Requisitos Funcionais](#35-casos-de-uso-x-requisitos-funcionais)
* [4. Modelagem de Dados](#4-modelagem-de-dados)
  * [4.1 Modelo Conceitual de Dados](#41-modelo-conceitual-de-dados)
  * [4.2 Modelo Lógico de Dados](#42-modelo-lógico-de-dados)
  * [4.3 Modelo Físico de Dados](#43-modelo-físico-de-dados)
* [5. Solução Técnica (Design)](#5-solução-técnica-design)
  * [5.1 Diagrama de Classes](#51-diagrama-de-classes)
  * [5.2 Diagrama de Componentes da UML](#52-diagrama-de-componentes-da-uml)
  * [5.3 Diagramas de Sequência da UML](#53-diagramas-de-sequência-da-uml)
* [6. Mapeamento Técnico de Infraestrutura e Implantação](#6-mapeamento-técnico-de-infraestrutura-e-implantação)
  * [6.1 Justificativa das Escolhas de Implantação](#61-justificativa-das-escolhas-de-implantação)
* [7. Projeto Visual da Solução](#7-projeto-visual-da-solução)
  * [7.1 e 7.2 Do Wireframe ao Mockup: A Evolução Visual](#71-e-72-do-wireframe-ao-mockup-a-evolução-visual)
  * [7.3 Guia Visual (Style Guide)](#73-guia-visual-style-guide)
* [8. Desenvolvimento do Projeto](#8-desenvolvimento-do-projeto)
  * [8.1 API de Áudio](#81-api-de-áudio)
  * [8.2 Algoritmo de NLP Utilizado e sua Implementação](#82-algoritmo-de-nlp-utilizado-e-sua-implementação)
  * [8.3 Desenvolvimento de Features](#83-desenvolvimento-de-features)
    * [8.3.1 Sprint 3](#831-sprint-3)
  * [8.4 Documentações automáticas](#84-documentações-automáticas)
* [9. Planejamento e Execução de Testes](#9-planejamento-e-execução-de-testes)
  * [9.1 Testes Funcionais](#91-testes-funcionais)
    * [9.1.1 Planejamento](#911-planejamento)
    * [9.1.2 Resultados](#912-resultados)
  * [9.2 Testes de RNFs](#92-testes-de-rnfs)
    * [9.2.1 Planejamento](#921-planejamento)
    * [9.2.2 Resultados](#922-resultados)
  * [9.3 Testes de Usabilidade](#93-testes-de-usabilidade)
    * [9.3.1 Planejamento](#931-planejamento)
    * [9.3.2 Resultados](#932-resultados)
  * [9.4 Testes Unitários](#94-testes-unitários)
  * [9.5 Testes de Integração](#95-testes-de-integração)
* [10. Procedimentos de Implantação](#10-procedimentos-de-implantação)
  * [10.1 Implantação e Configuração do Banco de Dados](#101-implantação-e-configuração-do-banco-de-dados)
  * [10.2 Implantação do Protótipo para uso por equipe de desenvolvimento](#102-implantação-do-protótipo-para-uso-por-equipe-de-desenvolvimento)
* [11. Orçamento e Caixa](#11-orçamento-e-caixa)
* [Referências](#referências)


# Projeto · Módulo 08 – Arquitetura Digital Segura e Tolerante a Falhas

---

# 1. Introdução

&emsp;Este documento consolida o escopo, governança e entregáveis do projeto Estação da Luz — uma proposta de arquitetura digital segura, flexível e tolerante a falhas para o PMO do Metrô. Serve como guia para planejamento arquitetural, critérios de aceitação, responsabilidades e roadmap de implementação do MVP.

## 1.1 Termos e Abreviações

* **PMO** — Project Management Office: escritório de gestão de projetos responsável pela governança do portfólio.
* **MVP** — Minimum Viable Product (Produto Mínimo Viável): entrega mínima que valida hipóteses de valor.
* **PoC** — Proof of Concept (Prova de Conceito): experimento técnico de curta duração para validar viabilidade.
* **SLA** — Service Level Agreement: acordo de nível de serviço entre provedor e cliente.
* **RTO** — Recovery Time Objective: tempo máximo aceitável para recuperação após falha.
* **RPO** — Recovery Point Objective: quantidade máxima de dados aceitável a perder após falha.
* **API** — Application Programming Interface: interface de integração entre sistemas.
* **RBAC** — Role-Based Access Control: controle de acesso baseado em papéis.
* **ABAC** — Attribute-Based Access Control: controle de acesso baseado em atributos/contexto.
* **IA** — Inteligência Artificial: técnicas de aprendizado e automação inteligente.
* **PEP / PDP** — Policy Enforcement Point / Policy Decision Point: componentes de autorização baseada em políticas.
* **SharePoint / MIRO / Power BI / Power Automate** — plataformas e ferramentas citadas no escopo do projeto (gestão documental, colaboração visual, relatórios e automação de fluxos).


## 1.2 Contexto e Motivação

&emsp;O parceiro, representado pelo PMO do Metrô de São Paulo, mantém um conjunto consolidado de práticas e plataformas (ex.: SharePoint, Power Automate, Power BI, MIRO) para gestão de portfólio, mas ainda depende de processos manuais e esforços repetitivos para manter a qualidade e a atualidade dos dados. A necessidade de reduzir retrabalho, aumentar a confiabilidade das informações e permitir a integração controlada de capacidades inteligentes motivou a proposta de especificação arquitetural. O projeto visa criar uma base arquitetural que torne possível a automação inteligente futura, preservando segurança, rastreabilidade e disponibilidade exigidas pelo parceiro.

## 1.3 Objetivo

&emsp;**Objetivo Geral:** especificar uma arquitetura digital segura, flexível e tolerante a falhas que suporte a evolução da plataforma de gestão de portfólio do Metrô, permitindo integrações controladas com agentes de automação inteligente.

**Objetivos Específicos:**

* Definir requisitos não funcionais críticos (segurança, disponibilidade, RTO/RPO, auditabilidade).
* Especificar contratos de integração e padrões de APIs entre SharePoint, chatbot e demais componentes.
* Propor padrões de autorização (RBAC/ABAC) e mecanismo de políticas (PDP/PEP) compatíveis com compliance.
* Elaborar PoCs e mocks para validar integrações e ganhos arquiteturais.
* Desenhar blueprint de redundância e estratégias de degradação graciosa para garantir tolerância a falhas.
* Documentar runbooks, RACI e catálogo de riscos com medidas de mitigação.
* Entregar um plano de adoção e roadmap técnico para implantação incremental do MVP arquitetural.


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

