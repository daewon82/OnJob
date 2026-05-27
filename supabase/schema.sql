-- OnJob MVP Database Schema
-- Supabase에서 실행하세요: Dashboard > SQL Editor

-- 사용자 프로필 테이블 (Supabase auth.users 확장)
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  nickname text not null,
  type text check (type in ('student', 'jobseeker', 'career_changer')),
  created_at timestamp with time zone default now()
);

-- 설문 답변
create table public.survey_answers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  question_key text not null,
  answer jsonb not null,  -- string or string[]
  created_at timestamp with time zone default now()
);

-- AI 직업 추천 결과
create table public.career_results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  career text not null,
  score integer not null check (score between 0 and 100),
  reason jsonb not null,  -- string[]
  rank integer not null check (rank between 1 and 3),
  created_at timestamp with time zone default now()
);

-- 미션 (액션 아이템)
create table public.missions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  career_result_id uuid references public.career_results(id) on delete cascade not null,
  title text not null,
  description text not null,
  period text check (period in ('today', 'week', 'month')) not null,
  estimated_time text,
  hint text,
  status text check (status in ('pending', 'in_progress', 'completed')) default 'pending',
  day integer not null default 1,
  created_at timestamp with time zone default now()
);

-- 미션 수행 로그
create table public.mission_logs (
  id uuid default gen_random_uuid() primary key,
  mission_id uuid references public.missions(id) on delete cascade not null,
  status text check (status in ('started', 'completed', 'skipped')) not null,
  created_at timestamp with time zone default now()
);

-- 피드백 로그
create table public.feedback_logs (
  id uuid default gen_random_uuid() primary key,
  mission_id uuid references public.missions(id) on delete cascade not null,
  interest_score integer check (interest_score between 1 and 5) not null,
  difficulty_score integer check (difficulty_score between 1 and 5) not null,
  flow_state boolean not null default false,
  memo text,
  created_at timestamp with time zone default now()
);

-- 구독 정보
create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null unique,
  plan text check (plan in ('free', 'premium')) default 'free',
  status text check (status in ('active', 'cancelled', 'expired')) default 'active',
  expires_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- AI 분석 로그 (재추천 이력)
create table public.ai_analysis_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  trigger text check (trigger in ('survey', 'feedback')) not null,
  input_data jsonb not null,
  output_data jsonb not null,
  created_at timestamp with time zone default now()
);

-- RLS (Row Level Security) 활성화
alter table public.users enable row level security;
alter table public.survey_answers enable row level security;
alter table public.career_results enable row level security;
alter table public.missions enable row level security;
alter table public.mission_logs enable row level security;
alter table public.feedback_logs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.ai_analysis_logs enable row level security;

-- RLS 정책: 본인 데이터만 접근 가능
create policy "Users can view own data" on public.users for select using (auth.uid() = id);
create policy "Users can update own data" on public.users for update using (auth.uid() = id);

create policy "Users can manage own survey answers" on public.survey_answers for all using (auth.uid() = user_id);
create policy "Users can manage own career results" on public.career_results for all using (auth.uid() = user_id);
create policy "Users can manage own missions" on public.missions for all using (auth.uid() = user_id);
create policy "Users can manage own mission logs" on public.mission_logs for all
  using (exists (select 1 from public.missions m where m.id = mission_id and m.user_id = auth.uid()));
create policy "Users can manage own feedback" on public.feedback_logs for all
  using (exists (select 1 from public.missions m where m.id = mission_id and m.user_id = auth.uid()));
create policy "Users can manage own subscription" on public.subscriptions for all using (auth.uid() = user_id);
create policy "Users can view own analysis logs" on public.ai_analysis_logs for all using (auth.uid() = user_id);

-- 회원가입 시 users 레코드 자동 생성 트리거
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email, nickname)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email, '@', 1))
  );
  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'free', 'active');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
