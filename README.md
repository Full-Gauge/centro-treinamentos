# Plataforma de Treinamentos - Full Gauge

O código-fonte está em [Full-Gauge/centro-treinamentos](https://github.com/Full-Gauge/centro-treinamentos).

## Visão geral

Plataforma de treinamentos da Full Gauge com:

- inscrição
- confirmação de inscrição
- cancelamento de inscrição
- registro de presença
- geração de links com JWT
- encurtamento e redirecionamento de URLs
- consulta de turmas, módulos e parceiros
- geração de link de pagamento (Pix e cartão) via iPag
- persistência de reservas e pagamentos no Cloudflare D1

O sistema roda em Cloudflare Workers, com frontend estático em `public/` e rotas serverless em `src/index.js`.

### Testes obrigatórios

O contrato para agentes de desenvolvimento está em [`AGENTS.md`](AGENTS.md). O gate único de verificação executa os testes Playwright e confere o diff.

Toda alteração que mudar o fluxo da interface deve passar pelos testes Playwright antes do deploy:

```powershell
npm install
npx playwright install chromium
npm run test:unit
npm test
npm run verify
```

Para depurar visualmente:

```powershell
npm run test:e2e:headed
npm run test:e2e:ui
```

Os comandos oficiais de publicação executam `npm run verify` automaticamente:

```powershell
npm run deploy:dev
npm run deploy:prod
```

## Documentação do escopo

O arquivo [`docs/escopo-projeto.md`](docs/escopo-projeto.md) é a referência oficial de escopo e arquitetura do projeto.

Atualize esse documento sempre que uma entrega mudar:

- arquitetura
- rotas
- contratos de payload
- variáveis de ambiente
- integrações
- fluxos principais
- critérios de aceite

Não é necessário atualizar o escopo para refatorações internas, ajustes de estilo ou correções sem impacto documentado no comportamento do projeto.

O modelo oficial para solicitar alterações é [`prompt-pattern.md`](prompt-pattern.md).

## Secrets e configurações por ambiente

Os secrets do Worker devem ser alterados via CLI do Wrangler, usando a configuração do ambiente correto. Nunca registre os valores no repositório, em prompts, logs ou tickets. Execute os comandos abaixo para cada ambiente necessário:

```powershell
# Segurança e autenticação
npx wrangler secret put JWT_SECRET --config wrangler.dev.jsonc
npx wrangler secret put API_KEY --config wrangler.dev.jsonc
npx wrangler secret put ADMIN_ACCESS_TOKEN --config wrangler.dev.jsonc

# Integração iPag
npx wrangler secret put IPAG_API_ID --config wrangler.dev.jsonc
npx wrangler secret put IPAG_API_KEY --config wrangler.dev.jsonc

# Integrações Power Automate
npx wrangler secret put POWER_AUTOMATE_PAYMENT_LINK_CREATED_URL --config wrangler.dev.jsonc
npx wrangler secret put POWER_AUTOMATE_WEBHOOK_TOKEN --config wrangler.dev.jsonc

# Validação humana
npx wrangler secret put TURNSTILE_SECRET_KEY --config wrangler.dev.jsonc

# Proxies e integrações auxiliares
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

Para produção, repita o comando trocando `wrangler.dev.jsonc` por `wrangler.prod.jsonc`.

Os significados, responsabilidades, fallbacks e distinções entre secrets, variáveis públicas e bindings estão documentados em [`docs/escopo-projeto.md`](docs/escopo-projeto.md), seção 8. Não duplique essa lista aqui.

### O que é obrigatório

Para o fluxo principal de inscrição e pagamento funcionar, configure pelo menos:

- `JWT_SECRET`
- `API_KEY`
- `IPAG_API_ID`
- `IPAG_API_KEY`
- `POWER_AUTOMATE_WEBHOOK_TOKEN`
- `TURNSTILE_SECRET_KEY`
- `url_turmas`, `url_modulos`, `url_registro`, `url_token`, `url_token_pj` e `url_parceiros`
- binding `PAYMENTS_DB` com as migrations aplicadas
- binding `URL_SHORTENER_KV`

Para enviar o link de pagamento por e-mail, configure também:

- `POWER_AUTOMATE_PAYMENT_LINK_CREATED_URL`

Para acessar a tela administrativa `/admin.html`, configure:

- `ADMIN_ACCESS_TOKEN`

Depois de gerar o documento Word, copie o arquivo final para:

`U:\TI\Desenvolvimentos\Em Andamento\Marketing - Plataforma Gestão CT\Documentação`

### Como gerar o documento

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\generate-project-scope-docx.ps1
```

O arquivo é salvo em:

```text
.artifacts\escopo-projeto.docx
```

Depois, copie esse arquivo para a pasta da documentação da empresa.

## Ambientes e hospedagem

### Fluxo do checkout

Após aceitar os termos, PF e PJ escolhem Pix ou cartão e recebem um link iPag. O resumo e a cobrança usam o valor líquido por vaga retornado pela simulação de impostos: PF paga uma vaga e PJ paga as vagas desejadas. Ao abrir o link, a tela aguarda o pagamento e consulta `GET /api/payment-status`. Somente após a confirmação pelo webhook `POST /api/webhooks/ipag/payment-confirmed` o cadastro completo é enviado ao destino de `/api/register`.

O webhook valida HMAC-SHA256, `TransactionCaptured`, status `8`/`CAPTURED` e encaminha uma única vez ao mesmo destino de `/api/register` (`url_registro`) o cadastro completo junto com os dados de pagamento, `paymentReference`, `tipoPessoa` e todos os campos de endereço da reserva. A inscrição só aparece como realizada após o status `confirmed`.

Idempotência é obrigatória: o mesmo `transaction_uuid` não pode gerar mais de um processamento ou e-mail. O Worker usa D1 com chave única para bloquear duplicidades; o KV é usado apenas para o status exibido pela tela. O D1 de dev já está configurado; produção precisa do binding e da migration equivalentes.

### Observações

- `CANCELLATION_WEBHOOK_URL` pode cair para `CONFIRMATION_WEBHOOK_URL` como fallback.
- `ATTENDANCE_WEBHOOK_URL` pode cair para `url_registro_presenca` como fallback.
- `URL_SHORTENER_KV` é um binding de KV, não uma secret.
- `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` são usados apenas se o deploy for executado por CI; o fluxo padrão deste projeto é o deploy manual pelo Wrangler.

Para a descrição completa da configuração do Worker e dos secrets de CI, consulte [`docs/escopo-projeto.md`](docs/escopo-projeto.md), seção 8.

O endpoint público do webhook iPag é `POST /api/webhooks/ipag/payment-confirmed`. Cadastre a URL completa do Worker no iPag. O Worker valida a assinatura HMAC-SHA256 sobre o corpo bruto, exige `X-Ipag-Event: TransactionCaptured`, `attributes.status.code = 8` e `status.message = CAPTURED`. Após a confirmação, encaminha o cadastro completo e os dados de pagamento ao destino `url_registro`, usando os headers `x-api-key` e `X-CT-Webhook-Token`. A tela consulta `GET /api/payment-status?reference=...` até mostrar a inscrição como realizada com sucesso.

## Hospedagem

- Ambiente de teste: `https://fg-centro-treinamentos-dev.svc-powerplatform-dev.workers.dev/`
- Ambiente de produção: `https://fg-centro-treinamentos-dev.svc-powerplatform-dev.workers.dev/`
- Dashboard da hospedagem: `https://dash.cloudflare.com/`

## Guia rápido

- `docs/escopo-projeto.md`: escopo técnico e arquitetura
- `prompt-pattern.md`: modelo oficial de prompt para este projeto
- `AGENTS.md`: contrato operacional para agentes de desenvolvimento
- `.agents/`: regras técnicas especializadas para agentes
- `scripts/generate-project-scope-docx.ps1`: geração do DOCX em `.artifacts\escopo-projeto.docx`
- `wrangler.dev.jsonc` / `wrangler.prod.jsonc`: configs de deploy por ambiente
- `.agents/*.md`: skills do projeto (Ponytail, convenções, segurança e Cloudflare Workers)

## Configuração local

Requisito: Node.js 24 LTS. A versão está registrada em `.nvmrc` e no campo `engines` do `package.json`.

```bash
nvm use
npm install
npx wrangler dev --config wrangler.dev.jsonc
```

## Deploy manual

Não há deploy automático por push. Publique somente executando explicitamente o comando correspondente ao ambiente; o gate de verificação roda antes do deploy:

```bash
# Desenvolvimento
npm run deploy:dev

# Produção
npm run deploy:prod
```

`wrangler.dev.jsonc` publica no Worker `fg-centro-treinamentos-dev`. `wrangler.prod.jsonc` publica no Worker `fg-centro-treinamentos`.
