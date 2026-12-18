# Esconderijo TCG

Sistema web (dark mode) da loja de cartas Pokémon: cadastro de clientes, vendas com várias cartas, gráficos e relatórios.
Front-end estático + Supabase (Auth por e-mail e Postgres com RLS) + servidor Node puro, sem dependências.

## Arquivos (todos na raiz)

`index.html`, `shim.js`, `favicon.svg`, `server.js`, `package.json`, `render.yaml`, `README.md`

## 1. Configurar o Supabase

1. Crie um projeto em <https://supabase.com>.
2. Abra **SQL Editor** e execute o script abaixo.

```sql
create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  cpf text,
  idade int,
  whatsapp text,
  pokemon_favorito text,
  criado_em timestamptz not null default now()
);

create table if not exists public.vendas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  data_venda date not null default current_date,
  valor_pago numeric(12,2) not null default 0,
  forma_pagamento text not null check (forma_pagamento in ('Pix','Dinheiro','Cartão','Troca')),
  criado_em timestamptz not null default now()
);

create table if not exists public.itens_venda (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  venda_id uuid not null references public.vendas(id) on delete cascade,
  quantidade int not null default 1 check (quantidade > 0),
  pokemon_nome text not null,
  numeracao text,
  colecao text,
  epoca text,
  tipo text,
  estilo text,
  artista text,
  idioma text,
  estado_conservacao text
);

create table if not exists public.snapshots_relatorios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  filtros_json jsonb not null default '{}'::jsonb,
  metricas_json jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

create index if not exists vendas_user_data_idx on public.vendas (user_id, data_venda);
create index if not exists itens_venda_venda_idx on public.itens_venda (venda_id);
create index if not exists clientes_user_idx on public.clientes (user_id);

-- RLS: cada usuário vê e altera somente os próprios registros
alter table public.clientes enable row level security;
alter table public.vendas enable row level security;
alter table public.itens_venda enable row level security;
alter table public.snapshots_relatorios enable row level security;

create policy "clientes_dono" on public.clientes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "vendas_dono" on public.vendas for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "itens_venda_dono" on public.itens_venda for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "snapshots_dono" on public.snapshots_relatorios for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
```

3. **Authentication → Providers**: mantenha **Email** habilitado (senha e magic link/OTP).
4. **Authentication → URL Configuration**: em *Site URL* coloque a URL do Render (ex.: `https://esconderijo-tcg.onrender.com`) e adicione também em *Redirect URLs* essa URL e `http://localhost:3000`. Sem isso o link do e-mail não volta para o site.
5. Se quiser entrar logo após o cadastro, desative **Confirm email** (opcional).
6. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.
   A chave anon é pública por desenho; a proteção dos dados vem das políticas RLS acima. Nunca use a `service_role` neste projeto.

## 2. Uso local

```bash
export SUPABASE_URL="https://SEU-PROJETO.supabase.co"
export SUPABASE_ANON_KEY="sua-chave-anon"
node server.js
# abra http://localhost:3000
```

No Windows (PowerShell): `$env:SUPABASE_URL="..."; $env:SUPABASE_ANON_KEY="..."; node server.js`

Se as variáveis não estiverem definidas, o site mostra um aviso vermelho explicando o que falta.

## 3. Deploy no GitHub + Render

1. Suba os 7 arquivos na raiz de um repositório do GitHub (sem pastas).
2. No Render: **New → Blueprint** (ou **Web Service**) apontando para o repositório. O `render.yaml` já define `buildCommand: echo`, `startCommand: node server.js` e `healthCheckPath: /healthz`.
3. Em **Environment**, preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
4. Depois do deploy, acesse a URL do serviço e crie sua conta.

## Como o sistema funciona

- **Novo Cliente**: cadastro (CPF e WhatsApp com máscara) e lista com editar/excluir.
- **Nova Venda**: cliente, data, valor pago, forma de pagamento e várias cartas por venda. O histórico tem busca e filtros.
- **Gráficos e Relatórios**: cards de resumo e 10 gráficos, com filtro por período. O faturamento por carta é o valor pago da venda dividido pela quantidade de cartas e multiplicado pela quantidade do item.
- **Salvar Relatório no Supabase**: grava um snapshot em `snapshots_relatorios`, que pode ser reaberto depois sem recalcular.
- **Exportar CSV** (separador `;`, abre direto no Excel) e **Backup/Restore JSON**. O restore adiciona os dados do arquivo, sem apagar os existentes.
- **Dados de exemplo**: botões no topo, disponíveis só após o login. Os clientes de exemplo terminam com "(exemplo)", e **Limpar exemplo** remove eles e suas vendas.

## Licença

MIT
