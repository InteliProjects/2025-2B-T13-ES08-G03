<Table>
  <tr>
    <td><a href= "https://www.metro.sp.gov.br/"><img src="img/logo-metrosp.png" alt="Metro SP" border="0"></td>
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
  * [1.1 Objetivos do Documento](#11-objetivos-do-documento)
* [2. Padrões de Codificação](#2-estrutura-do-projeto)
  * [2.1 Naming Conventions](#21-naming-conventions)
  * [2.2 Formatação de Código](#22-formatação-de-código)
  * [2.3 Comentários e Documentação](#23-comentários-e-documentação)
* [3. Padrões de Projeto](#3-padrões-de-projeto)
  * [3.1 Diretrizes Gerais](#31-diretrizes-gerais)
  * [3.2 Foco em RNFs](#32-foco-em-rnfs)
* [4. Práticas de Desenvolvimento](#4-práticas-de-desenvolvimento)
  * [4.1 Diretrizes para Mini Sistemas](#41-diretrizes-para-mini-sistemas)
  * [4.2 Exemplo de convenção](#42-exemplo-de-convenção)
* [5. Padrões de Modelagem e Documentação](#5-padrões-de-modelagem-e-documentação)
  * [5.1 Modelagem de Requisitos](#51-modelagem-de-requisitos)
  * [5.2 Modelagem Arquitetural](#52-modelagem-arquitetural)
  * [5.3 Documentação dos Notebooks](#53-documentação-dos-notebooks)
* [6. Padrões de Testes](#6-padrões-de-testes)
  * [6.1 Estrutura dos Testes](#61-estrutura-dos-testes)
  * [6.2 Tipos de Teste](#62-tipos-de-teste)
* [7. Controle de Qualidade e Versionamento](#7-controle-de-qualidade-e-versionamento)
* [8. Ferramentas Recomendadas](#8-ferramentas-recomendadas)

# 1. Introdução

Este documento define as diretrizes de arquitetura, modelagem e desenvolvimento adotadas no projeto Estação da Luz, com foco na construção e validação de uma arquitetura orientada a requisitos não funcionais (RNFs).  
Ao contrário de um projeto tradicional de implementação, o objetivo aqui não é desenvolver uma aplicação completa, mas estruturar uma arquitetura robusta, escalável e segura, validando-a por meio de simulações e protótipos técnicos.

Os RNFs priorizados pelo grupo são:

- **Segurança**
- **Rastreabilidade**
- **Usabilidade com PLN**

A arquitetura proposta deve permitir a simulação e avaliação desses requisitos de forma controlada, utilizando mini sistemas, modelos conceituais e códigos de teste isolados (como notebooks Python e protótipos de APIs).

## 1.1 Objetivo do Documento

Este guia tem como propósito:

- Definir padrões arquiteturais e práticas de documentação para os artefatos produzidos;
- Orientar a organização dos experimentos técnicos e provas de conceito;
- Assegurar consistência e rastreabilidade entre requisitos, modelagens e simulações;
- Facilitar a validação dos RNFs priorizados;
- Promover a coerência entre as entregas técnicas e o direcionamento estratégico do Metrô de São Paulo.


# 2. Padrões de Codificação

## 2.1 Naming Conventions

- Variáveis e Funções: Utilize camelCase
  - Exemplos:
    - ```let userName = "John";``` 
    - ```function calculateTotal() { ... } 

- Classes e Interfaces: Utilize PascalCase
  - Exemplos:
    - ```class UserProfile { ... }``` 
    - ```interface PaymentGateway { ... }```  

- Constantes: Utilize UPPER_CASE com underscores
  - Exemplo:
    - const MAX_USERS = 100; 

## 2.2 Formatação de Código

- Indentação: Utilize 2 espaços para indentação.
- Linhas: Mantenha o comprimento das linhas em até 80 caracteres.
- Chaves: Coloque chaves de abertura na mesma linha.
  - Exemplo:
    ```
    if (condition) {
        // código
    }
    ```

## 2.3 Comentários e Documentação

- Comentários de Linha: Use para explicar lógica complexa.
  - Exemplo: // Calcula o total com desconto

- Comentários de Bloco: Use para documentar funções e classes com JSDoc.
  - Exemplo: 
    ```
    /**
    * Calcula o total de um pedido.
    * @param {number} price - Preço do item.
    * @param {number} quantity - Quantidade do item.
    * @returns {number} Total calculado.
    */
    function calculateTotal(price, quantity) {
        return price * quantity;
    }
    ```

- Documentação da API
  - Utilizar SWAGGER para documentação da API a partir dos comentários do código.
  - Configure uma rota, como /api-docs, para que a documentação gerada pelo Swagger seja facilmente acessível aos desenvolvedores e stakeholders.

# 3. Padrões de Projeto

## 3.1 Diretrizes Gerais

- Adotar arquitetura modular, em que cada RNF é tratado como um módulo independente, mas com interfaces claras para integração.
- Representar a arquitetura utilizando diagramas UML e C4 Model, quando aplicável.
- Garantir que cada decisão arquitetural esteja documentada no formato ADR (Architecture Decision Record), com:
  - Contexto
  - Decisão
  - Justificativa
  - Impactos

## 3.2 Foco em RNFs

Cada módulo da arquitetura deve evidenciar como responde aos seguintes RNFs:

| RNF | Diretriz Principal |
|-----|--------------------|
| **Segurança** | Implementar práticas de controle de acesso, criptografia e autenticação simulada. |
| **Rastreabilidade** | Garantir o registro de ações, logs e versionamento de artefatos técnicos. |
| **Usabilidade (PLN)** | Integrar experimentos com NLP para aprimorar interação com usuários, mesmo em protótipos. |


# 4. Práticas de Desenvolvimento

## 4.1 Diretrizes para Mini Sistemas

Os mini sistemas devem ser implementados apenas na medida necessária para demonstrar a viabilidade técnica de um RNF.

- Código simples e modular, com foco na clareza.
- Sem dependência de deploy, execução local ou em ambiente controlado é suficiente.
- Repositório versionado e comentado, com commits explicando claramente o propósito da simulação.


## 4.2 Exemplo de convenção

- feat: adiciona simulação de autenticação JWT para RNF de segurança
- fix: corrige erro no log de rastreabilidade
- docs: adiciona ADR sobre arquitetura modular

# 5. Padrões de Modelagem e Documentação

## 5.1 Modelagem de Requisitos

Os requisitos (funcionais e não funcionais) devem ser descritos em linguagem clara e rastreável, com uso de tabelas padronizadas e numeradas.

Exemplo:
| ID | Tipo | Descrição | RNF Associado |
|----|------|------------|---------------|
| RNF01 | Funcional | O sistema deve autenticar usuários. | Segurança |
| RNF02 | Não Funcional | O sistema deve registrar logs de todas as ações realizadas. | Rastreabilidade |


## 5.2 Modelagem Arquitetural

- Utilizar diagramas C4 (Nível 1 a 3) para representar contexto, containers e componentes.
- Utilizar PlantUML para padronização dos diagramas.
- Armazenar todos os diagramas em `/docs/img`.

## 5.3 Documentação dos Notebooks

Cada notebook deve conter, no início:
- Objetivo do experimento;
- Resultados esperados e observados;


# 6. Padrões de Testes

## 6.1 Estrutura dos Testes

Os testes podem ser automatizados (ex: pytest) ou controlados manualmente, desde que possuam documentação padronizada.

## 6.2 Tipos de Teste

| Tipo | Descrição | Exemplo |
|------|------------|---------|
| **Teste de Segurança** | Valida criptografia, autenticação ou acesso. | Teste de login com tokens JWT falsos. |
| **Teste de Rastreabilidade** | Verifica se logs e histórico de ações estão sendo registrados. | Simulação de log de auditoria. |
| **Teste de Usabilidade/PLN** | Testa interação de usuários com interface textual. | Análise de respostas de chatbot via modelo NLP. |


# 7. Controle de Qualidade e Versionamento

- Revisões cruzadas: cada artefato deve ser revisado por ao menos um membro do grupo.
- Commits curtos e descritivos, sempre com descrição clara da alteração.
- Branches temáticos: criar branches separados por RNF.
  - Exemplo: `feature/seguranca`, `feature/rastreabilidade`, `feature/usabilidade-pln`


# 8. Ferramentas Recomendadas

| Categoria | Ferramenta | Finalidade |
|------------|-------------|------------|
| Modelagem | PlantUML | Diagramas e arquitetura |
| Versionamento | Git + GitHub | Controle de código e histórico |
| Testes | Pytest | Testes unitários e de integração |
| Visualização | Matplotlib, Plotly | Simulação e análise visual |
| Documentação | Markdown, Swagger (para protótipos de API) | Registro técnico |


Este guia assegura que o desenvolvimento da arquitetura do projeto Estação da Luz siga princípios de clareza, padronização e rastreabilidade, mesmo sem a entrega de um sistema completo.  
A proposta é que as simulações, experimentos e artefatos arquiteturais reflitam com fidelidade o comportamento esperado frente aos requisitos não funcionais, permitindo que o projeto se torne uma referência técnica sólida para o Metrô de São Paulo.
