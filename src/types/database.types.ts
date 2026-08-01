/**
 * Hand-authored to mirror `supabase/migrations/*.sql`.
 * Once a real Supabase project exists, regenerate with:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type PriorityLevel = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "todo" | "in_progress" | "done" | "archived";
export type TaskCategory = "college" | "project" | "freelance" | "startup" | "personal" | "health" | "other";
export type RecurrenceRule = "none" | "daily" | "weekdays" | "weekly" | "monthly";
export type ProjectStatus = "idea" | "planning" | "in_progress" | "on_hold" | "completed" | "archived";
export type LeadStage = "new" | "contacted" | "proposal_sent" | "negotiating" | "won" | "lost";
export type ProposalStatus = "draft" | "sent" | "viewed" | "accepted" | "rejected";
export type PaymentStatus = "pending" | "partial" | "paid" | "overdue";
export type GoalTimeframe = "daily" | "weekly" | "monthly" | "yearly";
export type EventType = "assignment" | "meeting" | "hackathon" | "project_deadline" | "goal" | "personal" | "exam";
export type XpSource = "task" | "assignment" | "project_milestone" | "goal" | "pomodoro" | "streak_bonus" | "manual";
export type ChallengePeriod = "weekly" | "monthly";
export type TransactionType = "income" | "expense" | "savings";
export type AiRole = "user" | "assistant" | "system";
export type CredentialService = "github" | "firebase" | "supabase" | "vercel" | "openai" | "anthropic" | "openrouter" | "gemini" | "other";
export type DeploymentEnv = "production" | "preview" | "development";
export type NotificationType = "deadline" | "achievement" | "reminder" | "system" | "streak";

type TableDef<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      profiles: TableDef<
        {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          email: string | null;
          headline: string | null;
          timezone: string;
          theme_preference: string;
          xp_total: number;
          level: number;
          streak_count: number;
          last_active_date: string | null;
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          email?: string | null;
          headline?: string | null;
          timezone?: string;
          theme_preference?: string;
          xp_total?: number;
          level?: number;
          streak_count?: number;
          last_active_date?: string | null;
          onboarded?: boolean;
        }
      >;
      subjects: TableDef<
        {
          id: string;
          user_id: string;
          name: string;
          code: string | null;
          instructor: string | null;
          color: string | null;
          credits: number | null;
          semester: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          name: string;
          code?: string | null;
          instructor?: string | null;
          color?: string | null;
          credits?: number | null;
          semester?: string | null;
        }
      >;
      assignments: TableDef<
        {
          id: string;
          user_id: string;
          subject_id: string | null;
          title: string;
          description: string | null;
          priority: PriorityLevel;
          status: TaskStatus;
          deadline: string | null;
          ai_summary: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          title: string;
          description?: string | null;
          priority?: PriorityLevel;
          status?: TaskStatus;
          deadline?: string | null;
          ai_summary?: string | null;
        }
      >;
      assignment_attachments: TableDef<
        {
          id: string;
          assignment_id: string;
          user_id: string;
          file_name: string;
          file_path: string;
          file_size: number | null;
          mime_type: string | null;
          created_at: string;
        },
        {
          id?: string;
          assignment_id: string;
          user_id: string;
          file_name: string;
          file_path: string;
          file_size?: number | null;
          mime_type?: string | null;
        }
      >;
      notes: TableDef<
        {
          id: string;
          user_id: string;
          subject_id: string | null;
          title: string;
          content: string | null;
          pdf_path: string | null;
          pinned: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          title: string;
          content?: string | null;
          pdf_path?: string | null;
          pinned?: boolean;
        }
      >;
      attendance_records: TableDef<
        {
          id: string;
          user_id: string;
          subject_id: string;
          class_date: string;
          attended: boolean;
          note: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id: string;
          class_date: string;
          attended?: boolean;
          note?: string | null;
        }
      >;
      exam_countdowns: TableDef<
        {
          id: string;
          user_id: string;
          subject_id: string | null;
          title: string;
          exam_date: string;
          location: string | null;
          syllabus_notes: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          title: string;
          exam_date: string;
          location?: string | null;
          syllabus_notes?: string | null;
        }
      >;
      internal_marks: TableDef<
        {
          id: string;
          user_id: string;
          subject_id: string;
          assessment_name: string;
          marks_obtained: number;
          marks_total: number;
          assessment_date: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id: string;
          assessment_name: string;
          marks_obtained: number;
          marks_total: number;
          assessment_date?: string | null;
        }
      >;
      tasks: TableDef<
        {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          category: TaskCategory;
          priority: PriorityLevel;
          status: TaskStatus;
          scheduled_date: string | null;
          scheduled_time: string | null;
          duration_minutes: number | null;
          recurrence: RecurrenceRule;
          parent_task_id: string | null;
          sort_order: number;
          xp_value: number;
          completed_at: string | null;
          linked_project_id: string | null;
          linked_assignment_id: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          category?: TaskCategory;
          priority?: PriorityLevel;
          status?: TaskStatus;
          scheduled_date?: string | null;
          scheduled_time?: string | null;
          duration_minutes?: number | null;
          recurrence?: RecurrenceRule;
          parent_task_id?: string | null;
          sort_order?: number;
          xp_value?: number;
          completed_at?: string | null;
          linked_project_id?: string | null;
          linked_assignment_id?: string | null;
        }
      >;
      pomodoro_sessions: TableDef<
        {
          id: string;
          user_id: string;
          task_id: string | null;
          started_at: string;
          ended_at: string | null;
          focus_minutes: number;
          break_minutes: number;
          completed: boolean;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          task_id?: string | null;
          started_at?: string;
          ended_at?: string | null;
          focus_minutes?: number;
          break_minutes?: number;
          completed?: boolean;
        }
      >;
      daily_reviews: TableDef<
        {
          id: string;
          user_id: string;
          review_date: string;
          wins: string | null;
          challenges: string | null;
          tomorrow_focus: string | null;
          mood_rating: number | null;
          productivity_score: number | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          review_date: string;
          wins?: string | null;
          challenges?: string | null;
          tomorrow_focus?: string | null;
          mood_rating?: number | null;
          productivity_score?: number | null;
        }
      >;
      projects: TableDef<
        {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          tech_stack: string[];
          status: ProjectStatus;
          priority: PriorityLevel;
          deadline: string | null;
          progress: number;
          github_url: string | null;
          live_url: string | null;
          cover_image_path: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          tech_stack?: string[];
          status?: ProjectStatus;
          priority?: PriorityLevel;
          deadline?: string | null;
          progress?: number;
          github_url?: string | null;
          live_url?: string | null;
          cover_image_path?: string | null;
        }
      >;
      project_milestones: TableDef<
        {
          id: string;
          project_id: string;
          user_id: string;
          title: string;
          due_date: string | null;
          completed: boolean;
          sort_order: number;
          created_at: string;
        },
        {
          id?: string;
          project_id: string;
          user_id: string;
          title: string;
          due_date?: string | null;
          completed?: boolean;
          sort_order?: number;
        }
      >;
      project_kanban_columns: TableDef<
        {
          id: string;
          project_id: string;
          user_id: string;
          name: string;
          sort_order: number;
          created_at: string;
        },
        {
          id?: string;
          project_id: string;
          user_id: string;
          name: string;
          sort_order?: number;
        }
      >;
      project_kanban_cards: TableDef<
        {
          id: string;
          column_id: string;
          project_id: string;
          user_id: string;
          title: string;
          description: string | null;
          priority: PriorityLevel;
          sort_order: number;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          column_id: string;
          project_id: string;
          user_id: string;
          title: string;
          description?: string | null;
          priority?: PriorityLevel;
          sort_order?: number;
        }
      >;
      project_bugs: TableDef<
        {
          id: string;
          project_id: string;
          user_id: string;
          title: string;
          description: string | null;
          severity: PriorityLevel;
          status: TaskStatus;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          project_id: string;
          user_id: string;
          title: string;
          description?: string | null;
          severity?: PriorityLevel;
          status?: TaskStatus;
        }
      >;
      project_ideas: TableDef<
        { id: string; project_id: string; user_id: string; content: string; created_at: string },
        { id?: string; project_id: string; user_id: string; content: string }
      >;
      project_notes: TableDef<
        { id: string; project_id: string; user_id: string; content: string; created_at: string },
        { id?: string; project_id: string; user_id: string; content: string }
      >;
      project_images: TableDef<
        {
          id: string;
          project_id: string;
          user_id: string;
          image_path: string;
          caption: string | null;
          created_at: string;
        },
        { id?: string; project_id: string; user_id: string; image_path: string; caption?: string | null }
      >;
      project_versions: TableDef<
        {
          id: string;
          project_id: string;
          user_id: string;
          version_label: string;
          changelog: string | null;
          released_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          project_id: string;
          user_id: string;
          version_label: string;
          changelog?: string | null;
          released_at?: string | null;
        }
      >;
      clients: TableDef<
        {
          id: string;
          user_id: string;
          name: string;
          company: string | null;
          email: string | null;
          phone: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          name: string;
          company?: string | null;
          email?: string | null;
          phone?: string | null;
          notes?: string | null;
        }
      >;
      leads: TableDef<
        {
          id: string;
          user_id: string;
          client_id: string | null;
          title: string;
          source: string | null;
          stage: LeadStage;
          estimated_value: number | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          client_id?: string | null;
          title: string;
          source?: string | null;
          stage?: LeadStage;
          estimated_value?: number | null;
        }
      >;
      meetings: TableDef<
        {
          id: string;
          user_id: string;
          client_id: string | null;
          lead_id: string | null;
          title: string;
          scheduled_at: string;
          location: string | null;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          client_id?: string | null;
          lead_id?: string | null;
          title: string;
          scheduled_at: string;
          location?: string | null;
          notes?: string | null;
        }
      >;
      proposals: TableDef<
        {
          id: string;
          user_id: string;
          client_id: string | null;
          lead_id: string | null;
          title: string;
          amount: number | null;
          status: ProposalStatus;
          sent_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          client_id?: string | null;
          lead_id?: string | null;
          title: string;
          amount?: number | null;
          status?: ProposalStatus;
          sent_at?: string | null;
        }
      >;
      payments: TableDef<
        {
          id: string;
          user_id: string;
          client_id: string | null;
          proposal_id: string | null;
          amount: number;
          status: PaymentStatus;
          due_date: string | null;
          paid_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          client_id?: string | null;
          proposal_id?: string | null;
          amount: number;
          status?: PaymentStatus;
          due_date?: string | null;
          paid_at?: string | null;
        }
      >;
      follow_ups: TableDef<
        {
          id: string;
          user_id: string;
          client_id: string | null;
          lead_id: string | null;
          note: string;
          due_date: string | null;
          completed: boolean;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          client_id?: string | null;
          lead_id?: string | null;
          note: string;
          due_date?: string | null;
          completed?: boolean;
        }
      >;
      startup_ideas: TableDef<
        {
          id: string;
          user_id: string;
          name: string;
          problem: string | null;
          solution: string | null;
          target_users: string | null;
          competitors: string | null;
          revenue_model: string | null;
          mvp_notes: string | null;
          roadmap: string | null;
          research_notes: string | null;
          priority: PriorityLevel;
          status: ProjectStatus;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          name: string;
          problem?: string | null;
          solution?: string | null;
          target_users?: string | null;
          competitors?: string | null;
          revenue_model?: string | null;
          mvp_notes?: string | null;
          roadmap?: string | null;
          research_notes?: string | null;
          priority?: PriorityLevel;
          status?: ProjectStatus;
        }
      >;
      goals: TableDef<
        {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          timeframe: GoalTimeframe;
          deadline: string | null;
          completion_percent: number;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          timeframe?: GoalTimeframe;
          deadline?: string | null;
          completion_percent?: number;
        }
      >;
      goal_milestones: TableDef<
        {
          id: string;
          goal_id: string;
          user_id: string;
          title: string;
          completed: boolean;
          sort_order: number;
          created_at: string;
        },
        { id?: string; goal_id: string; user_id: string; title: string; completed?: boolean; sort_order?: number }
      >;
      calendar_events: TableDef<
        {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          event_type: EventType;
          start_at: string;
          end_at: string | null;
          all_day: boolean;
          location: string | null;
          color: string | null;
          linked_assignment_id: string | null;
          linked_project_id: string | null;
          linked_goal_id: string | null;
          linked_meeting_id: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          event_type?: EventType;
          start_at: string;
          end_at?: string | null;
          all_day?: boolean;
          location?: string | null;
          color?: string | null;
          linked_assignment_id?: string | null;
          linked_project_id?: string | null;
          linked_goal_id?: string | null;
          linked_meeting_id?: string | null;
        }
      >;
      xp_logs: TableDef<
        {
          id: string;
          user_id: string;
          amount: number;
          source: XpSource;
          reference_id: string | null;
          note: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          amount: number;
          source?: XpSource;
          reference_id?: string | null;
          note?: string | null;
        }
      >;
      achievements: TableDef<
        {
          id: string;
          code: string;
          name: string;
          description: string | null;
          icon: string | null;
          xp_reward: number;
          created_at: string;
        },
        {
          id?: string;
          code: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          xp_reward?: number;
        }
      >;
      user_achievements: TableDef<
        { id: string; user_id: string; achievement_id: string; unlocked_at: string },
        { id?: string; user_id: string; achievement_id: string; unlocked_at?: string }
      >;
      challenges: TableDef<
        {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          period: ChallengePeriod;
          target_count: number;
          progress_count: number;
          xp_reward: number;
          starts_on: string;
          ends_on: string | null;
          completed: boolean;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          period?: ChallengePeriod;
          target_count?: number;
          progress_count?: number;
          xp_reward?: number;
          starts_on?: string;
          ends_on?: string | null;
          completed?: boolean;
        }
      >;
      finance_categories: TableDef<
        {
          id: string;
          user_id: string;
          name: string;
          type: TransactionType;
          color: string | null;
          icon: string | null;
          created_at: string;
        },
        { id?: string; user_id: string; name: string; type?: TransactionType; color?: string | null; icon?: string | null }
      >;
      finance_transactions: TableDef<
        {
          id: string;
          user_id: string;
          category_id: string | null;
          type: TransactionType;
          amount: number;
          currency: string;
          description: string | null;
          occurred_on: string;
          source: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          category_id?: string | null;
          type?: TransactionType;
          amount: number;
          currency?: string;
          description?: string | null;
          occurred_on?: string;
          source?: string | null;
        }
      >;
      ai_conversations: TableDef<
        {
          id: string;
          user_id: string;
          title: string;
          model_provider: string | null;
          model_name: string | null;
          pinned: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title?: string;
          model_provider?: string | null;
          model_name?: string | null;
          pinned?: boolean;
        }
      >;
      ai_messages: TableDef<
        {
          id: string;
          conversation_id: string;
          user_id: string;
          role: AiRole;
          content: string;
          created_at: string;
        },
        { id?: string; conversation_id: string; user_id: string; role?: AiRole; content: string }
      >;
      prompt_library: TableDef<
        {
          id: string;
          user_id: string;
          title: string;
          prompt_text: string;
          category: string | null;
          favorite: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          prompt_text: string;
          category?: string | null;
          favorite?: boolean;
        }
      >;
      dev_credentials: TableDef<
        {
          id: string;
          user_id: string;
          service: CredentialService;
          label: string;
          value: string;
          is_secret: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          service?: CredentialService;
          label: string;
          value: string;
          is_secret?: boolean;
        }
      >;
      dev_links: TableDef<
        { id: string; user_id: string; title: string; url: string; category: string | null; created_at: string },
        { id?: string; user_id: string; title: string; url: string; category?: string | null }
      >;
      deployment_status: TableDef<
        {
          id: string;
          user_id: string;
          project_id: string | null;
          environment: DeploymentEnv;
          status: string;
          url: string | null;
          last_deployed_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          project_id?: string | null;
          environment?: DeploymentEnv;
          status?: string;
          url?: string | null;
          last_deployed_at?: string | null;
        }
      >;
      notifications: TableDef<
        {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string | null;
          read: boolean;
          action_url: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          type?: NotificationType;
          title: string;
          body?: string | null;
          read?: boolean;
          action_url?: string | null;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      priority_level: PriorityLevel;
      task_status: TaskStatus;
      task_category: TaskCategory;
      recurrence_rule: RecurrenceRule;
      project_status: ProjectStatus;
      lead_stage: LeadStage;
      proposal_status: ProposalStatus;
      payment_status: PaymentStatus;
      goal_timeframe: GoalTimeframe;
      event_type: EventType;
      xp_source: XpSource;
      challenge_period: ChallengePeriod;
      transaction_type: TransactionType;
      ai_role: AiRole;
      credential_service: CredentialService;
      deployment_env: DeploymentEnv;
      notification_type: NotificationType;
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
