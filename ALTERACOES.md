# Histórico de Alterações do Projeto GitMatch

Este arquivo documenta as mudanças recentes realizadas no projeto para integrar o Frontend e Backend, configurar o ambiente Docker e corrigir funcionalidades de visibilidade de vagas.

## 1. Integração e Configuração do Backend (Docker)

*   **Dockerização Completa:**
    *   Criação de `Dockerfile` para cada serviço:
        *   `GitMatch_Api` (Serviço de Autenticação e Vagas - Porta 8080)
        *   `SD-01` (Serviço de Email - Porta 8082)
        *   `SD-01Hist_E_PDF` (Serviço de Histórico e PDF - Porta 8083)
    *   Criação de um `docker-compose.yml` unificado na raiz do backend (`PP2--GITMATCH_SD`) para orquestrar todos os serviços e o banco de dados PostgreSQL.
*   **Correções de Conflitos:**
    *   Resolução de conflitos de porta (8080) matando processos antigos.
    *   Ajuste na inicialização do container do banco de dados (`gitmatch_db`) para garantir persistência e conectividade.

## 2. Visibilidade de Vagas (Backend & Frontend)

*   **Problema Identificado:** Vagas recém-criadas não apareciam para candidatos sem tecnologias cadastradas ou compatíveis.
*   **Alterações no Backend (`GitMatch_Api`):**
    *   Atualização do DTO `VagaDetalhesDTO` para incluir o campo `nomeEmpresa`.
    *   Atualização do `VagaService` para preencher corretamente o nome da empresa ao converter a entidade Vaga para DTO.
    *   Isso garante que a listagem de "Todas as Vagas Ativas" tenha as informações completas da empresa.
*   **Alterações no Frontend (`GitMatchApp`):**
    *   Modificação na lógica do `PainelVagasScreen.jsx`:
        *   Se o usuário **não tiver tecnologias** cadastradas, o app agora busca automaticamente **todas as vagas ativas** (`/vaga/ativas`).
        *   Se o usuário tiver tecnologias mas **nenhuma vaga compatível** for encontrada, o app também faz fallback para buscar **todas as vagas ativas**.
    *   Correção na exibição do nome da empresa nos cards de vaga.

## 3. Configuração de Rede e Frontend

*   **Ajuste de IP:**
    *   Atualização do arquivo `config.js` no Frontend para apontar para o IP da máquina local (`192.168.3.41`) em vez de IPs antigos/incorretos, permitindo que o App (Expo) se comunique com o Backend rodando no Docker.

## 4. Controle de Versão (Git)

*   **Inicialização do Repositório:**
    *   Inicialização de um repositório Git na raiz do projeto (`E:\Documentos\gitmatch`) englobando tanto o Frontend quanto o Backend.
    *   Configuração do `.gitignore` para ignorar arquivos desnecessários (`node_modules`, `target`, logs, etc.).
    *   Remoção de repositórios git aninhados antigos para manter um histórico único e limpo.
*   **Upload para GitHub:**
    *   Configuração do remote `origin` para `https://github.com/ravelcezar/GitMatch-Integra-o.git`.
    *   Push inicial da estrutura completa do projeto.
