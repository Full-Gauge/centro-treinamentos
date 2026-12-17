# Especificação de Desenvolvimento

## 1. Identificação

- Projeto: Plataforma de Treinamentos - Full Gauge
- Código-fonte: [Full-Gauge/centro-treinamentos](https://github.com/Full-Gauge/centro-treinamentos)
- Versão: 1.0
- Responsável: Equipe de desenvolvimento
- Data: Atualização conforme a entrega

## 2. Objetivo

Este documento registra a estrutura, a arquitetura e o escopo técnico do projeto para servir como referência de desenvolvimento, manutenção e documentação. A plataforma centraliza o ciclo de treinamentos da empresa em uma stack leve e modular, cobrindo inscrição, confirmação, cancelamento, presença, validações auxiliares e automações com Power Automate.

## 3. Visão geral da arquitetura

A arquitetura combina:

- frontend estático em `public/`; `public/_headers` declara UTF-8 para HTML, CSS, JavaScript e SVG também quando a Cloudflare entrega assets sem executar o Worker
- lógica de interface em JavaScript puro
- roteamento serverless em Cloudflare Workers
- integrações externas via webhooks do Power Automate
- emissão de links seguros com JWT
- encurtamento e redirecionamento de URLs com KV

## 4. Estrutura do projeto

### Frontend

- `public/index.html`: tela principal do wizard de inscrição
- `public/attendance-register.html`: tela de registro de presença
- `public/confirmation-enrollment.html`: tela de confirmação de inscrição
- `public/cancellation-enrollment.html`: tela de cancelamento de inscrição
- `public/css/style.css`: estilos da interface
- `public/js/app.js`: fluxo principal da inscrição
- `public/js/attendance-register.js`: fluxo de presença
- `public/js/confirmation-enrollment.js`: fluxo de confirmação
- `public/js/cancellation-enrollment.js`: fluxo de cancelamento
- `public/docs/termo-de-uso.pdf`: termo de uso exibido no fluxo principal

### Backend / Workers

- `src/index.js`: roteamento principal das rotas de API
- `worker/workers-turmas.js`: consulta de turmas
- `worker/worker-modulos.js`: consulta de módulos
- `worker/worker-parceiros.js`: consulta de parceiros
- `worker/worker-register.js`: cadastro principal
- `worker/worker-token.js`: validação de token
- `worker/worker-attendance.js`: registro de presença
- `worker/worker-confirmation.js`: confirmação de inscrição
- `worker/worker-cancellation.js`: cancelamento de inscrição
- `worker/worker-jwt-generator.js`: geração de JWT
- `worker/worker-url-shortener.js`: encurtamento e redirecionamento
- `worker/worker-name-validator.js`: validação local de nome
- `worker/worker-name-validation-flow.js`: proxy para Power Automate de nome
- `worker/worker-cpf-modulos-validation-flow.js`: proxy para Power Automate de CPF + módulos
- `worker/worker-cpf-cnpj.js`: proxy para Power Automate de consulta/validação de CPF e CNPJ na `FG_TRAININGCUSTOMER`
- `worker/power-automate.js`: helper compartilhado que valida `API_KEY` e monta o header `x-api-key` dos webhooks
- `worker/worker-ipag.js`: geração de links de pagamento no iPag (Pix e cartão) via Basic Auth

## 5. Fluxos funcionais

### 5.1 Inscrição de treinamentos

O fluxo principal roda em `public/index.html` com lógica em `public/js/app.js`. Ele funciona como um wizard com etapas, validação de campos e três entradas na primeira etapa: Pessoa Física, Pessoa Jurídica e Via Token. Via Token exige escolher Indicação parceiro (`relacao: "PARCEIRO"`) ou Enviado corporativo (`relacao: "TOKEN"`, `tipoPessoa: "Enviado corporativo"`) antes de exibir o campo de token. Cada opção mantém sua API e secret de validação.

Pontos principais:

- validação de token via `/api/validate-token-pj` (secret `url_token_pj`) para Inscrição com Token e `/api/validate-token` (secret `url_token`) para Parceiro
- Inscrição com Token identifica um participante enviado pela empresa (`tipoPessoa: "Enviado corporativo"`, `relacao: "TOKEN"`) usando o token gerado pela Pessoa Jurídica; informa cidade, envia diretamente a `/api/register` após aceitar os termos na etapa 4 sem checkout iPag e exibe o card de conclusão na etapa 5 (`Conclusão` / `Completion` / `Conclusión`)
- Indicação parceiro exibe e envia todos os campos de endereço de cobrança, com consulta de CEP; mantém o envio direto sem iPag na etapa 4 e exibe o card de conclusão (ou lista de espera) na etapa 5 (`Conclusão` / `Completion` / `Conclusión`); exibe somente a cidade do endereço e também usa esse valor no campo `cidade` do payload
- preenchimento automático de dados quando o token é válido
- na etapa 2, Pessoa Jurídica informa razão social, responsável e CNPJ para o iPag; Pessoa Física informa CPF
- após a escolha da turma, Pessoa Jurídica pode selecionar as vagas desejadas em um combobox; a consulta de disponibilidade será adicionada depois
- máscara e validação de CPF/CNPJ (incluindo CNPJ alfanumérico no padrão da Receita Federal), telefone e e-mail; a opção **Estrangeiro** é exibida e aplicada para **Pessoa Física**, **Pessoa Jurídica** e **Enviado corporativo** (ocultando-a em Indicação parceiro); ao trocar o idioma para espanhol ou inglês nesses perfis, o cadastro assume estrangeiro automaticamente; para cadastro estrangeiro (idioma estrangeiro ou português com opção marcada), o campo CPF/CNPJ passa a ser NIF (obrigatório, aceitando números e letras), o campo telefone/whatsapp exibe seletor de **DDI** separado + número livre (concatenados antes do envio), o campo de CEP torna-se Zip Code (não obrigatório), a seleção de Estado brasileiro fica oculta e a etapa de pagamento exibe/aceita apenas a opção Cartão de crédito (`creditcard`)
- aceite do termo de uso antes do envio
- validação adicional antes do envio final quando aplicável

### 5.2 Confirmação de inscrição

O fluxo de confirmação usa `public/confirmation-enrollment.html` e `public/js/confirmation-enrollment.js`.

Pontos principais:

- acesso por link com token JWT
- leitura de e-mail e turma a partir do token
- resposta enviada para `/api/confirmation`
- suporte a PT, EN e ES
- tema claro e escuro

### 5.3 Cancelamento de inscrição

O cancelamento usa `public/cancellation-enrollment.html` e `public/js/cancellation-enrollment.js`.

Pontos principais:

- acesso por token JWT
- suporte a PT, EN e ES
- tema claro e escuro
- seleção de módulos quando o JWT traz `modules`
- envio da resposta para `/api/cancellation`

Esse fluxo trabalha com:

- `modules: string[]`
- `all_modules: boolean`

### 5.4 Registro de presença

O fluxo de presença usa `public/attendance-register.html` e `public/js/attendance-register.js`.

Pontos principais:

- tela direta e rápida
- envio da presença para `/api/attendance`
- feedback visual de carregamento e validação

### 5.5 Geração de JWT

O endpoint `/api/generate-jwt-register-attendance` emite tokens com:

- `classId`
- `email`

### 5.6 Encurtamento de URL

O sistema possui:

- `POST /api/shorten-url`
- `GET /s/:code`

Esse fluxo cria links curtos com armazenamento em KV e redirecionamento automático.

### 5.7 Validações auxiliares

O projeto também expõe validações de apoio:

- `/api/validate-name`
- `/api/validate-name-flow`
- `/api/validate-cpf-modulos-flow`
- `/api/validate-cpf-cnpj` (recebe `{ cpf_cnpj }` como string, consulta o fluxo `fg_Flow_Http_Validar_CPF_CNPJ` na `FG_TRAININGCUSTOMER` via `URL_VALIDATE_CPF_CNPJ` e preenche automaticamente os dados cadastrais na etapa 2 quando `exists: true`)

Essas rotas mantêm a camada do Worker fina e funcionam como ponte para validações locais e fluxos externos.

### 5.8 Consulta de parceiros

A busca de parceiros usa `worker/worker-parceiros.js` e a rota `/api/parceiros`.

Pontos principais:

- consulta `url_parceiros` e normaliza a lista para `{ id, name }`
- cache de borda por 30 minutos via `caches.default`
- alimenta a lista de parceiros exibida no fluxo de inscrição

### 5.9 Pagamento (iPag)

O fluxo de pagamento gera um link de checkout no iPag para Pix e cartão. A etapa 5 consulta `GET /api/impostos?cursoId=TREIN-0001` e usa os cenários retornados pelo Power Automate para preencher a tabela, o valor por vaga e o total a pagar. Durante a consulta, exibe uma animação com texto de carregamento, sem valores fixos, e bloqueia o pagamento. Falhas mantêm o resumo sem preço, com aviso e nova tentativa.

Pontos principais:

- etapa de pagamento do wizard (`public/js/app.js`) escolhe a forma de pagamento (Pix ou cartão) para Pessoa Física, Pessoa Jurídica e Parceiro
- ao finalizar a etapa 5, o front chama `POST /api/payment-link`
- ao clicar no link, o cadastro é enviado e a inscrição fica reservada com status pendente
- a tela consulta `GET /api/payment-status` até o webhook confirmar o pagamento
- `worker/worker-ipag.js` monta o payload e chama `POST /service/v2/payment_links` do iPag com Basic Auth
- retorna `{ link, paymentReference }`, exibido como botão "Pagar agora"
- o clique em "Ir para o iPag" abre uma nova aba e navega para o checkout assim que o link retorna, sem depender de frames de animação da aba original
- se a geração falhar ou não retornar link, o frontend mantém o cadastro para nova tentativa, fecha a janela vazia e exibe erro com status HTTP, sem indicar pagamento pronto
- coleta o endereço de cobrança no cadastro e envia os campos para `customer.address` do iPag
- cria a reserva local em `payment_orders` no D1 antes de chamar o iPag
- atualiza a reserva para `registration_submitted` após o envio do cadastro
- atualiza a reserva para `paid` após a confirmação válida do webhook

#### Consulta de impostos e valor do curso

- Rota interna: `GET /api/impostos?cursoId=...&tipoPessoa=...&cnpj=...&cpf=...&municipio=...`; handler: `worker/worker-impostos.js`.
- `cursoId` é enviado pelo frontend com o valor fixo `TREIN-0001`, temporariamente, independentemente da turma selecionada. A rota aceita IDs de 1 a 20 caracteres. O Worker envia esse parâmetro e `dataCalculo` no formato `AAAA-MM-DD`, sempre com a data atual de `America/Sao_Paulo`, à URL do secret `url_impostos` por POST, no corpo JSON `{ cursoId, dataCalculo, tipoPessoa, cnpj, cpf, municipio }`. Para PJ o payload envia `cnpj` e para PF envia `cpf`, além do `municipio` do participante. A rota interna do site permanece GET.
- Autenticação upstream: header `x-ct-webhook-token` com o secret existente `POWER_AUTOMATE_WEBHOOK_TOKEN`. URL assinada e credencial ficam exclusivamente no Worker.
- Resposta: `{ cursoId, dataCalculo, moeda, quantidade, calculadoEm, calculoId, cenarios, cenarioAplicavel?, retencaoCanoasAplicavel?, cenarioSelecionado? }`. Cada cenário contém `{ tipo, descricao, valorCurso, retencoes, liquidoAPagar, impostos }`. Cada imposto contém `{ codigo, descricao, grupo, tipoFiscalAX, metodoBaseAX, unidade, aliquotaOuValor, baseCalculo, valor, valorComSinalAX, retido }`.
- Valores monetários e alíquotas são números JSON; `retido` é booleano. A tabela mostra somente a coluna do cenário aplicável ao cadastro, com o título de `descricao` (PF, PJ, PJ de Canoas ou COMEX), une impostos por `codigo` e `retido`, mostra valor e alíquota/unidade de cada cenário e informa a `quantidade` base da simulação. Valores ausentes em um cenário aparecem como traço. A tabela mantém apenas impostos e retenções, sem repetir as linhas de valor do curso e líquido a pagar; os valores de pagamento ficam no resumo. Os nomes dos impostos são exibidos sem repetir seus códigos.
- A resposta não é armazenada em cache. Método incorreto retorna 405; curso inválido, 400; configuração ausente, 500; falha, timeout ou contrato upstream inválido, 502 com mensagem genérica. A consulta tem timeout de 15 segundos e não segue redirects. Falhas retornam um código diagnóstico (`tax_upstream_http`, `tax_invalid_json`, `tax_invalid_response`, `tax_timeout` ou `tax_fetch_failed`); rejeições HTTP incluem `upstreamStatus` e, quando disponível, o código alfanumérico `upstreamCode`, sem mensagem ou corpo externo, URL ou credenciais. A interface exibe esse diagnóstico junto à opção de tentar novamente.
- O resumo e o iPag compartilham a regra de cálculo em `public/js/payment-pricing.js`: quando o Power Automate retorna `cenarioAplicavel`, `cenarioSelecionado` ou `retencaoCanoasAplicavel` (incluindo `cenarioAplicavel === "COMEX"` para cadastros estrangeiros), o portal respeita essa definição em vez de inferir retenção apenas pelo município. Como fallback quando esses campos não estiverem presentes, PF usa `PF`, PJ com cidade Canoas, estado RS e país BR usa `PJ_CANOAS` e as demais PJ usam `PJ`. O valor por vaga corresponde a `liquidoAPagar / quantidade`, arredondado para centavos, e o total multiplica esse valor por uma vaga PF ou por `vagasDesejadas` PJ. Apenas BRL é aceito para o pagamento.
- `POST /api/payment-link` recebe `expectedAmount` numérico com o total exibido. Após validar o Turnstile, o Worker consulta novamente a simulação com curso fixo `TREIN-0001` e data atual de São Paulo e calcula o preço independentemente do navegador. Divergência de preço retorna 409 antes de criar reserva ou link; a interface recarrega a simulação e pede nova confirmação. Simulação indisponível ou cenário sem preço impede gerar o link.

### 5.10 Fluxo ponta a ponta do checkout

```text
1. Cliente escolhe PF, PJ ou Via Token (Indicação parceiro ou Enviado corporativo)
2. Preenche cadastro, turma, módulos e, para PJ, vagas desejadas
3. Aceita os termos
4. PF/PJ escolhe Pix ou cartão
5. Worker consulta a simulação, calcula o total líquido do cenário e confere `expectedAmount` antes de criar o link no iPag
6. Cliente clica em "Pagar agora"
7. Tela abre o checkout iPag e consulta GET /api/payment-status a cada 5 segundos
8. iPag envia POST /api/webhooks/ipag/payment-confirmed
9. Worker valida assinatura, evento e status capturado
10. Worker registra a confirmação e envia o cadastro completo ao destino de `/api/register`
11. Frontend exibe sucesso após `confirmed`, sem reenviar o cadastro
12. Tela mostra "Inscrição realizada com sucesso"
```

O clique no link não envia o cadastro nem confirma o pagamento. Ele apenas inicia a espera pelo pagamento. A confirmação definitiva depende do webhook `TransactionCaptured` com status `8` (`CAPTURED`); somente então o cadastro é enviado. Parceiros e enviados corporativos com token não passam pelo checkout pago: concluem nos termos e enviam diretamente a `/api/register`, sem `formaPagamento`; ambos solicitam e enviam o endereço completo nos campos de endereço de cobrança, com um único campo de cidade na interface; o payload também mantém `cidade` com o valor de `cidadeCobranca` por compatibilidade. O handler aceita esses cadastros sem `paymentReference`; para TOKEN exige `tipoPessoa: "Enviado corporativo"` e token não vazio. A validação do token ocorre em `/api/validate-token` para Parceiro e `/api/validate-token-pj` para Inscrição com Token e a autorização definitiva da inscrição cabe ao fluxo de destino (`url_registro`).

A tabela `payment_orders` mantém a reserva/cadastro local e usa `payment_reference` para relacionar o link, o cadastro e o pagamento. A tabela `payment_events` permanece exclusiva para idempotência do webhook.

## 6. Rotas de API

- `GET/POST /api/turmas`
- `GET/POST /api/modulos`
- `GET/POST /api/parceiros`
- `POST /api/register`
- `POST /api/validate-token`
- `POST /api/validate-token-pj`
- `POST /api/confirmation`
- `POST /api/cancellation`
- `POST /api/attendance`
- `POST /api/generate-jwt-register-attendance`
- `POST /api/shorten-url`
- `GET /s/:code`
- `GET/POST /api/validate-name`
- `POST /api/validate-name-flow`
- `POST /api/validate-cpf-modulos-flow`
- `POST /api/validate-cpf-cnpj`
- `POST /api/payment-link`
- `POST /api/webhooks/ipag/payment-confirmed`
- `GET /api/payment-status?reference=...`
- `POST /api/prefill-link` (autenticada via `x-api-key` / `ADMIN_ACCESS_TOKEN`; grava no `URL_SHORTENER_KV` os dados das etapas anteriores e retorna link `?prefill=...` para abrir direto na etapa configurada, padrão etapa `4` — Termo de Inscrição — ou `5` / `"pagamento"` para abrir direto na Etapa 5 — Pagamento, assumindo termos aceitos e `vagasDesejadas: "1"` para PJ quando omitidos, como no fluxo de vaga conquistada na Lista de Espera)
- `GET /api/prefill?code=...` (retorna os dados pré-preenchidos salvos no KV para o portal)

O ambiente dev usa o binding D1 `PAYMENTS_DB`. As migrations devem ser aplicadas antes do deploy:

```powershell
npx wrangler d1 migrations apply centro-treinamentos-dev --config wrangler.dev.jsonc --remote
```

## 7. Integração com Power Automate

O padrão de integração do projeto é simples:

- o Worker lê uma `URL_*` configurada no ambiente
- recebe o payload do frontend
- reenvia o JSON ao webhook externo
- devolve status e corpo da resposta para a interface ou para o sistema chamador
- exige `API_KEY` e envia `x-api-key` para webhooks do Power Automate

Esse modelo aparece nos fluxos de:

- validação de nome
- validação de CPF e módulos
- confirmação
- cancelamento
- inscrição

O fluxo de pagamento usa o mesmo padrão de proxy, mas com Basic Auth (`IPAG_API_ID`/`IPAG_API_KEY`) em vez de `x-api-key`.

## 8. Variáveis de ambiente

- As secrets devem ser alteradas via CLI do Wrangler, sempre indicando o arquivo do ambiente:

```bash
npx wrangler secret put JWT_SECRET --config wrangler.dev.jsonc
npx wrangler secret put API_KEY --config wrangler.dev.jsonc
npx wrangler secret put ADMIN_ACCESS_TOKEN --config wrangler.dev.jsonc
npx wrangler secret put IPAG_API_ID --config wrangler.dev.jsonc
npx wrangler secret put IPAG_API_KEY --config wrangler.dev.jsonc
npx wrangler secret put POWER_AUTOMATE_PAYMENT_LINK_CREATED_URL --config wrangler.dev.jsonc
npx wrangler secret put POWER_AUTOMATE_WEBHOOK_TOKEN --config wrangler.dev.jsonc
npx wrangler secret put TURNSTILE_SECRET_KEY --config wrangler.dev.jsonc
npx wrangler secret put url_registro --config wrangler.dev.jsonc
npx wrangler secret put url_turmas --config wrangler.dev.jsonc
npx wrangler secret put url_modulos --config wrangler.dev.jsonc
npx wrangler secret put url_parceiros --config wrangler.dev.jsonc
npx wrangler secret put url_impostos --config wrangler.dev.jsonc
npx wrangler secret put url_token --config wrangler.dev.jsonc
npx wrangler secret put url_token_pj --config wrangler.dev.jsonc
npx wrangler secret put url_registro_presenca --config wrangler.dev.jsonc
npx wrangler secret put URL_VALIDATE_CPF_MODULOS --config wrangler.dev.jsonc
npx wrangler secret put URL_VALIDATE_CPF_CNPJ --config wrangler.dev.jsonc
npx wrangler secret put ATTENDANCE_WEBHOOK_URL --config wrangler.dev.jsonc
npx wrangler secret put CONFIRMATION_WEBHOOK_URL --config wrangler.dev.jsonc
npx wrangler secret put CANCELLATION_WEBHOOK_URL --config wrangler.dev.jsonc
npx wrangler secret put NAME_VALIDATION_WEBHOOK_URL --config wrangler.dev.jsonc
```

Para produção, use `--config wrangler.prod.jsonc`. Nunca use `wrangler.jsonc` para publicar um ambiente.

### 8.1 Secrets do Worker

Os valores devem permanecer somente no ambiente Cloudflare. As URLs de webhook também são tratadas como secrets porque podem conter identificadores ou credenciais no próprio endereço.

- `JWT_SECRET`: assina os JWTs dos links de confirmação, cancelamento e presença.
- `API_KEY`: chave compartilhada dos proxies/fluxos Power Automate, enviada como `x-api-key`.
- `ADMIN_ACCESS_TOKEN`: protege a API e a tela administrativa de pedidos.
- `IPAG_API_ID`: identificador da autenticação Basic Auth do iPag.
- `IPAG_API_KEY`: credencial Basic Auth do iPag e segredo do HMAC-SHA256 do webhook.
- `POWER_AUTOMATE_PAYMENT_LINK_CREATED_URL`: recebe o evento de link iPag criado.
- `POWER_AUTOMATE_WEBHOOK_TOKEN`: enviado no header `X-CT-Webhook-Token` aos fluxos de pagamento.
- `url_impostos`: URL assinada do POST de simulação de impostos e valor do curso; autentica com `POWER_AUTOMATE_WEBHOOK_TOKEN`.
- `TURNSTILE_SECRET_KEY`: valida no Worker os tokens do Cloudflare Turnstile.
- `url_registro`: recebe o cadastro completo após a confirmação do pagamento pelo webhook.
- `url_turmas`: consulta as turmas disponíveis.
- `url_modulos`: consulta os módulos da turma.
- `url_parceiros`: consulta os parceiros.
- `url_token`: valida o token de parceiro via POST `{ token }` com `x-api-key` de `API_KEY`.
- `url_token_pj`: valida o token gerado pela Pessoa Jurídica para Inscrição com Token. Recebe POST `{ token }` com `x-api-key` de `API_KEY`; mantém o contrato de resposta da validação existente (`data` booleano, `parceiro` e `turma` opcionais). Não há fallback para `url_token`.
- `url_registro_presenca`: URL legada/de fallback para registro de presença.
- `URL_VALIDATE_CPF_MODULOS`: valida CPF e módulos selecionados.
- `URL_VALIDATE_CPF_CNPJ`: URL do gatilho HTTP do fluxo `fg_Flow_Http_Validar_CPF_CNPJ` (`/validar_cpf_cnpj`), usado por `POST /api/validate-cpf-cnpj` com `x-api-key` de `API_KEY` e `{ cpf_cnpj }` como string para validar CPF/CNPJ e retornar dados da `FG_TRAININGCUSTOMER`.
- `ATTENDANCE_WEBHOOK_URL`: webhook principal de presença; usa `url_registro_presenca` como fallback.
- `CONFIRMATION_WEBHOOK_URL`: recebe confirmações de inscrição.
- `CANCELLATION_WEBHOOK_URL`: recebe cancelamentos; pode usar `CONFIRMATION_WEBHOOK_URL` como fallback.
- `NAME_VALIDATION_WEBHOOK_URL`: recebe a validação externa de nome.

### 8.2 Configurações públicas ou bindings

- `TURNSTILE_SITE_KEY`: chave pública enviada ao frontend; fica em `vars`, não é secret.
- `IPAG_BASE_URL`: endereço da API iPag, opcional; padrão `https://sandbox.ipag.com.br`.
- `IPAG_DEFAULT_DESCRIPTION` e `IPAG_LINK_EXPIRES_DAYS`: configurações opcionais dos links iPag.
- `URL_SHORTENER_KV`: binding de namespace KV, não é secret.
- `PAYMENTS_DB`: binding D1 usado para pedidos e idempotência, não é secret.

### 8.3 Variáveis do Worker

- As URLs de integração estão descritas em 8.1 porque são armazenadas como secrets.
- As configurações opcionais do iPag estão descritas em 8.2.
- o valor do link iPag vem da simulação de impostos: líquido por vaga do cenário aplicável multiplicado pelas vagas desejadas, conforme seção 5.9

O endpoint `POST /api/webhooks/ipag/payment-confirmed` valida o HMAC-SHA256 usando o body bruto, exige `X-Ipag-Event: TransactionCaptured`, `attributes.status.code = 8` e `status.message = CAPTURED`. Depois de persistir a confirmação localmente, responde imediatamente `200` ao iPag e encaminha uma única inscrição completa ao mesmo destino de `/api/register` (`url_registro`) em segundo plano. O payload combina os dados originais do cadastro, `paymentReference`, `tipoPessoa`, os dados do pagamento (`event`, `transaction_uuid`, `name`, `email`, `order_id`, `amount`, `status`, `payment_method`, `installments`, `captured_at`, `acquirer`) e todos os campos de endereço (`enderecoCobranca`, `numeroEnderecoCobranca`, `bairroCobranca`, `complementoCobranca`, `cidadeCobranca`, `estadoCobranca`, `paisCobranca` e `cepCobranca`), além dos headers `x-api-key` e `X-CT-Webhook-Token`.

O resultado do encaminhamento é registrado no D1 em `payment_events`: `completed` quando o fluxo de inscrição responde com `2xx` e `failed` quando há erro, indisponibilidade ou configuração ausente. Falhas do destino não alteram o `200` já enviado ao iPag; o reprocessamento deve usar o registro `failed`.

Após o encaminhamento bem-sucedido, o webhook grava a confirmação no KV. A tela consulta `GET /api/payment-status?reference=...` em intervalos de 5 segundos e só exibe "inscrição realizada com sucesso" após encontrar o status `confirmed`.

### 8.4 Idempotência obrigatória do pagamento

O mesmo webhook pode ser reenviado pelo iPag. Portanto, o fluxo deve ser idempotente e não pode enviar dois e-mails para a mesma transação.

- chave única: `transaction_uuid` do iPag, combinada com o evento `TransactionCaptured`
- registro oficial: D1, em tabela de eventos de pagamento com chave primária única
- duplicidade: retornar `200` sem reenviar ao Power Automate
- falhas: manter o evento em estado `processing` ou `failed` para permitir reprocessamento seguro
- Power Automate: deve repetir a validação por `transaction_uuid` ou `order_id` antes de enviar e-mail
- KV continua reservado para o status consultado pela tela; não é a fonte de garantia de unicidade

O binding e a migration do D1 já estão criados e aplicados no ambiente dev. O ambiente prod ainda precisa do banco, binding e migration equivalentes antes da publicação. O KV permanece reservado para o status da tela, não para garantir unicidade.

### 8.5 Bindings do Worker

- `URL_SHORTENER_KV`
- `PAYMENTS_DB` (D1 de idempotência; configurado no dev)

### 8.6 Segredos do deploy

- `CLOUDFLARE_API_TOKEN`: credencial usada pelo CI para autenticar a publicação na Cloudflare.
- `CLOUDFLARE_ACCOUNT_ID`: identifica a conta Cloudflare usada pelo CI.

Observações:

- `CANCELLATION_WEBHOOK_URL` pode cair para `CONFIRMATION_WEBHOOK_URL` como fallback.
- `ATTENDANCE_WEBHOOK_URL` pode cair para `url_registro_presenca` como fallback.
- `URL_SHORTENER_KV` é um binding de KV, não uma secret.
- `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` só são necessários para CI; o deploy padrão é manual pelo Wrangler.

## 9. Hospedagem

O site e o Worker ficam hospedados no ecossistema Cloudflare. Os acessos informados para os ambientes são:

- Ambiente de teste: `https://fg-centro-treinamentos-dev.svc-powerplatform-dev.workers.dev/`
- Ambiente de produção: `https://fg-centro-treinamentos-dev.svc-powerplatform-dev.workers.dev/`
- Dashboard da hospedagem: `https://dash.cloudflare.com/`

## 10. Interface e experiência do usuário

As telas do projeto foram desenhadas para cobrir contextos diferentes com a mesma base visual:

- wizard principal para inscrição
- tela simples para presença
- tela de confirmação por link
- tela de cancelamento por link
- suporte a PT, EN e ES
- feedback visual de sucesso, erro e carregamento
- tema claro e escuro

## 11. Configuração local

### Pré-requisitos

- Node.js 18+ (o workflow de deploy usa Node 22)
- Wrangler CLI
- acesso à Cloudflare para deploy

### Instalação

```bash
npm install
```

### Execução local

```bash
npx wrangler dev --config wrangler.dev.jsonc
```

### Teste rápido de API

```bash
curl -X POST http://127.0.0.1:8787/api/cancellation \
  -H "Content-Type: application/json" \
  -d '{"token":"SEU_JWT","cancellation":"Sim"}'
```

### Deploy manual

Não há deploy automático por push. O desenvolvedor deve publicar explicitamente o ambiente desejado:

```bash
# Desenvolvimento
npx wrangler deploy --config wrangler.dev.jsonc

# Produção
npx wrangler deploy --config wrangler.prod.jsonc
```

## 12. Regras técnicas do projeto

- manter os contratos de payload consistentes
- tratar `modules` como array real quando o fluxo exigir
- evitar duplicar lógica entre frontend e worker
- preservar o fluxo real das telas
- manter os proxys de Power Automate simples e previsíveis
- não criar uma segunda implementação para o que já existe

## 13. Critérios de aceite

- todas as páginas principais carregam corretamente
- os fluxos de inscrição, confirmação, cancelamento e presença funcionam com os contratos esperados
- os tokens JWT são processados sem perda de dados relevantes
- os webhooks de Power Automate recebem payloads no formato previsto
- o encurtador redireciona corretamente para a URL de destino
- o sistema se mantém responsivo e utilizável em desktop e mobile

## 14. Riscos e mitigação

- Mudança de requisitos: mitigar com validação recorrente do escopo e revisão antes de novas entregas
- Quebra de contrato de payload: mitigar com verificação de shape no frontend e no worker
- Falhas de integração externa: mitigar com fallback de webhook, tratamento de erro e logs claros
- Problemas de compatibilidade de interface: mitigar com testes das telas principais e revisão do suporte a temas e idiomas

## 15. Conclusão

A Plataforma de Treinamentos - Full Gauge é uma aplicação modular, baseada em Cloudflare Workers, com foco em inscrição, confirmação, cancelamento, presença, validações e automações externas. A separação entre frontend e Worker deixa o sistema fácil de manter e simples de evoluir.
