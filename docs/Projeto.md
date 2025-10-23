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

### Requisito Não Funcional: Rastreabilidade

&nbsp;&nbsp;&nbsp;&nbsp;A rastreabilidade é um requisito não funcional que garante o registro completo das ações realizadas dentro do sistema, possibilitando a auditoria de acessos, consultas, modificações e decisões executadas por usuários ou processos automatizados. No contexto do projeto do Metrô-SP, ela é essencial para assegurar responsabilidade, conformidade e integridade nas operações realizadas sobre os dados de contratos, portfólios e projetos.

&nbsp;&nbsp;&nbsp;&nbsp;Atualmente, a área de PMO utiliza um ecossistema Microsoft (SharePoint, Power BI, Power Automate e MIRO) para armazenar, automatizar e visualizar informações. No entanto, conforme mencionado pela equipe do Metrô durante a reunião de kick-off, o controle de acessos e o registro de atividades ainda são realizados manualmente, especialmente via SharePoint e Power Automate, o que dificulta a identificação de ações específicas, a verificação de autoria e a reconstrução de eventos passados.

&nbsp;&nbsp;&nbsp;&nbsp;Esse RNF é particularmente crítico para o módulo de contratos, pois cada documento ou alteração precisa ser vinculado a um usuário, data, hora e contexto de modificação, de modo que se possa comprovar quem executou determinada ação, evitando disputas de responsabilidade e garantindo não repúdio.

&nbsp;&nbsp;&nbsp;&nbsp;Nos processos contratuais do Metrô, os dados de contratos e aditivos são distribuídos em diferentes listas e documentos. A ausência de rastreabilidade integrada faz com que mudanças em versões, aprovações e históricos de assinatura precisem ser verificadas manualmente. Assim, a rastreabilidade assegura que cada contrato digital tenha uma trilha de auditoria completa, registrando desde o upload de arquivos até o aceite final pelo diretor responsável.

#### Elementos do Sitema Envolvidos

| **Elemento**                | **Função**                                 | **Relação com Rastreabilidade**                                  |
|-----------------------------|--------------------------------------------|------------------------------------------------------------------|
| **SharePoint (Listas e Sites)** | Armazena dados dos projetos e contratos     | Fonte principal de logs de ações e alterações.                   |
| **Power Automate**          | Executa fluxos de aprovação e acesso       | Automatiza permissões, mas sem trilha completa de logs.           |
| **Power BI**                | Consolida relatórios e indicadores         | Exibe dados processados, mas sem referência de origem de alterações. |
| **MIRO**                    | Colaboração e mapa de benefícios           | Sem registro detalhado de ações de edição ou exclusão.            |
| **Usuários (Líderes, PMO, TI)** | Executam inserções, aprovações e uploads    | Devem ser vinculados a cada ação registrada.                      |

#### Estrutura e Conexão entre os Elementos

&nbsp;&nbsp;&nbsp;&nbsp;Atualmente, os componentes se conectam por integrações manuais. O Power Automate lê alterações em listas do SharePoint e aciona notificações de aprovação ou modificação. No entanto, o log resultante não é consolidado, ou seja, cada fluxo armazena eventos em planilhas isoladas ou e-mails.

**Modelo atual (AS IS)**

1. O usuário insere ou edita um contrato no SharePoint.

2. O Power Automate notifica responsáveis, mas não grava logs centralizados.

3. O Power BI lê a lista consolidada para exibir relatórios mensais.

4. Alterações são registradas de forma difusa, dificultando o rastreamento.

**Modelo ideal (TO BE)**

<div align="center">
<sub>Figura X - Modelo de Táticas Arquiteturais: Rastreabilidade</sub><br>
<img src="img/rastreabilidade_visao.png" width="65%"><br>
<sup>Fonte: Material produzido pelos autores (2025) </sup>
</div>

1. Registrar eventos

    O sistema deve capturar e registrar todas as ações realizadas por usuários e automações, criando um histórico detalhado de interações. Essa tática garante a visibilidade completa das operações e possibilita a reconstrução de eventos em auditorias. Possui os seguintes mecanismos associados:

- Logs estruturados: armazenam tipo de ação, autor, timestamp e contexto.

- Identificadores únicos: cada evento recebe um ID exclusivo.

- Timestamps automáticos: marcam a ordem cronológica exata das ações.

2. Correlacionar ações

    As ações registradas devem ser associadas a entidades específicas (contratos, portfólios, projetos) e conectadas entre si quando fizerem parte de um mesmo fluxo de processo. Isso permite compreender não só o que foi feito, mas por quem, quando e em qual contexto. Possui os seguintes mecanismos associados:

- IDs relacionais: conectam ações a entidades e usuários.

- Associação contrato/usuário: cada ação é vinculada ao documento ou projeto correspondente.

- Contexto de processo: identifica o fluxo (ex: aprovação, revisão, assinatura).

3. Versionar dados

    Cada modificação deve gerar uma nova versão do registro, sem sobrescrever a anterior. Essa tática garante histórico completo e previne perda de informação, permitindo reverter alterações indevidas. Possui os seguintes mecanismos associados:

- Histórico de versões: mantém registros anteriores acessíveis.

- Controle de edição: bloqueia edições simultâneas e rastreia autores.

- Armazenamento incremental: salva apenas as diferenças entre versões para otimizar espaço.

4. Centralizar logs

    Os registros de ações devem ser consolidados em um repositório unificado, integrando dados de diferentes ferramentas (SharePoint, Power Automate, Power BI). Isso elimina redundâncias e facilita auditorias. Possui os seguintes mecanismos associados:

- Base unificada de auditoria: concentra logs de todas as fontes.

- Padronização de formato: estrutura uniforme de registro para todos os componentes do sistema.

- Mecanismo de sincronização: fluxo que mantém os registros atualizados entre os módulos do sistema.

5. Auditar e recuperar

    Os logs e versões devem ser facilmente acessíveis e visualizados por meio de ferramentas que permitam auditorias, filtros de consulta e restauração de estados anteriores. Essa tática fecha o ciclo da rastreabilidade, permitindo análise e correção de falhas. Possui os seguintes mecanismos associados:

- Painel de histórico: apresenta linha do tempo de ações por contrato.

- Filtros de consulta: permitem buscas por usuário, data ou tipo de ação.

- Restauração de versões: retorna o sistema a um estado anterior validado.

---

## 3.2 Modelagem Comportamental e Simulação dos RNFs

### Requisito Não Funcional: Rastreabilidade
#### Cenários de Simulação

| **Cenário** | **Descrição da Situação** | **Comportamento Atual (AS IS)** | **Comportamento Desejado (TO BE)** | **Indicadores Observados / Esperados** |
|--------------|----------------------------|----------------------------------|------------------------------------|----------------------------------------|
| **1. Acesso simultâneo a contrato** | Dois usuários editam o mesmo contrato quase simultaneamente. | O sistema não registra conflitos nem ordem de ações; histórico inconsistente. | Registro automático de sessões simultâneas, logs cronológicos e bloqueio de edição concorrente. | % de conflitos registrados (↑), tempo de resolução de conflito (↓), confiabilidade do histórico (↑). |
| **2. Alteração sem registro completo** | Um gerente atualiza o status de um projeto no SharePoint. | Power Automate executa a automação, mas o log não é centralizado; alteração não rastreável. | Cada atualização gera evento logado com ID, autor, timestamp e origem; log acessível no repositório central. | % de ações rastreáveis (↑), tempo de auditoria (↓), integridade de dados (↑). |
| **3. Consulta excessiva ou suspeita** | Um usuário acessa repetidamente um contrato confidencial. | Sistema não registra volume nem frequência de acessos; ausência de alertas. | Implementação de registro de consultas e alertas de acesso anômalo com base em padrões. | nº de alertas gerados (↑), taxa de consultas suspeitas detectadas (↑), acessos indevidos não rastreados (↓). |
| **4. Falha de recuperação de contrato** | Após erro em fluxo, um contrato é substituído indevidamente. | Não há cópia automática; restauração manual e incompleta. | Controle de versão ativo, restauração automatizada e vinculação ao ID do usuário. | % de versões recuperáveis (↑), tempo médio de restauração (↓), perda de dados (↓). |

**Cenário 1: Acesso simultâneo a contrato**

&nbsp;&nbsp;&nbsp;&nbsp;Este cenário simula uma situação de edição concorrente, em que dois usuários interagem simultaneamente com o mesmo contrato. No modelo atual, o SharePoint apenas sobrescreve o último salvamento, sem registrar o conflito nem a ordem das modificações. Isso causa perda de rastreabilidade e incerteza sobre quem foi o autor da versão final.

&nbsp;&nbsp;&nbsp;&nbsp;Na simulação TO BE, a tática “Versionar dados” permitiria registrar cada sessão de edição com identificadores únicos, timestamps automáticos e bloqueio temporário de edição concorrente, garantindo um histórico confiável e auditável.

**Cenário 2: Alteração de dados sem registro completo**

&nbsp;&nbsp;&nbsp;&nbsp;Representa situações em que ações automatizadas (via Power Automate) atualizam status de projetos sem gerar logs centralizados. Hoje, o histórico de edição no SharePoint mostra apenas o último autor, sem detalhar quem disparou a automação nem qual campo foi modificado.

&nbsp;&nbsp;&nbsp;&nbsp;Na arquitetura ideal, cada atualização seria registrada com ID relacional (usuário + contrato + processo), gravada na base central de auditoria, e exibida em tempo real nos relatórios. Isso reduziria o tempo de auditoria e aumentaria a transparência dos fluxos internos.

**Cenário 3: Consulta excessiva ou suspeita**

&nbsp;&nbsp;&nbsp;&nbsp;Foca em acessos indevidos ou consultas recorrentes a documentos sensíveis. Atualmente, o sistema não monitora padrões de acesso — o que inviabiliza a detecção de comportamentos suspeitos, como alguém revisando o mesmo contrato dezenas de vezes.

&nbsp;&nbsp;&nbsp;&nbsp;A simulação TO BE inclui a tática “Registrar eventos” e mecanismos de correlação de ações, permitindo identificar acessos anômalos por frequência ou horário. Essa visibilidade é essencial para segurança e compliance, sem depender de alertas manuais.

**Cenário 4: Falha de recuperação de contrato**

&nbsp;&nbsp;&nbsp;&nbsp;Neste caso, uma falha no fluxo automatizado causa substituição acidental de um contrato. O modelo atual não possui backup automático nem controle de versão confiável, dificultando a recuperação de estados anteriores e a comprovação de autoria.

&nbsp;&nbsp;&nbsp;&nbsp;Com a aplicação das táticas “Versionar dados” e “Auditar e recuperar”, o sistema armazenaria versões incrementais, permitindo restaurar qualquer estado anterior com integridade garantida. Além disso, seria possível identificar com precisão quem executou a última ação antes da falha.


#### Dados e Evidências

&nbsp;&nbsp;&nbsp;&nbsp;Durante a simulação do cenário atual (AS IS), foi observado que os registros do sistema são parciais e dispersos entre diferentes ferramentas.

&nbsp;&nbsp;&nbsp;&nbsp;Os logs exportados do SharePoint mostram apenas informações básicas, como a data e o autor da última edição, sem detalhar o tipo de modificação realizada ou sua origem.

&nbsp;&nbsp;&nbsp;&nbsp;O Power BI, por sua vez, não diferencia alterações feitas manualmente daquelas executadas por automações, o que dificulta a rastreabilidade de eventos e a identificação precisa de suas causas.

&nbsp;&nbsp;&nbsp;&nbsp;Nos fluxos de aprovação e edição, o processo de rastreamento da origem de inconsistências ainda depende de verificações manuais, exigindo consultas cruzadas entre planilhas, históricos e registros de diferentes sistemas.

&nbsp;&nbsp;&nbsp;&nbsp;Essas observações demonstram que o ambiente atual apresenta um alto grau de fragmentação dos logs, o que impacta diretamente na confiabilidade das auditorias e na capacidade de reconstruir o histórico completo das ações realizadas.

#### Consolidação dos Resultados da Simulação

&nbsp;&nbsp;&nbsp;&nbsp;A simulação do cenário atual (AS IS) evidenciou que o sistema apresenta rastreabilidade fragmentada e dependente de registros distribuídos entre diferentes ferramentas. Essa fragmentação resulta em baixa visibilidade sobre a origem e o encadeamento das ações, especialmente em processos que envolvem automações e aprovações simultâneas.

&nbsp;&nbsp;&nbsp;&nbsp;A ausência de um log centralizado e padronizado compromete a capacidade de reconstruir o histórico completo de modificações, dificultando a comprovação de autoria e o rastreamento de decisões críticas. Além disso, a falta de distinção entre alterações manuais e automáticas introduz ambiguidades nos relatórios e reduz a confiabilidade das informações apresentadas.

&nbsp;&nbsp;&nbsp;&nbsp;O esforço manual exigido para identificar a origem de erros ou inconsistências demonstra a necessidade de mecanismos que garantam correlação entre eventos, com estrutura uniforme de registro e sincronização entre os módulos do sistema.

&nbsp;&nbsp;&nbsp;&nbsp;Em síntese, os resultados da simulação indicam que, embora o sistema atual possua registros básicos de ações, ele não assegura a rastreabilidade completa necessária para auditorias formais e para a confiabilidade do ciclo de vida dos contratos.

&nbsp;&nbsp;&nbsp;&nbsp;A aplicação das táticas propostas representa um avanço essencial para atingir um nível de rastreabilidade adequado às exigências de transparência, responsabilidade e integridade da operação contratual.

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

