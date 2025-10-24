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

Esta seção descreve a **evolução do sistema** a partir da análise do estado atual, detalhando os **requisitos funcionais e não funcionais** (com base nas normas ISO/IEC 25010 e ISO/IEC 10746).  
O objetivo é evidenciar as melhorias esperadas no sistema novo, considerando **usabilidade, desempenho, segurança, confiabilidade e tolerância a falhas**.

---

## 4.1 Requisitos Não Funcionais do Sistema Novo
_(Mapeie os requisitos não funcionais priorizados para orientar o desenvolvimento do novo sistema.)_

- **Requisitos vulneráveis no sistema atual:** _(Liste e descreva sucintamente os RNFs com fragilidades observadas.)_  
- **Seleção dos RNFs críticos (2 a 4):** _(Justifique a escolha dos RNFs que terão foco no projeto, relacionando-os às estratégias do negócio e aos riscos identificados.)_

---

## 4.2 Justificativas e Melhorias Esperadas
_(Apresente a argumentação técnica e de negócio para os RNFs selecionados, evidenciando os ganhos projetados para o novo sistema.)_

- **Controle de riscos e mitigação:** _(Explique como o novo sistema corrige os problemas identificados no atual.)_  
- **Melhorias em usabilidade e experiência:** _(Descreva ganhos esperados de eficiência e confiabilidade.)_  
- **Indicadores e evidências de melhoria:** _(Liste métricas que poderão comprovar os resultados esperados.)_

---

## 4.3 Consolidação dos Requisitos e Diretrizes para a Nova Arquitetura
_(Sintetize os requisitos funcionais e não funcionais que nortearão o projeto da nova arquitetura.)_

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

