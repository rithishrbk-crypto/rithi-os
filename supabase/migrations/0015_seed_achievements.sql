-- =============================================================
-- 0015: Seed achievements catalog
-- =============================================================

insert into public.achievements (code, name, description, icon, xp_reward) values
  ('first_task', 'First Steps', 'Complete your first task', 'CheckCircle2', 10),
  ('task_streak_7', 'Week Warrior', 'Maintain a 7-day streak', 'Flame', 50),
  ('task_streak_30', 'Unstoppable', 'Maintain a 30-day streak', 'Flame', 200),
  ('first_project', 'Builder', 'Create your first project', 'Rocket', 20),
  ('first_milestone', 'Milestone Maker', 'Complete your first project milestone', 'Flag', 25),
  ('first_goal', 'Goal Setter', 'Create your first goal', 'Target', 15),
  ('pomodoro_10', 'Focused Mind', 'Complete 10 Pomodoro sessions', 'Timer', 75),
  ('level_5', 'Rising Star', 'Reach Level 5', 'Star', 50),
  ('level_10', 'RITHI Veteran', 'Reach Level 10', 'Trophy', 150),
  ('first_income', 'First Dollar', 'Log your first income transaction', 'IndianRupee', 20)
on conflict (code) do nothing;
