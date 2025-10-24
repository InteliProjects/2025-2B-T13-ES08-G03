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

- [1. Introdução](#1-introdução)
  - [1.1 Objetivo do Documento](#11-objetivo-do-documento)
- [2. Política de Branches](#2-política-de-branches)
  - [2.1 Visão Geral do Gitflow](#21-visão-geral-do-gitflow)
  - [2.2 Estrutura de Branches](#22-estrutura-de-branches)
  - [2.3 Diretrizes de Uso das Branches](#23-diretrizes-de-uso-das-branches)
- [3. Políticas de Commit](#3-políticas-de-commit)
- [4. Política de Push e Pull Requests](#4-política-de-push-e-pull-requests)
- [5. Infraestrutura como Código](#5-infraestrutura-como-código)
- [6. Gestão de Arquivos Sensíveis](#6-gestao-de-arquivos-sensiveis)
- [7. Política de Rollback](#7-política-de-rollback)
- [8. Registro de Variáveis de Ambiente][#8-registro-de-variaveis-de-ambiente]
- [Referências](#referências)

# 1. Introdução
_conteúdo_

## 1.1 Objetivo do Documento
Este documento estabelece diretrizes claras para a utilização de boas práticas no desenvolvimento de software, visando a organização e a qualidade do código. Todos os membros da equipe devem seguir as instruções definidas.

# 2. Política de Branches

## 2.1 Visão Geral do Gitflow
O Gitflow é uma estratégia de versionamento pensada para um controle mais eficiente do versionamento de código em em desenvolvimento de projetos. O modelo propõe uma estruturação de branches com papéis bem definidos, ajudando na organização, previsibilidade eficiência no desenvolvimento de um produto.

A principal ideia do Gitflow é separar as funcionalidades em desenvolvimento do código que está sendo produzido, por meio do uso de branches como ⁠ main ⁠, ⁠ develop ⁠, ⁠ feature ⁠, ⁠ docs ⁠ e ⁠ fix ⁠. Essa divisão simplifica a colaboração em equipe, a iteratividade do desenvolvimento e o controle de versões, especialmente em projetos que adotam sprints, deploys regulares e diversas entregas simultâneas.

A adoção do Gitflow permite:

•⁠  ⁠Rastreamento de mudanças.
•⁠  ⁠Simplicidade na criação de versões estáveis.
•⁠  ⁠Um fluxo de trabalho que se adapta ao desenvolvimento iterativo e colaborativo.

## 2.2 Estrutura de Branches

A organização do fluxo de desenvolvimento do projeto será baseada em uma estrutura de branches inspirada no modelo Gitflow. Essa estrutura permite separar claramente as diferentes etapas de desenvolvimento, testes e produção, garantindo controle e rastreabilidade do código.

Abaixo estão os padrões de nomenclatura adotados:

	⁠*main*: Contém o código final e estável, pronto para ser colocado em produção.

	⁠*dev*: Branch de integração contínua onde novas funcionalidades são agrupadas antes de irem para a ⁠ main ⁠.

	⁠*feat/[nome-da-feature]*: Utilizada para o desenvolvimento de novas funcionalidades a partir da branch ⁠ dev ⁠.  
	⁠Exemplo: ⁠ feature/integracao-api ⁠

	⁠*fix/[nome-do-bug]*: Utilizada para corrigir bugs encontrados durante o desenvolvimento, também originada da ⁠ dev ⁠.  
	⁠Exemplo: ⁠ bugfix/corrige-login ⁠

  	*docs/[nome-da-documentacao]*: Utilizada para alterações, adições e melhorias na documentação do projeto. Originada da branch ⁠ dev ⁠.  
  	Exemplo: ⁠ docs/adiciona-guia-instalacao ⁠

	⁠*hotfix/[nome-do-hotfix]*: Usada para corrigir erros críticos encontrados em produção. Originada da ⁠ main ⁠ e mergeada tanto na ⁠ main ⁠ quanto na ⁠ dev ⁠.  
	⁠Exemplo: ⁠ hotfix/corrige-bug-em-producao ⁠

Esta estrutura favorece a organização do trabalho em equipe, facilita a automação de deploys e permite o rastreamento de alterações com mais segurança ao longo das sprints.

## 2.3 Diretrizes de Uso das Branches

Este projeto adota uma estratégia de ramificação baseada no Gitflow, com diretrizes claras para garantir organização, rastreabilidade e integração eficiente entre as contribuições do time.

### Criação de Funcionalidades

•⁠  ⁠Toda nova funcionalidade deve ser desenvolvida em uma branch do tipo ⁠ feat ⁠, criada a partir da branch ⁠ develop ⁠.
•⁠  ⁠O nome da branch deve seguir o padrão:


feat/nome-da-feature


Exemplo:


feat/cadastro-usuario


### Integração e Pull Requests

•⁠  ⁠Após finalizada, a branch de feature deve ser integrada na ⁠ develop ⁠ via Pull Request (PR). Além disso, o pull request deve ser aprovado por um membro diferente do mesmo que abriu o PR.
•⁠  ⁠O PR deve ser revisado por pelo menos um membro da equipe antes do merge.

### Commits Diretos na Main

•⁠  ⁠*Commits diretos na branch ⁠ main ⁠ são proibidos.*
•⁠  ⁠A proteção da branch ⁠ main ⁠ está garantida no GitHub para evitar alterações não revisadas e imprevistos perigosos para o projeto.

### Correções Críticas (Hotfixes)

•⁠  ⁠Em caso de erros críticos em produção, uma branch do tipo ⁠ hotfix ⁠ é criada diretamente a partir da ⁠ main ⁠.
•⁠  ⁠O nome da branch deve seguir o padrão:


hotfix/descricao-do-hotfix


Exemplo:


hotfix/corrige-autenticacao


•⁠  ⁠Após a correção, a branch deve ser mergeada tanto na ⁠ main ⁠ quanto na ⁠ develop ⁠.

## 2.4 Regras de Merge
•⁠  ⁠*Proibido* commit direto em ⁠ main ⁠ e ⁠ develop ⁠.
•⁠  ⁠Pull Requests (PR) obrigatórios, com:
  - Aprovação mínima de *1 revisor que não seja o autor*.
  - Passagem em *pipelines automáticos* (build, testes, lint).
•⁠  ⁠Após merge de hotfix na ⁠ main ⁠, fazer merge da ⁠ main ⁠ para ⁠ develop ⁠.

## 2.5 Proteção de Branches
•⁠  ⁠Bloquear ⁠ git push --force ⁠ em ⁠ main ⁠ e ⁠ develop ⁠.
•⁠  ⁠Habilitar “Require status checks to pass before merging”.

*A aplicação desses padrões de desenvolvimento serão implementados na sprint 2*

Seguindo essas diretrizes, garantimos maior controle sobre o fluxo de desenvolvimento e reduzimos riscos durante deploys e integrações.

# 3. Políticas de Commit
Integrar "Conventional Commits" nas políticas de commit ajuda a manter um histórico de commits claro e estruturado, facilitando a automação de processos como geração de changelogs e versionamento semântico.

As mensagens de commit devem seguir o padrão de Conventional Commits para garantir clareza e consistência.

Formato: [Tipo][Escopo opcional]: Mensagem clara e descritiva.

Os tipos devem ser:

> **feat**: Uma nova funcionalidade para o usuário.
> **fix**: Correção de bug.
> **docs**: Mudanças na documentação.
> **style**: Mudanças que não afetam o significado do código (espaços em branco, formatação, etc.).
> **refactor**: Uma mudança de código que não corrige um bug nem adiciona uma funcionalidade.
> **test**: Adição ou correção de testes.
> **chore**: Atualizações de tarefas de build ou ferramentas auxiliares e bibliotecas, como a geração de documentação.

### Exemplo prático


feat: adiciona component de login com JWT


Esse commit representa a adição de uma nova funcionalidade (⁠ feat ⁠) relacionada à autenticação, com uma mensagem clara sobre o que foi feito.

### Recomendações

•⁠  ⁠Escreva a mensagem no imperativo (ex: "adiciona", "corrige", "cria").
•⁠  ⁠Evite commits genéricos como "atualização", "ajustes", "coisas".
•⁠  ⁠Commits devem ser pequenos e frequentes - de forma a ajudar o acompanhamento de desenvolvimento de features.
•⁠  ⁠Commits com múltiplas alterações devem ser evitados — prefira dividir por propósito.

Essa padronização contribui para a manutenção do código, facilita a revisão por pares e melhora a compreensão do histórico por toda a equipe.

### Proibido:

•⁠  ⁠O uso de emojis nas mensagens de commits é proibido.


## 3.1 Convenções de nomes de arquivos e imagens

•⁠  ⁠Pastas de imagens para frontend e documentação: ⁠ src/frontend/public/imagens/ ⁠ e ⁠ documentos/imagens/ ⁠.

•⁠  ⁠Use lower-kebab-case em nomes de arquivos e imagens: por exemplo ⁠ tela-dashboard-v1.png ⁠, ⁠ rf01-sequencia.png ⁠.

•⁠  ⁠Evite espaços, acentuação e caracteres especiais em nomes de arquivos. Use ⁠ - ⁠ para separar palavras.


# 4. Política de Push e Pull Requests

**Políticas de Push**:
- Não é permitido fazer push diretamente para a main ou dev.
•⁠  ⁠Todas as alterações no projeto devem ser feitas por meio de branches individuais, seguindo a convenção estabelecida (ex: ⁠ feat/nome-da-feature ⁠, ⁠ fix/corrige-bug ⁠).

•⁠  ⁠O push só é permitido em branches auxiliares (feat, fix, etc.), que deverão ser integradas por meio de Pull Requests.

**Regras de Push**:
- Todo código deve passar por revisão de código por pares antes de ser mergeado.
- A revisão só deve ser aprovada se os testes automatizados forem bem-sucedidos e os critérios de qualidade (cobertura de testes, análise de código) forem atendidos.
- O projeto possui um template de PR no GitHub que deve ser preenchido de forma a evidenciar as mudanças propostas naquele pull request.
- ⁠A branch só poderá ser mergeada após aprovação por, no mínimo, um revisor que não seja o mesmo que fez.

**Revisão por Pares - Critério de Aprovação**:
- O pull request deve ser revisado por, no mínimo, uma pessoa.
- A revisão de código deve considerar: 
  - Está funcional e resolve o problema proposto.
  - Passou em todos os testes automatizados.
  - Cobertura mínima de testes (60% ou mais). 
  - Verificação de boas práticas de código.
  - Não introduz duplicidade de código.
- Após a aprovação, a branch deve ser mergeada na dev e o pull request pode ser fechado. 
- O Scrum Master da Sprint é responsável por subir os artefatos para a MAIN ao final da Sprint.

**Formato de nome dos pull resquests**:

- O título dos pull resquests deve serguir a seguinte estrutura: 
  - {TIPO} | {Mensagem clara e descritiva}

- Exemplo prático: DOCS | Adiciona politica de branches/commits/push e pull requests #5


## 5. Infraestrutura como Código
- Uso obrigatório de Docker para padronizar ambientes de desenvolvimento e produção.
- Incluir na raiz do repositório:
  - Dockerfile(s) para build de aplicações e serviços.
  - .dockerignore para excluir arquivos desnecessários do contexto de build.
  - docker-compose.yml para orquestrar múltiplos serviços/containers localmente.
- Cada serviço/contêiner deve ter seu próprio Dockerfile customizável, se necessário.
- O Docker Compose deve funcionar para rodar toda a stack do sistema localmente com um único comando (docker-compose up).

## 6. Gestão de Arquivos Sensíveis
- É obrigatório o uso de .gitignore bem configurado para bloquear:
  - Arquivos contendo senhas, segredos ou informações sensíveis.
  - Arquivos de configuração individuais (por exemplo, .env, configs locais, etc).
- Explicação/documentação das diferenças entre arquivos de configuração locais, de desenvolvimento e de produção (ex.: .env.local, .env.dev, .env.prod).
- Nunca commitar dados sensíveis ou credenciais diretamente no repositório.

## 7. Política de Rollback
- Documentar o processo básico para rollback de uma release defeituosa.
- Passos mínimos recomendados:
  - Identificar rapidamente a versão estável anterior (tag/release/commit).
  - Criar uma branch/selecione a tag da versão a ser restaurada.
  - Realizar o deploy dessa versão, conforme procedimento do time.
  - Comunicar o time e stakeholders sobre a reversão.
- Deixar esses procedimentos registrados no repositório (ex: docs/rollback.md).

## 8. Registro de Variáveis de Ambiente
- Obrigatório manter um arquivo .env.example documentando todas as variáveis de ambiente exigidas pela aplicação.
- O arquivo deve listar todas as keys (sem valores reais/sensíveis) e breve explicação de cada variável.
- Todos os membros devem usar esse exemplo para criar seus próprios arquivos .env locais.
- Exemplo:
  - DB_HOST= # Endereço do banco de dados
  - DB_USER= # Usuário do banco
  - DB_PASS= # Senha do banco (NUNCA commitada)
  - SECRET_KEY= # Chave secreta do sistema

## 9. Política de Trabalho
&nbsp;&nbsp;&nbsp;&nbsp;Nossa política de trabalho para dailies é simples e direta. Todos os dias, das 14:00 às 14:15, cada pessoa fala primeiro o que fez no dia anterior, em seguida se há algum impedimento, e por fim o que fará no dia. Caso alguém vá faltar, deve enviar a daily por WhatsApp ou Slack antes ou durante o horário. Sempre que abrir um PR, avisar no canal para facilitar as revisões, e manter o Trello aberto durante a reunião para atualizar status e enxergar o que ainda falta. Se sobrar tempo dentro do timebox, usamos o restante para discutir pontos do projeto que dependem de alinhamento rápido.

&nbsp;&nbsp;&nbsp;&nbsp;No GitHub, seguimos a mesma lógica de clareza e fluxo: commits quando a task é finalizada, com mensagens claras no padrão Conventional Commits, sempre referenciando sobre o que foi realizado no commit ou no PR. Nada vai direto para main: trabalhamos em branches nomeadas e abrimos PR para a develop, fazendo uma marcação caso ainda faltar acabamento. Todo PR deve ter descrição objetiva do que muda; ao abrir, marcar revisores, e avisar no canal. Mantemos os PRs enxutos para revisão rápida e evitamos “mega PRs”. Antes de pedir merge, garantir que o PR não está com nenhum conflito; caso surgir conflito, resolver sem force push em branches compartilhadas. Ao aprovar ou solicitar mudanças, deixar comentários objetivos; ao mergear, atualizar o status no Trello e fechar a issue vinculada.

# Referências
- Conventional Commits: https://www.conventionalcommits.org/en/v1.0.0/
- GitFlow: https://nvie.com/posts/a-successful-git-branching-model/
- Gitihub/iuricode: https://github.com/iuricode/padroes-de-commits
- Docker (documentação oficial): https://docs.docker.com/
- Best Practices for Writing Dockerfiles: https://docs.docker.com/develop/develop-images/dockerfile_best-practices/
- Docker Compose (documentação oficial): https://docs.docker.com/compose/
- .dockerignore Reference: https://docs.docker.com/engine/reference/builder/#dockerignore-file
- .gitignore (documentação oficial): https://git-scm.com/docs/gitignore
- gitignore.io (gerador de .gitignore para diferentes stacks): https://www.toptal.com/developers/gitignore/
- Handling secrets in Git repos (GitHub Guide): https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-and-storing-encrypted-secrets
- Creating a pull request template for your repository: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository
- Exemplo de Checklists para PRs: https://github.com/othneildrew/Best-README-Template#pull-request-template
- Best Practices for Rollbacks (Atlassian): https://www.atlassian.com/continuous-delivery/principles/rollback-strategies
- How to Use Git Revert and Git Reset: https://www.git-tower.com/learn/git/faq/git-reset-vs-revert/
- 12 Factor App: Config: https://12factor.net/config
- Dotenv (Exemplo e uso de arquivos .env): https://github.com/motdotla/dotenv#usage

