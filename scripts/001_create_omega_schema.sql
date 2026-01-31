-- Sistema Omega - Schema do Banco de Dados
-- Tabelas para gestao de RH e Financas

-- 1. Tabela de perfis de usuarios (extensao do auth.users)
-- Armazena permissoes por area do sistema
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  setor text,
  -- Permissoes por modulo (true = acesso permitido)
  perm_recursos_humanos boolean default false,
  perm_protocolo boolean default false,
  perm_funcionarios boolean default false,
  perm_eventos boolean default false,
  perm_cargos boolean default false,
  perm_financas boolean default false,
  perm_folha boolean default false,
  is_master boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

-- 2. Tabela de Cargos
create table if not exists public.cargos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  vinculo text,
  salario_contratual numeric(12,2),
  lei_ato text,
  regime_previdenciario text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.cargos enable row level security;
create policy "cargos_select_all" on public.cargos for select using (true);
create policy "cargos_insert_auth" on public.cargos for insert with check (auth.uid() is not null);
create policy "cargos_update_auth" on public.cargos for update using (auth.uid() is not null);

-- 3. Tabela de Funcionarios (Func_1)
-- Historico incremental - nunca apaga, so adiciona
create table if not exists public.funcionarios (
  id uuid primary key default gen_random_uuid(),
  data_modificacao timestamp with time zone default now(),
  matricula text unique,
  nome text not null,
  matricula_esocial text,
  cargo_id uuid references public.cargos(id),
  data_nascimento date,
  cpf text,
  sexo text check (sexo in ('Masculino', 'Feminino')),
  situacao text default 'Trabalhando' check (situacao in ('Trabalhando', 'Demitido', 'Afastado', 'Ferias')),
  admissao date,
  grupo_funcional text,
  secretaria text,
  -- Dados pessoais da FICHA
  onde_nasceu text,
  rg text,
  carteira_trabalho text,
  serie_carteira text,
  pis_pasep text,
  titulo_eleitor text,
  zona_eleitoral text,
  secao_eleitoral text,
  banco text,
  agencia text,
  conta text,
  digito_conta text,
  cep text,
  endereco text,
  numero_endereco text,
  email text,
  celular text,
  raca text check (raca in ('Amarela', 'Branca', 'Parda', 'Preta', 'Indigena')),
  escolaridade text,
  tem_pensao boolean default false,
  cpf_dependentes text,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default now()
);

alter table public.funcionarios enable row level security;
create policy "funcionarios_select_all" on public.funcionarios for select using (true);
create policy "funcionarios_insert_auth" on public.funcionarios for insert with check (auth.uid() is not null);
create policy "funcionarios_update_auth" on public.funcionarios for update using (auth.uid() is not null);

-- 4. Tabela de Historico de Funcionarios
create table if not exists public.funcionarios_historico (
  id uuid primary key default gen_random_uuid(),
  funcionario_id uuid references public.funcionarios(id) on delete cascade,
  data_edicao timestamp with time zone default now(),
  usuario_id uuid references auth.users(id),
  campo_alterado text not null,
  valor_antigo text,
  valor_novo text
);

alter table public.funcionarios_historico enable row level security;
create policy "historico_select_all" on public.funcionarios_historico for select using (true);
create policy "historico_insert_auth" on public.funcionarios_historico for insert with check (auth.uid() is not null);

-- 5. Tabela de Valores Fixos de Eventos (Fixo_Even_1)
create table if not exists public.eventos_valores_fixos (
  id uuid primary key default gen_random_uuid(),
  tab_rubr text,
  tipo_rubr text,
  nat_rub text,
  ins_prev_soc text,
  ins_irrf text,
  ins_fgts text,
  ins_cprp text
);

alter table public.eventos_valores_fixos enable row level security;
create policy "fixos_select_all" on public.eventos_valores_fixos for select using (true);

-- 6. Tabela de Eventos (Even_1)
create table if not exists public.eventos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  codigo text unique not null,
  tipo text check (tipo in ('Vencimento', 'Desconto')),
  inicio_validade date,
  descricao text,
  tab_rubr text,
  tipo_rubr text,
  nat_rub text,
  ins_prev_soc text,
  ins_irrf text,
  ins_fgts text,
  ins_cprp text,
  teto_remuneratorio boolean default false,
  -- Como calcular
  natureza_calculo text check (natureza_calculo in ('percentual_fixo', 'percentual_progressivo', 'valor_fixo', 'formula')),
  percentual numeric(5,2),
  valor_fixo numeric(12,2),
  formula text,
  base_calculo_evento_ids uuid[],
  -- Para quem aplicar (condicoes JSON)
  condicoes_aplicacao jsonb,
  -- Quando aplicar
  frequencia text check (frequencia in ('mensal', 'anual', 'condicional', 'sob_demanda')),
  meses_aplicacao integer[],
  ativo boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.eventos enable row level security;
create policy "eventos_select_all" on public.eventos for select using (true);
create policy "eventos_insert_auth" on public.eventos for insert with check (auth.uid() is not null);
create policy "eventos_update_auth" on public.eventos for update using (auth.uid() is not null);

-- 7. Tabela de Pagamentos (Pag_1)
create table if not exists public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid references public.eventos(id),
  funcionario_id uuid references public.funcionarios(id),
  matricula text,
  valor_evento numeric(12,2),
  periodo text, -- formato: Jan/2026
  data_fechamento timestamp with time zone,
  status text default 'calculado' check (status in ('calculado', 'fechado', 'enviado')),
  pasta text,
  created_at timestamp with time zone default now()
);

alter table public.pagamentos enable row level security;
create policy "pagamentos_select_all" on public.pagamentos for select using (true);
create policy "pagamentos_insert_auth" on public.pagamentos for insert with check (auth.uid() is not null);
create policy "pagamentos_update_auth" on public.pagamentos for update using (auth.uid() is not null);

-- 8. Tabela de Filtros Salvos do Resumo (Res_Filt_1)
create table if not exists public.filtros_resumo (
  id uuid primary key default gen_random_uuid(),
  nome_filtro text not null,
  f_evento text,
  nome text,
  cargo text,
  situacao text,
  grupo_funcional text,
  data_fechamento text,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default now()
);

alter table public.filtros_resumo enable row level security;
create policy "filtros_select_own" on public.filtros_resumo for select using (auth.uid() = created_by);
create policy "filtros_insert_own" on public.filtros_resumo for insert with check (auth.uid() = created_by);
create policy "filtros_delete_own" on public.filtros_resumo for delete using (auth.uid() = created_by);

-- 9. Tabela de Envios eSocial (eSoci_Re_1)
create table if not exists public.esocial_envios (
  id uuid primary key default gen_random_uuid(),
  tipo text check (tipo in ('S-1200', 'S-1202', 'S-1210')),
  pagamento_id uuid references public.pagamentos(id),
  funcionario_id uuid references public.funcionarios(id),
  periodo text,
  status text default 'aguardando_envio' check (status in ('aguardando_envio', 'aguardando_retorno', 'sucesso', 'erro')),
  mensagem_retorno text,
  data_envio timestamp with time zone,
  data_retorno timestamp with time zone,
  created_at timestamp with time zone default now()
);

alter table public.esocial_envios enable row level security;
create policy "esocial_select_all" on public.esocial_envios for select using (true);
create policy "esocial_insert_auth" on public.esocial_envios for insert with check (auth.uid() is not null);
create policy "esocial_update_auth" on public.esocial_envios for update using (auth.uid() is not null);

-- 10. Tabela de Setores (para Protocolo)
create table if not exists public.setores (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  descricao text,
  created_at timestamp with time zone default now()
);

alter table public.setores enable row level security;
create policy "setores_select_all" on public.setores for select using (true);
create policy "setores_insert_auth" on public.setores for insert with check (auth.uid() is not null);

-- 11. Tabela de Processos (Proc_1)
create table if not exists public.processos (
  id uuid primary key default gen_random_uuid(),
  numero_protocolo text unique not null,
  tipo_documento text check (tipo_documento in ('CPF', 'CNPJ')),
  numero_documento text,
  origem text,
  observacoes text,
  setor_atual_id uuid references public.setores(id),
  usuario_cadastrante_id uuid references auth.users(id),
  status text default 'aberto' check (status in ('aberto', 'em_tramitacao', 'finalizado', 'arquivado')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.processos enable row level security;
create policy "processos_select_all" on public.processos for select using (true);
create policy "processos_insert_auth" on public.processos for insert with check (auth.uid() is not null);
create policy "processos_update_auth" on public.processos for update using (auth.uid() is not null);

-- 12. Tabela de Tramitacoes
create table if not exists public.tramitacoes (
  id uuid primary key default gen_random_uuid(),
  processo_id uuid references public.processos(id) on delete cascade,
  setor_origem_id uuid references public.setores(id),
  setor_destino_id uuid references public.setores(id),
  usuario_remetente_id uuid references auth.users(id),
  usuario_destinatario_id uuid references auth.users(id),
  mensagem text,
  anexo_url text,
  tipo text check (tipo in ('tramitacao', 'mensagem')),
  status text default 'pendente' check (status in ('pendente', 'visualizado')),
  data_envio timestamp with time zone default now(),
  data_visualizacao timestamp with time zone,
  ordem integer default 1
);

alter table public.tramitacoes enable row level security;
create policy "tramitacoes_select_all" on public.tramitacoes for select using (true);
create policy "tramitacoes_insert_auth" on public.tramitacoes for insert with check (auth.uid() is not null);
create policy "tramitacoes_update_auth" on public.tramitacoes for update using (auth.uid() is not null);

-- 13. Tabela de Conversas do Chat IA
create table if not exists public.chat_mensagens (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid references auth.users(id) on delete cascade,
  role text check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamp with time zone default now()
);

alter table public.chat_mensagens enable row level security;
create policy "chat_select_own" on public.chat_mensagens for select using (auth.uid() = usuario_id);
create policy "chat_insert_own" on public.chat_mensagens for insert with check (auth.uid() = usuario_id);
create policy "chat_delete_own" on public.chat_mensagens for delete using (auth.uid() = usuario_id);

-- 14. Tabela de Links Compartilhados (para preenchimento de ficha)
create table if not exists public.links_compartilhados (
  id uuid primary key default gen_random_uuid(),
  funcionario_id uuid references public.funcionarios(id) on delete cascade,
  token text unique not null,
  expira_em timestamp with time zone not null,
  utilizado boolean default false,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default now()
);

alter table public.links_compartilhados enable row level security;
create policy "links_select_own" on public.links_compartilhados for select using (auth.uid() = created_by);
create policy "links_insert_own" on public.links_compartilhados for insert with check (auth.uid() = created_by);
create policy "links_update_all" on public.links_compartilhados for update using (true);

-- Trigger para criar perfil automaticamente ao criar usuario
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, is_master)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', new.email),
    -- Primeiro usuario e master
    (select count(*) = 0 from public.profiles)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Inserir alguns valores fixos iniciais para eventos
insert into public.eventos_valores_fixos (tab_rubr, tipo_rubr, nat_rub, ins_prev_soc, ins_irrf, ins_fgts, ins_cprp) values
  ('01', 'Provento', '1000', '11 - Mensal', '11 - Normal', '11 - Normal', '11 - Normal'),
  ('02', 'Desconto', '9000', '21 - Base', '21 - Base', '21 - Base', '21 - Base'),
  ('03', 'Informativo', '1500', '31 - Isento', '31 - Isento', '31 - Isento', '31 - Isento')
on conflict do nothing;

-- Inserir setores iniciais
insert into public.setores (nome, descricao) values
  ('Recursos Humanos', 'Departamento de Recursos Humanos'),
  ('Financeiro', 'Departamento Financeiro'),
  ('Administrativo', 'Departamento Administrativo'),
  ('Protocolo', 'Setor de Protocolo')
on conflict do nothing;
