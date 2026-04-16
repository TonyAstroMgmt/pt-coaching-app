import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "COACH" | "CLIENT";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: "COACH" | "CLIENT";
    id: string;
  }
}

export type MealWithIngredients = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: string;
  createdAt: string;
  updatedAt: string;
  ingredients: {
    id: string;
    quantity: string;
    ingredient: {
      id: string;
      name: string;
    };
  }[];
};

export type TDEEResult = {
  bmr: number;
  tdee: number;
  adjustedCalories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type DayPlan = {
  dayNumber: number;
  dayName: string;
  meals: {
    slot: string;
    meal: MealWithIngredients;
  }[];
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
};

export type MealPlan = {
  days: DayPlan[];
  weeklyAverage: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
};

export type ShoppingListItem = {
  ingredientName: string;
  quantity: string;
  mealCount: number;
};

// ── Exercise Library ──

export type ExerciseData = {
  id: string;
  name: string;
  description: string | null;
  videoUrl: string | null;
  videoFile: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

// ── Programs ──

export type ProgramExerciseType = {
  id: string;
  dayId: string;
  order: number;
  exerciseName: string;
  exerciseId: string | null;
  sets: number;
  reps: string;
  restSeconds: number | null;
  notes: string | null;
  exercise?: ExerciseData | null;
};

export type ProgramDayType = {
  id: string;
  programId: string;
  dayNumber: number;
  name: string;
  exercises: ProgramExerciseType[];
};

export type ProgramWithDetails = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  days: ProgramDayType[];
};

// ── Client Dashboard ──

export type ClientWeightLogData = {
  id: string;
  clientId: string;
  weight: number;
  date: string;
};

export type ClientMealPlanData = {
  id: string;
  clientId: string;
  planData: string;
  createdAt: string;
};

export type WorkoutSetLogData = {
  id: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  completed: boolean;
};

export type WorkoutExerciseLogData = {
  id: string;
  exerciseName: string;
  exerciseId: string | null;
  order: number;
  sets: WorkoutSetLogData[];
};

export type ClientDailyLogData = {
  id: string;
  clientId: string;
  date: string;
  steps: number | null;
  waterMl: number | null;
};

export type ClientProgramData = {
  id: string;
  clientId: string;
  programId: string;
  assignedAt: string;
  program?: ProgramWithDetails;
};

export type ClientWorkoutLogData = {
  id: string;
  clientId: string;
  date: string;
  name: string;
  programDayId: string | null;
  notes: string | null;
  exercises: WorkoutExerciseLogData[];
};

export type WeeklyAuditData = {
  id: string;
  clientId: string;
  scheduleInput: string;
  recommendation: string;
  createdAt: string;
};

export type ScheduleBlock = {
  label: string;
  startTime: string;
  endTime: string;
};

export type ScheduleDay = {
  day: string;
  blocks: ScheduleBlock[];
};

// ── Check-Ins ──

export type CheckInFieldType = "TEXT" | "NUMBER" | "SCALE" | "IMAGE" | "TEXTAREA";

export type CheckInFieldData = {
  id: string;
  templateId: string;
  label: string;
  fieldType: CheckInFieldType;
  order: number;
  required: boolean;
};

export type CheckInTemplateData = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  fields: CheckInFieldData[];
};

export type CheckInResponseData = {
  id: string;
  submissionId: string;
  fieldId: string;
  value: string | null;
  imageUrl: string | null;
  field?: CheckInFieldData;
};

export type CheckInSubmissionData = {
  id: string;
  templateId: string;
  submittedAt: string;
  responses: CheckInResponseData[];
  template?: CheckInTemplateData;
};

// ── Clients ──

// ── Food Tracking ──

export type FoodEntryData = {
  id: string;
  clientId: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string | null;
  quantity: number;
  mealType: string;
  source: string;
  barcode: string | null;
  date: string;
  createdAt: string;
};

export type ClientData = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  notes: string | null;
  goals: string | null;
  inviteStatus: "PENDING" | "SENT" | "ACCEPTED" | "EXPIRED";
  invitedAt: string | null;
  joinedAt: string | null;
  createdAt: string;
  updatedAt: string;
  clientType: string;
  sessionsPerMonth: number | null;
  billingDay: number | null;
  carryoverSessions: number;
  color: string;
  checkInDay: string | null;
  checkInTemplateId: string | null;
  lastCheckInAt: string | null;
};

// ── Calendar Events ──

export type CalendarEventData = {
  id: string;
  title: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  color: string;
  notes: string | null;
  createdAt: string;
};

// ── Coach Sessions ──

export type CoachSessionData = {
  id: string;
  clientId: string;
  date: string;
  startTime: string;
  endTime: string;
  notes: string | null;
  status: string;
  color: string;
  createdAt: string;
  client?: { firstName: string; lastName: string };
};

export type ClientGrowthPoint = {
  month: string;
  count: number;
};
