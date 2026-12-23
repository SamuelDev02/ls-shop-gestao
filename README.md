# LS SHOP Gestão — pacote inicial

Este é o código-fonte inicial de um aplicativo web instalável (PWA-ready) para a LS SHOP. Ele **não está publicado nem conectado a um banco ainda**.

## O que já está incluído
- Interface responsiva com identidade preta/dourada.
- Login Supabase e lista de e-mails permitidos no cliente.
- Estoque básico com cadastro de aparelhos.
- Registro básico de vendas e despesas.
- Painel com faturamento, lucro bruto, investimento em estoque e despesas.
- SQL inicial com tabelas, RLS e trilha básica de auditoria.

## O que falta antes de uso real
- Criar projeto Supabase e executar `supabase/schema.sql`.
- Configurar variáveis `.env`.
- Criar/confirmar os dois usuários no Supabase Auth.
- Publicar em hospedagem HTTPS e configurar domínio.
- Validar segurança, backups, regras de exclusão e testes.
- Completar fluxo de trocas, recebíveis parcelados, taxas de cartão, caixa, fornecedores, clientes, relatórios e exportação.
- Adicionar PWA/manifest e estratégia de instalação na tela inicial.

## Configuração técnica
1. Instale Node.js LTS em um computador.
2. Crie um projeto no Supabase.
3. No SQL Editor do Supabase, execute `supabase/schema.sql`.
4. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
5. Execute `npm install` e `npm run dev`.
6. Para publicar, gere com `npm run build` e publique a pasta `dist` em um host HTTPS (por exemplo, Vercel ou Netlify).

## Acessos previstos
- samoel12062002@gmail.com
- lucaszardinello@gmail.com

Os e-mails são apenas uma lista de autorização prevista no projeto. Isso **não cria contas nem envia convites**. Cadastre os usuários manualmente em Authentication no Supabase e exija confirmação de e-mail.

## Aviso financeiro
O lucro mostrado nesta versão é preliminar: preço de venda menos custo registrado, e o painel subtrai despesas cadastradas. Ainda não considera automaticamente taxas, fretes, custos de parcelamento, trocas ou recebimentos futuros. Não use para fechamento contábil sem validar os cálculos.
