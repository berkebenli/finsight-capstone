-- Create a table for public profiles using Supabase authentication
create table public.profiles (
  id uuid not null references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone,

  primary key (id)
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Create policies
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Create a reusable function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create categories table (önce, çünkü diğer tablolar referans alacak)
create table public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  created_at timestamp with time zone default now()
);

-- Enable RLS for categories
alter table public.categories enable row level security;

-- Policies for categories
create policy "Users can view their own categories."
  on categories for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own categories."
  on categories for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own categories."
  on categories for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own categories."
  on categories for delete
  using ( auth.uid() = user_id );

-- Create mood tags table
create table public.mood_tags (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  emoji text,
  color_code text,
  created_at timestamp with time zone default now()
);

-- Enable RLS for mood tags
alter table public.mood_tags enable row level security;

-- Policies for mood tags
create policy "Users can view their own mood tags."
  on mood_tags for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own mood tags."
  on mood_tags for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own mood tags."
  on mood_tags for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own mood tags."
  on mood_tags for delete
  using ( auth.uid() = user_id );

-- Create transactions table
create table public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  amount numeric not null,
  type text not null check (type in ('income', 'expense')),
  description text,
  category_id uuid references public.categories(id) on delete set null,
  mood_tag_id uuid references public.mood_tags(id) on delete set null,
  sentiment_score numeric default 0.5,
  spending_nature text,
  created_at timestamp with time zone default now()
);

-- Enable RLS for transactions
alter table public.transactions enable row level security;

-- Policies for transactions
create policy "Users can view their own transactions."
  on transactions for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own transactions."
  on transactions for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own transactions."
  on transactions for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own transactions."
  on transactions for delete
  using ( auth.uid() = user_id );

-- Create budgets table
create table public.budgets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  limit_amount numeric not null,
  spent_amount numeric default 0,
  period text default 'monthly',
  created_at timestamp with time zone default now()
);

-- Enable RLS for budgets
alter table public.budgets enable row level security;

-- Policies for budgets
create policy "Users can view their own budgets."
  on budgets for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own budgets."
  on budgets for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own budgets."
  on budgets for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own budgets."
  on budgets for delete
  using ( auth.uid() = user_id );

-- Create goals table
create table public.goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  target_amount numeric not null,
  current_amount numeric default 0,
  deadline date,
  status text default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamp with time zone default now()
);

-- Enable RLS for goals
alter table public.goals enable row level security;

-- Policies for goals
create policy "Users can view their own goals."
  on goals for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own goals."
  on goals for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own goals."
  on goals for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own goals."
  on goals for delete
  using ( auth.uid() = user_id );

-- Create notifications table
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text default 'info' check (type in ('info', 'warning', 'success')),
  is_read boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable RLS for notifications
alter table public.notifications enable row level security;

-- Policies for notifications
create policy "Users can view their own notifications."
  on notifications for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own notifications."
  on notifications for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own notifications."
  on notifications for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own notifications."
  on notifications for delete
  using ( auth.uid() = user_id );

-- Create analytics table
create table public.analytics (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  period text not null, -- e.g., '2024-01' for monthly
  total_income numeric default 0,
  total_expense numeric default 0,
  category_breakdown jsonb, -- JSON object like {"food": 500, "transport": 200}
  sentiment_avg numeric default 0.5,
  created_at timestamp with time zone default now(),
  unique(user_id, period) -- One entry per user per period
);

-- Enable RLS for analytics
alter table public.analytics enable row level security;

-- Policies for analytics
create policy "Users can view their own analytics."
  on analytics for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own analytics."
  on analytics for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own analytics."
  on analytics for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own analytics."
  on analytics for delete
  using ( auth.uid() = user_id );

-- Function to update analytics on transaction insert
create or replace function public.update_analytics_on_transaction()
returns trigger as $$
declare
  period_text text;
begin
  period_text := to_char(new.created_at, 'YYYY-MM');

  insert into public.analytics (user_id, period, total_income, total_expense)
  values (new.user_id, period_text,
          case when new.type = 'income' then new.amount else 0 end,
          case when new.type = 'expense' then new.amount else 0 end)
  on conflict (user_id, period)
  do update set
    total_income = analytics.total_income + case when new.type = 'income' then new.amount else 0 end,
    total_expense = analytics.total_expense + case when new.type = 'expense' then new.amount else 0 end;

  return new;
end;
$$ language plpgsql security definer;

-- Trigger for analytics update
create trigger trigger_update_analytics
  after insert on public.transactions
  for each row execute function public.update_analytics_on_transaction();
