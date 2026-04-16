import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL!;
const adapter = new PrismaPg(connectionString);
const prisma = new PrismaClient({ adapter });

const meals = [
  // ── Breakfasts ──
  {
    name: "Overnight Protein Oats",
    description: "High-protein overnight oats with Greek yoghurt, banana, and honey. Perfect grab-and-go breakfast.",
    calories: 420, protein: 32, carbs: 52, fat: 10, category: "breakfast",
    ingredients: [
      { name: "rolled oats", quantity: "80g" },
      { name: "greek yoghurt", quantity: "150g" },
      { name: "protein powder", quantity: "30g" },
      { name: "banana", quantity: "1 medium" },
      { name: "honey", quantity: "1 tbsp" },
      { name: "almond milk", quantity: "100ml" },
    ],
  },
  {
    name: "Egg White & Avocado Toast",
    description: "Scrambled egg whites on sourdough with smashed avocado and cherry tomatoes.",
    calories: 380, protein: 28, carbs: 35, fat: 14, category: "breakfast",
    ingredients: [
      { name: "egg whites", quantity: "200g" },
      { name: "sourdough bread", quantity: "2 slices" },
      { name: "avocado", quantity: "1/2" },
      { name: "cherry tomatoes", quantity: "6" },
      { name: "salt and pepper", quantity: "to taste" },
    ],
  },
  {
    name: "Banana Protein Pancakes",
    description: "Fluffy pancakes made with oats, banana, and whey protein. Topped with berries.",
    calories: 450, protein: 35, carbs: 55, fat: 8, category: "breakfast",
    ingredients: [
      { name: "rolled oats", quantity: "60g" },
      { name: "banana", quantity: "1 large" },
      { name: "egg whites", quantity: "100g" },
      { name: "protein powder", quantity: "30g" },
      { name: "mixed berries", quantity: "80g" },
      { name: "low-calorie syrup", quantity: "1 tbsp" },
    ],
  },
  {
    name: "Breakfast Burrito",
    description: "Wholemeal wrap filled with scrambled eggs, turkey bacon, peppers, and salsa.",
    calories: 480, protein: 38, carbs: 40, fat: 16, category: "breakfast",
    ingredients: [
      { name: "wholemeal wrap", quantity: "1 large" },
      { name: "eggs", quantity: "2" },
      { name: "turkey bacon", quantity: "3 rashers" },
      { name: "red pepper", quantity: "1/2" },
      { name: "salsa", quantity: "2 tbsp" },
      { name: "spinach", quantity: "handful" },
    ],
  },

  // ── Lunches ──
  {
    name: "Chicken & Rice Bowl",
    description: "Classic bodybuilding staple. Grilled chicken breast with brown rice, broccoli, and teriyaki glaze.",
    calories: 550, protein: 45, carbs: 60, fat: 12, category: "lunch",
    ingredients: [
      { name: "chicken breast", quantity: "200g" },
      { name: "brown rice", quantity: "150g cooked" },
      { name: "broccoli", quantity: "150g" },
      { name: "teriyaki sauce", quantity: "2 tbsp" },
      { name: "sesame seeds", quantity: "1 tsp" },
    ],
  },
  {
    name: "Turkey Mince Lettuce Wraps",
    description: "Lean turkey mince with Asian-style seasoning, served in crisp lettuce cups.",
    calories: 380, protein: 40, carbs: 15, fat: 18, category: "lunch",
    ingredients: [
      { name: "turkey mince", quantity: "250g" },
      { name: "iceberg lettuce", quantity: "1 head" },
      { name: "soy sauce", quantity: "2 tbsp" },
      { name: "garlic", quantity: "2 cloves" },
      { name: "ginger", quantity: "1 tsp grated" },
      { name: "spring onions", quantity: "3" },
      { name: "carrot", quantity: "1 grated" },
    ],
  },
  {
    name: "Tuna Pasta Salad",
    description: "Cold pasta salad with tuna, sweetcorn, red onion, and a light mayo dressing.",
    calories: 520, protein: 42, carbs: 55, fat: 14, category: "lunch",
    ingredients: [
      { name: "pasta", quantity: "100g dry" },
      { name: "tinned tuna", quantity: "2 tins" },
      { name: "sweetcorn", quantity: "80g" },
      { name: "red onion", quantity: "1/4" },
      { name: "light mayonnaise", quantity: "1 tbsp" },
      { name: "cucumber", quantity: "1/4" },
    ],
  },
  {
    name: "Fajita Chicken Wrap",
    description: "Spiced chicken strips with peppers and onions in a wholemeal wrap with Greek yoghurt.",
    calories: 490, protein: 42, carbs: 45, fat: 14, category: "lunch",
    ingredients: [
      { name: "chicken breast", quantity: "180g" },
      { name: "wholemeal wrap", quantity: "1 large" },
      { name: "mixed peppers", quantity: "1" },
      { name: "onion", quantity: "1/2" },
      { name: "fajita seasoning", quantity: "1 tbsp" },
      { name: "greek yoghurt", quantity: "2 tbsp" },
      { name: "lettuce", quantity: "handful" },
    ],
  },

  // ── Dinners ──
  {
    name: "Lean Beef Stir Fry",
    description: "Strips of lean beef stir-fried with mixed vegetables and served with jasmine rice.",
    calories: 580, protein: 45, carbs: 58, fat: 16, category: "dinner",
    ingredients: [
      { name: "lean beef strips", quantity: "200g" },
      { name: "jasmine rice", quantity: "150g cooked" },
      { name: "mixed stir fry vegetables", quantity: "200g" },
      { name: "soy sauce", quantity: "2 tbsp" },
      { name: "garlic", quantity: "2 cloves" },
      { name: "sesame oil", quantity: "1 tsp" },
      { name: "ginger", quantity: "1 tsp grated" },
    ],
  },
  {
    name: "Salmon with Sweet Potato",
    description: "Oven-baked salmon fillet with roasted sweet potato wedges and steamed asparagus.",
    calories: 560, protein: 40, carbs: 45, fat: 22, category: "dinner",
    ingredients: [
      { name: "salmon fillet", quantity: "180g" },
      { name: "sweet potato", quantity: "200g" },
      { name: "asparagus", quantity: "150g" },
      { name: "olive oil", quantity: "1 tbsp" },
      { name: "lemon", quantity: "1/2" },
      { name: "salt and pepper", quantity: "to taste" },
    ],
  },
  {
    name: "Turkey Bolognese",
    description: "Classic bolognese made with lean turkey mince, served over wholemeal spaghetti.",
    calories: 530, protein: 45, carbs: 55, fat: 12, category: "dinner",
    ingredients: [
      { name: "turkey mince", quantity: "200g" },
      { name: "wholemeal spaghetti", quantity: "100g dry" },
      { name: "tinned chopped tomatoes", quantity: "1 tin" },
      { name: "onion", quantity: "1" },
      { name: "garlic", quantity: "2 cloves" },
      { name: "mixed herbs", quantity: "1 tsp" },
      { name: "carrot", quantity: "1" },
    ],
  },
  {
    name: "Chicken Tikka with Rice",
    description: "Marinated chicken tikka pieces with basmati rice and a cucumber raita.",
    calories: 550, protein: 48, carbs: 55, fat: 14, category: "dinner",
    ingredients: [
      { name: "chicken breast", quantity: "200g" },
      { name: "basmati rice", quantity: "150g cooked" },
      { name: "tikka paste", quantity: "2 tbsp" },
      { name: "greek yoghurt", quantity: "3 tbsp" },
      { name: "cucumber", quantity: "1/4" },
      { name: "red onion", quantity: "1/4" },
      { name: "coriander", quantity: "handful" },
    ],
  },
  {
    name: "Prawn & Vegetable Curry",
    description: "Light prawn curry with spinach, tomatoes, and coconut milk. Served with rice.",
    calories: 480, protein: 38, carbs: 50, fat: 14, category: "dinner",
    ingredients: [
      { name: "king prawns", quantity: "200g" },
      { name: "basmati rice", quantity: "150g cooked" },
      { name: "light coconut milk", quantity: "100ml" },
      { name: "spinach", quantity: "100g" },
      { name: "tinned chopped tomatoes", quantity: "200g" },
      { name: "curry powder", quantity: "1 tbsp" },
      { name: "garlic", quantity: "2 cloves" },
      { name: "onion", quantity: "1" },
    ],
  },
  {
    name: "Cod & Chips (Healthy)",
    description: "Oven-baked cod fillet with homemade sweet potato chips and mushy peas.",
    calories: 500, protein: 42, carbs: 52, fat: 12, category: "dinner",
    ingredients: [
      { name: "cod fillet", quantity: "200g" },
      { name: "sweet potato", quantity: "250g" },
      { name: "frozen peas", quantity: "100g" },
      { name: "olive oil spray", quantity: "3 sprays" },
      { name: "lemon", quantity: "1/2" },
      { name: "salt and pepper", quantity: "to taste" },
    ],
  },

  // ── Snacks ──
  {
    name: "Protein Shake & Banana",
    description: "Quick post-workout shake with a banana for fast carbs.",
    calories: 250, protein: 30, carbs: 28, fat: 3, category: "snack",
    ingredients: [
      { name: "protein powder", quantity: "35g" },
      { name: "water", quantity: "300ml" },
      { name: "banana", quantity: "1 medium" },
    ],
  },
  {
    name: "Greek Yoghurt & Berries",
    description: "High-protein Greek yoghurt topped with mixed berries and a drizzle of honey.",
    calories: 200, protein: 20, carbs: 22, fat: 4, category: "snack",
    ingredients: [
      { name: "greek yoghurt", quantity: "200g" },
      { name: "mixed berries", quantity: "80g" },
      { name: "honey", quantity: "1 tsp" },
    ],
  },
  {
    name: "Rice Cakes with PB",
    description: "Rice cakes topped with peanut butter and sliced banana. Quick energy boost.",
    calories: 220, protein: 8, carbs: 28, fat: 10, category: "snack",
    ingredients: [
      { name: "rice cakes", quantity: "2" },
      { name: "peanut butter", quantity: "1 tbsp" },
      { name: "banana", quantity: "1/2" },
    ],
  },
  {
    name: "Boiled Eggs & Hummus",
    description: "Hard-boiled eggs with a side of hummus and carrot sticks.",
    calories: 240, protein: 18, carbs: 10, fat: 15, category: "snack",
    ingredients: [
      { name: "eggs", quantity: "2" },
      { name: "hummus", quantity: "50g" },
      { name: "carrot", quantity: "1 large" },
    ],
  },
];

const exercises = [
  // ── Chest ──
  { name: "Barbell Bench Press", description: "Lie flat on a bench, grip the bar slightly wider than shoulder-width. Lower the bar to your mid-chest, pause briefly, then press back up to full lockout. Keep your feet flat, back slightly arched, and shoulder blades pinched together.", tags: ["chest", "triceps", "shoulders", "compound"] },
  { name: "Incline Dumbbell Press", description: "Set the bench to 30-45 degrees. Press dumbbells from shoulder height to full extension above your upper chest. Focus on squeezing the chest at the top and controlling the descent.", tags: ["chest", "shoulders", "compound"] },
  { name: "Dumbbell Flyes", description: "Lie flat on a bench with dumbbells above your chest, arms slightly bent. Lower the weights out to the sides in an arc until you feel a stretch in your chest, then squeeze back to the top.", tags: ["chest", "isolation"] },
  { name: "Cable Crossover", description: "Set cables to high position. Step forward, lean slightly, and bring handles together in front of your chest with a slight bend in your elbows. Squeeze at the bottom and control the return.", tags: ["chest", "isolation"] },
  { name: "Push-Ups", description: "Hands shoulder-width apart, body in a straight line from head to heels. Lower your chest to the floor then push back up. Scale difficulty by elevating hands (easier) or feet (harder).", tags: ["chest", "triceps", "shoulders", "compound"] },

  // ── Back ──
  { name: "Barbell Deadlift", description: "Stand with feet hip-width, bar over mid-foot. Hinge at the hips, grip the bar, brace your core, and drive through your heels to stand up. Keep the bar close to your body throughout. Lower under control.", tags: ["back", "hamstrings", "glutes", "compound"] },
  { name: "Pull-Ups", description: "Hang from a bar with an overhand grip, hands slightly wider than shoulder-width. Pull yourself up until your chin clears the bar, squeezing your lats at the top. Lower with control.", tags: ["back", "biceps", "compound"] },
  { name: "Barbell Bent-Over Row", description: "Hinge forward at the hips with a slight knee bend, back flat. Pull the barbell to your lower chest/upper abdomen, squeezing your shoulder blades together. Lower under control.", tags: ["back", "biceps", "compound"] },
  { name: "Seated Cable Row", description: "Sit upright, feet on the platform, slight knee bend. Pull the handle to your lower chest, squeezing your shoulder blades together. Return slowly without rounding your back.", tags: ["back", "biceps", "compound"] },
  { name: "Lat Pulldown", description: "Sit at the lat pulldown machine, grip the bar wider than shoulder-width. Pull the bar down to your upper chest, squeezing your lats. Control the bar back up without letting your shoulders shrug.", tags: ["back", "biceps", "compound"] },
  { name: "Single-Arm Dumbbell Row", description: "Place one hand and knee on a bench, other foot on the floor. Row the dumbbell to your hip, keeping your elbow close to your body. Squeeze at the top and lower slowly.", tags: ["back", "biceps", "compound"] },

  // ── Shoulders ──
  { name: "Overhead Press", description: "Stand with feet shoulder-width, bar at shoulder height. Press the bar straight overhead to full lockout, pushing your head through at the top. Lower with control back to your shoulders.", tags: ["shoulders", "triceps", "compound"] },
  { name: "Dumbbell Lateral Raise", description: "Stand with dumbbells at your sides. Raise them out to the sides until your arms are parallel with the floor, leading with your elbows. Lower slowly. Avoid swinging.", tags: ["shoulders", "isolation"] },
  { name: "Face Pulls", description: "Set a cable at upper chest height with a rope attachment. Pull the rope towards your face, separating the ends and squeezing your rear delts. Great for shoulder health and posture.", tags: ["shoulders", "back", "isolation"] },
  { name: "Arnold Press", description: "Start with dumbbells at shoulder height, palms facing you. As you press overhead, rotate your palms to face forward at the top. Reverse on the way down. Hits all three delt heads.", tags: ["shoulders", "compound"] },
  { name: "Rear Delt Flyes", description: "Bend forward at the hips or use a reverse pec deck machine. Raise the dumbbells out to the sides, squeezing your rear delts at the top. Control the descent.", tags: ["shoulders", "isolation"] },

  // ── Biceps ──
  { name: "Barbell Curl", description: "Stand with an underhand grip on the barbell, arms fully extended. Curl the bar up to shoulder height, keeping your elbows pinned to your sides. Lower under control without swinging.", tags: ["biceps", "isolation"] },
  { name: "Dumbbell Hammer Curl", description: "Hold dumbbells with a neutral grip (palms facing each other). Curl up to shoulder height, keeping elbows still. Targets the brachialis and forearms as well as biceps.", tags: ["biceps", "forearms", "isolation"] },
  { name: "Incline Dumbbell Curl", description: "Sit on an incline bench (45 degrees), arms hanging straight down with dumbbells. Curl up, keeping your upper arms stationary. The incline stretches the long head of the bicep.", tags: ["biceps", "isolation"] },
  { name: "Cable Curl", description: "Stand facing a low cable with a straight or EZ bar attachment. Curl the bar up, keeping elbows pinned. Cables provide constant tension throughout the entire range of motion.", tags: ["biceps", "isolation"] },

  // ── Triceps ──
  { name: "Tricep Rope Pushdown", description: "Stand at a high cable with a rope attachment. Push down until your arms are fully extended, spreading the rope at the bottom. Keep elbows pinned to your sides throughout.", tags: ["triceps", "isolation"] },
  { name: "Close-Grip Bench Press", description: "Lie on a flat bench, grip the bar with hands shoulder-width apart (narrower than normal). Lower to your chest and press up. Shifts emphasis from chest to triceps.", tags: ["triceps", "chest", "compound"] },
  { name: "Overhead Tricep Extension", description: "Hold a dumbbell or cable overhead with both hands. Lower behind your head by bending at the elbows, then extend back to the top. Keep elbows pointing forward.", tags: ["triceps", "isolation"] },
  { name: "Dips", description: "Support yourself on parallel bars, arms straight. Lower your body by bending your elbows until your upper arms are parallel to the floor. Press back up to full lockout. Lean forward for more chest, stay upright for more triceps.", tags: ["triceps", "chest", "shoulders", "compound"] },

  // ── Quads ──
  { name: "Barbell Back Squat", description: "Bar on your upper back, feet shoulder-width. Squat down until your thighs are at least parallel to the floor, keeping your chest up and knees tracking over toes. Drive up through your heels.", tags: ["quads", "glutes", "hamstrings", "compound"] },
  { name: "Leg Press", description: "Sit in the leg press machine, feet shoulder-width on the platform. Lower the weight until your knees are at 90 degrees, then press back up without locking out fully.", tags: ["quads", "glutes", "compound"] },
  { name: "Leg Extension", description: "Sit in the leg extension machine, pad on your shins. Extend your legs to full lockout, squeezing your quads at the top. Lower slowly under control.", tags: ["quads", "isolation"] },
  { name: "Bulgarian Split Squat", description: "Rear foot elevated on a bench, front foot forward. Lower your back knee towards the floor, keeping your front knee tracking over your toes. Drive up through the front heel.", tags: ["quads", "glutes", "compound"] },
  { name: "Walking Lunges", description: "Step forward into a lunge, lowering your back knee towards the floor. Push off your front foot and step forward with the other leg. Keep your torso upright throughout.", tags: ["quads", "glutes", "hamstrings", "compound"] },

  // ── Hamstrings & Glutes ──
  { name: "Romanian Deadlift", description: "Hold a barbell at hip height. Hinge at the hips, pushing them back while lowering the bar along your legs. Feel the stretch in your hamstrings, then drive hips forward to stand. Keep a slight knee bend.", tags: ["hamstrings", "glutes", "compound"] },
  { name: "Lying Leg Curl", description: "Lie face down on the leg curl machine. Curl the pad towards your glutes, squeezing your hamstrings at the top. Lower slowly and avoid lifting your hips off the pad.", tags: ["hamstrings", "isolation"] },
  { name: "Hip Thrust", description: "Upper back on a bench, barbell across your hips. Drive your hips up until your body forms a straight line from shoulders to knees. Squeeze your glutes hard at the top. Lower under control.", tags: ["glutes", "hamstrings", "compound"] },
  { name: "Glute Bridge", description: "Lie on your back, knees bent, feet flat on the floor. Drive your hips up, squeezing your glutes at the top. Can be done with bodyweight or with a barbell/dumbbell on your hips.", tags: ["glutes", "isolation"] },
  { name: "Good Mornings", description: "Bar on your upper back, feet shoulder-width. Hinge at the hips, lowering your torso until nearly parallel to the floor. Keep your back straight and core braced. Return to standing.", tags: ["hamstrings", "glutes", "back", "compound"] },

  // ── Calves ──
  { name: "Standing Calf Raise", description: "Stand on a calf raise machine or step with the balls of your feet on the edge. Rise up onto your toes as high as possible, squeezing at the top. Lower slowly until you feel a deep stretch.", tags: ["calves", "isolation"] },
  { name: "Seated Calf Raise", description: "Sit at a calf raise machine with the pad on your knees. Rise up onto your toes and squeeze at the top. The seated position targets the soleus muscle specifically.", tags: ["calves", "isolation"] },

  // ── Core ──
  { name: "Plank", description: "Hold a push-up position on your forearms, body in a straight line from head to heels. Brace your core and hold. Avoid letting your hips sag or pike up.", tags: ["core", "isolation"] },
  { name: "Hanging Leg Raise", description: "Hang from a pull-up bar with straight arms. Raise your legs up until they are parallel to the floor (or higher for added difficulty). Lower slowly without swinging.", tags: ["core", "isolation"] },
  { name: "Cable Woodchop", description: "Set a cable at high position. Stand sideways, pull the handle diagonally down and across your body, rotating your torso. Control the return. Great for rotational core strength.", tags: ["core", "isolation"] },
  { name: "Ab Wheel Rollout", description: "Kneel on the floor, grip the ab wheel. Roll forward, extending your body while keeping your core tight. Go as far as you can control, then pull back to the starting position.", tags: ["core", "isolation"] },

  // ── Full Body / Cardio ──
  { name: "Barbell Clean and Press", description: "Start with the bar on the floor. Explosively pull it to your shoulders (the clean), then press it overhead. Lower back to shoulders, then to the floor. A full-body power movement.", tags: ["full body", "shoulders", "compound"] },
  { name: "Kettlebell Swing", description: "Stand with feet wider than shoulder-width, kettlebell on the floor. Hike the bell back between your legs, then drive your hips forward explosively to swing it to chest height. Control the descent.", tags: ["full body", "glutes", "hamstrings", "compound", "cardio"] },
  { name: "Burpees", description: "From standing, drop into a squat, kick your feet back into a push-up position, do a push-up, jump feet back to your hands, then jump up with arms overhead. That is one rep.", tags: ["full body", "cardio", "compound"] },
  { name: "Battle Ropes", description: "Hold one end of a heavy rope in each hand. Create waves by alternating arms up and down rapidly. Keep your core braced and maintain a half-squat position. Great for conditioning.", tags: ["full body", "cardio"] },
  { name: "Box Jumps", description: "Stand facing a sturdy box or platform. Bend your knees, swing your arms, and jump onto the box, landing softly with both feet. Stand up fully, then step back down.", tags: ["quads", "glutes", "cardio", "compound"] },

  // ── Stretching ──
  { name: "Hip Flexor Stretch", description: "Kneel on one knee, other foot forward. Push your hips forward gently until you feel a stretch in the front of your rear hip. Hold for 30-60 seconds each side. Essential for desk workers.", tags: ["stretching"] },
  { name: "Foam Rolling - Quads", description: "Lie face down with a foam roller under your thighs. Roll slowly from above the knee to below the hip, pausing on any tight spots for 20-30 seconds. Control the pressure with your arms.", tags: ["stretching"] },
];

// ── Additional meals for variety ──
const extraMeals = [
  { name: "Berry Smoothie Bowl", description: "Thick blended smoothie bowl topped with granola, banana slices, and chia seeds. High in antioxidants.", calories: 350, protein: 25, carbs: 48, fat: 7, category: "breakfast",
    ingredients: [{ name: "frozen mixed berries", quantity: "150g" }, { name: "protein powder", quantity: "30g" }, { name: "banana", quantity: "1" }, { name: "granola", quantity: "30g" }, { name: "chia seeds", quantity: "1 tbsp" }, { name: "almond milk", quantity: "80ml" }] },
  { name: "Protein Waffles", description: "Crispy waffles made with protein powder and oats. Topped with berries and a drizzle of honey.", calories: 410, protein: 32, carbs: 50, fat: 9, category: "breakfast",
    ingredients: [{ name: "rolled oats", quantity: "60g" }, { name: "protein powder", quantity: "30g" }, { name: "eggs", quantity: "2" }, { name: "mixed berries", quantity: "60g" }, { name: "honey", quantity: "1 tsp" }] },
  { name: "Quinoa Power Bowl", description: "Quinoa with roasted chickpeas, avocado, edamame, and a tahini dressing.", calories: 510, protein: 28, carbs: 58, fat: 18, category: "lunch",
    ingredients: [{ name: "quinoa", quantity: "100g dry" }, { name: "chickpeas", quantity: "100g" }, { name: "avocado", quantity: "1/2" }, { name: "edamame", quantity: "60g" }, { name: "tahini", quantity: "1 tbsp" }, { name: "lemon", quantity: "1/2" }] },
  { name: "Chicken & Vegetable Soup", description: "Hearty soup with shredded chicken, mixed vegetables, and wholemeal bread on the side.", calories: 380, protein: 35, carbs: 38, fat: 8, category: "lunch",
    ingredients: [{ name: "chicken breast", quantity: "150g" }, { name: "carrot", quantity: "1" }, { name: "celery", quantity: "2 sticks" }, { name: "onion", quantity: "1" }, { name: "chicken stock", quantity: "500ml" }, { name: "wholemeal bread", quantity: "1 slice" }] },
  { name: "Turkey & Avocado Wrap", description: "Sliced turkey breast with avocado, spinach, and mustard in a wholemeal wrap.", calories: 460, protein: 38, carbs: 38, fat: 16, category: "lunch",
    ingredients: [{ name: "turkey slices", quantity: "150g" }, { name: "wholemeal wrap", quantity: "1 large" }, { name: "avocado", quantity: "1/2" }, { name: "spinach", quantity: "handful" }, { name: "mustard", quantity: "1 tsp" }] },
  { name: "Honey Garlic Chicken Stir Fry", description: "Tender chicken pieces in a honey garlic sauce with broccoli, peppers, and noodles.", calories: 530, protein: 42, carbs: 55, fat: 14, category: "dinner",
    ingredients: [{ name: "chicken breast", quantity: "200g" }, { name: "egg noodles", quantity: "100g dry" }, { name: "broccoli", quantity: "100g" }, { name: "red pepper", quantity: "1" }, { name: "honey", quantity: "1 tbsp" }, { name: "garlic", quantity: "3 cloves" }, { name: "soy sauce", quantity: "2 tbsp" }] },
  { name: "Lean Turkey Pitta Pizza", description: "Wholemeal pitta base topped with turkey mince, peppers, mozzarella, and tomato sauce.", calories: 540, protein: 45, carbs: 48, fat: 16, category: "dinner",
    ingredients: [{ name: "wholemeal pitta", quantity: "2" }, { name: "turkey mince", quantity: "150g" }, { name: "mozzarella", quantity: "40g" }, { name: "tomato puree", quantity: "2 tbsp" }, { name: "red pepper", quantity: "1/2" }, { name: "mixed herbs", quantity: "1 tsp" }] },
  { name: "Stuffed Bell Peppers", description: "Bell peppers stuffed with lean mince, rice, black beans, and topped with cheese.", calories: 450, protein: 38, carbs: 42, fat: 14, category: "dinner",
    ingredients: [{ name: "bell peppers", quantity: "2 large" }, { name: "lean beef mince", quantity: "150g" }, { name: "brown rice", quantity: "80g cooked" }, { name: "black beans", quantity: "80g" }, { name: "cheddar cheese", quantity: "30g" }, { name: "tinned chopped tomatoes", quantity: "100g" }] },
  { name: "Protein Bar (Homemade)", description: "No-bake protein bars with oats, peanut butter, honey, and chocolate chips.", calories: 210, protein: 15, carbs: 22, fat: 8, category: "snack",
    ingredients: [{ name: "rolled oats", quantity: "40g" }, { name: "protein powder", quantity: "20g" }, { name: "peanut butter", quantity: "1 tbsp" }, { name: "honey", quantity: "1 tbsp" }, { name: "dark chocolate chips", quantity: "10g" }] },
  { name: "Cottage Cheese & Pineapple", description: "High-protein cottage cheese with pineapple chunks. Simple and effective.", calories: 180, protein: 22, carbs: 15, fat: 4, category: "snack",
    ingredients: [{ name: "cottage cheese", quantity: "200g" }, { name: "pineapple chunks", quantity: "80g" }] },
  { name: "Trail Mix", description: "A balanced mix of almonds, walnuts, dried cranberries, and dark chocolate chips.", calories: 260, protein: 8, carbs: 24, fat: 16, category: "snack",
    ingredients: [{ name: "almonds", quantity: "20g" }, { name: "walnuts", quantity: "15g" }, { name: "dried cranberries", quantity: "20g" }, { name: "dark chocolate chips", quantity: "10g" }] },
];

// ── High-calorie meals for bulking / higher targets ──
const highCalMeals = [
  // Breakfasts 550-700 cal
  { name: "Loaded Breakfast Bowl", description: "Scrambled eggs with turkey sausage, hash browns, avocado, and cheese. A serious start to the day.", calories: 650, protein: 42, carbs: 48, fat: 32, category: "breakfast",
    ingredients: [{ name: "eggs", quantity: "3" }, { name: "turkey sausage", quantity: "2 links" }, { name: "hash browns", quantity: "150g" }, { name: "avocado", quantity: "1/2" }, { name: "cheddar cheese", quantity: "30g" }] },
  { name: "PB & Banana Protein Oats", description: "Protein oats loaded with peanut butter, banana, and honey. Calorie-dense and delicious.", calories: 580, protein: 38, carbs: 68, fat: 18, category: "breakfast",
    ingredients: [{ name: "rolled oats", quantity: "100g" }, { name: "protein powder", quantity: "35g" }, { name: "peanut butter", quantity: "2 tbsp" }, { name: "banana", quantity: "1 large" }, { name: "honey", quantity: "1 tbsp" }, { name: "whole milk", quantity: "200ml" }] },
  { name: "Big Breakfast Wrap", description: "Large wrap with eggs, bacon, sausage, beans, and cheese. Full English in a wrap.", calories: 700, protein: 45, carbs: 55, fat: 32, category: "breakfast",
    ingredients: [{ name: "wholemeal wrap", quantity: "1 large" }, { name: "eggs", quantity: "2" }, { name: "turkey bacon", quantity: "3 rashers" }, { name: "turkey sausage", quantity: "2 links" }, { name: "baked beans", quantity: "80g" }, { name: "cheddar cheese", quantity: "30g" }] },

  // Lunches 600-800 cal
  { name: "Double Chicken Burrito Bowl", description: "Double portion of chicken with rice, beans, salsa, cheese, and guacamole.", calories: 750, protein: 58, carbs: 72, fat: 24, category: "lunch",
    ingredients: [{ name: "chicken breast", quantity: "300g" }, { name: "brown rice", quantity: "200g cooked" }, { name: "black beans", quantity: "100g" }, { name: "salsa", quantity: "3 tbsp" }, { name: "cheddar cheese", quantity: "30g" }, { name: "avocado", quantity: "1/2" }] },
  { name: "Steak & Sweet Potato Bowl", description: "Grilled steak strips with roasted sweet potato, broccoli, and a teriyaki glaze.", calories: 680, protein: 52, carbs: 62, fat: 22, category: "lunch",
    ingredients: [{ name: "lean beef strips", quantity: "250g" }, { name: "sweet potato", quantity: "250g" }, { name: "broccoli", quantity: "150g" }, { name: "teriyaki sauce", quantity: "2 tbsp" }, { name: "olive oil", quantity: "1 tbsp" }] },
  { name: "Tuna Melt Bagel", description: "Toasted bagel with tuna mayo, melted cheese, and a side salad.", calories: 620, protein: 48, carbs: 55, fat: 22, category: "lunch",
    ingredients: [{ name: "bagel", quantity: "1 large" }, { name: "tinned tuna", quantity: "2 tins" }, { name: "light mayonnaise", quantity: "1 tbsp" }, { name: "cheddar cheese", quantity: "40g" }, { name: "mixed salad", quantity: "handful" }] },

  // Dinners 650-850 cal
  { name: "Beef Chilli con Carne", description: "Hearty beef chilli with rice, sour cream, and cheese. High protein and filling.", calories: 720, protein: 52, carbs: 68, fat: 24, category: "dinner",
    ingredients: [{ name: "lean beef mince", quantity: "250g" }, { name: "kidney beans", quantity: "100g" }, { name: "tinned chopped tomatoes", quantity: "1 tin" }, { name: "brown rice", quantity: "150g cooked" }, { name: "sour cream", quantity: "2 tbsp" }, { name: "cheddar cheese", quantity: "30g" }, { name: "onion", quantity: "1" }, { name: "garlic", quantity: "2 cloves" }] },
  { name: "Chicken Pasta Bake", description: "Chicken breast with penne pasta in a creamy tomato sauce, topped with mozzarella.", calories: 750, protein: 55, carbs: 72, fat: 26, category: "dinner",
    ingredients: [{ name: "chicken breast", quantity: "250g" }, { name: "penne pasta", quantity: "120g dry" }, { name: "tinned chopped tomatoes", quantity: "200g" }, { name: "mozzarella", quantity: "50g" }, { name: "cream cheese", quantity: "30g" }, { name: "garlic", quantity: "2 cloves" }, { name: "mixed herbs", quantity: "1 tsp" }] },
  { name: "Lamb Kofta with Couscous", description: "Spiced lamb kofta with fluffy couscous, hummus, and a fresh salad.", calories: 680, protein: 48, carbs: 65, fat: 25, category: "dinner",
    ingredients: [{ name: "lamb mince", quantity: "200g" }, { name: "couscous", quantity: "100g dry" }, { name: "hummus", quantity: "50g" }, { name: "cucumber", quantity: "1/4" }, { name: "cherry tomatoes", quantity: "6" }, { name: "red onion", quantity: "1/4" }, { name: "cumin", quantity: "1 tsp" }] },
  { name: "BBQ Pulled Chicken & Rice", description: "Slow-cooked BBQ pulled chicken with rice, coleslaw, and sweetcorn.", calories: 700, protein: 50, carbs: 78, fat: 18, category: "dinner",
    ingredients: [{ name: "chicken breast", quantity: "250g" }, { name: "bbq sauce", quantity: "3 tbsp" }, { name: "brown rice", quantity: "200g cooked" }, { name: "coleslaw", quantity: "80g" }, { name: "sweetcorn", quantity: "60g" }] },

  // Extra snacks 150-350 cal
  { name: "Protein Flapjack", description: "Homemade oat flapjack with protein powder, honey, and peanut butter.", calories: 320, protein: 18, carbs: 36, fat: 12, category: "snack",
    ingredients: [{ name: "rolled oats", quantity: "50g" }, { name: "protein powder", quantity: "20g" }, { name: "peanut butter", quantity: "1 tbsp" }, { name: "honey", quantity: "1 tbsp" }] },
  { name: "Apple & Peanut Butter", description: "Sliced apple with a generous serving of peanut butter.", calories: 280, protein: 8, carbs: 30, fat: 16, category: "snack",
    ingredients: [{ name: "apple", quantity: "1 large" }, { name: "peanut butter", quantity: "2 tbsp" }] },
  { name: "Chocolate Protein Shake", description: "Thick chocolate protein shake made with milk for extra calories.", calories: 340, protein: 35, carbs: 32, fat: 8, category: "snack",
    ingredients: [{ name: "protein powder", quantity: "40g" }, { name: "whole milk", quantity: "350ml" }, { name: "banana", quantity: "1/2" }] },
  { name: "Chicken & Crackers", description: "Sliced chicken breast with wholegrain crackers and cream cheese.", calories: 290, protein: 28, carbs: 22, fat: 10, category: "snack",
    ingredients: [{ name: "chicken breast", quantity: "100g" }, { name: "wholegrain crackers", quantity: "4" }, { name: "cream cheese", quantity: "30g" }] },
  { name: "Overnight Protein Pudding", description: "Thick casein pudding with chia seeds and mixed berries. Great before bed.", calories: 300, protein: 32, carbs: 28, fat: 6, category: "snack",
    ingredients: [{ name: "casein protein", quantity: "40g" }, { name: "chia seeds", quantity: "1 tbsp" }, { name: "almond milk", quantity: "200ml" }, { name: "mixed berries", quantity: "60g" }] },
];

async function main() {
  console.log("Seeding database...\n");

  // ── Meals ──
  console.log("── Meals ──");
  const allMeals = [...meals, ...extraMeals, ...highCalMeals];
  for (const mealData of allMeals) {
    const { ingredients, ...meal } = mealData;
    const created = await prisma.meal.create({ data: meal });
    for (const ing of ingredients) {
      const ingredient = await prisma.ingredient.upsert({
        where: { name: ing.name.toLowerCase() },
        update: {},
        create: { name: ing.name.toLowerCase() },
      });
      await prisma.mealIngredient.create({
        data: { mealId: created.id, ingredientId: ingredient.id, quantity: ing.quantity },
      });
    }
    console.log(`  ✓ ${created.name} (${created.category})`);
  }
  console.log(`  Total: ${allMeals.length} meals\n`);

  // ── Exercises ──
  console.log("── Exercises ──");
  for (const ex of exercises) {
    await prisma.exercise.create({ data: ex });
    console.log(`  ✓ ${ex.name}`);
  }
  console.log(`  Total: ${exercises.length} exercises\n`);

  // ── Programs (flat structure — days directly under program) ──
  console.log("── Programs ──");

  // Helper to find exercise by name
  async function findEx(name: string) {
    return prisma.exercise.findFirst({ where: { name } });
  }

  // 1. Push Pull Legs
  const ppl = await prisma.program.create({ data: { name: "Push Pull Legs", description: "Classic 3-day split. Push muscles one day, pull the next, legs on the third. Repeat or rest as needed." } });
  const pushDay = await prisma.programDay.create({ data: { programId: ppl.id, dayNumber: 1, name: "Push Day" } });
  for (const [i, ex] of [
    { n: "Barbell Bench Press", s: 4, r: "8-10", rest: 90 },
    { n: "Incline Dumbbell Press", s: 3, r: "10-12", rest: 75 },
    { n: "Overhead Press", s: 3, r: "8-10", rest: 90 },
    { n: "Dumbbell Lateral Raise", s: 3, r: "12-15", rest: 60 },
    { n: "Tricep Rope Pushdown", s: 3, r: "12-15", rest: 60 },
    { n: "Dips", s: 3, r: "AMRAP", rest: 90, notes: "Bodyweight or weighted" },
  ].entries()) {
    const found = await findEx(ex.n);
    await prisma.programExercise.create({ data: { dayId: pushDay.id, order: i + 1, exerciseName: ex.n, exerciseId: found?.id ?? null, sets: ex.s, reps: ex.r, restSeconds: ex.rest, notes: (ex as { notes?: string }).notes ?? null } });
  }

  const pullDay = await prisma.programDay.create({ data: { programId: ppl.id, dayNumber: 2, name: "Pull Day" } });
  for (const [i, ex] of [
    { n: "Barbell Deadlift", s: 4, r: "5-6", rest: 120 },
    { n: "Pull-Ups", s: 4, r: "AMRAP", rest: 90 },
    { n: "Barbell Bent-Over Row", s: 3, r: "8-10", rest: 90 },
    { n: "Face Pulls", s: 3, r: "15-20", rest: 60 },
    { n: "Barbell Curl", s: 3, r: "10-12", rest: 60 },
    { n: "Dumbbell Hammer Curl", s: 3, r: "10-12", rest: 60 },
  ].entries()) {
    const found = await findEx(ex.n);
    await prisma.programExercise.create({ data: { dayId: pullDay.id, order: i + 1, exerciseName: ex.n, exerciseId: found?.id ?? null, sets: ex.s, reps: ex.r, restSeconds: ex.rest, notes: null } });
  }

  const legDay = await prisma.programDay.create({ data: { programId: ppl.id, dayNumber: 3, name: "Leg Day" } });
  for (const [i, ex] of [
    { n: "Barbell Back Squat", s: 4, r: "6-8", rest: 120 },
    { n: "Romanian Deadlift", s: 3, r: "8-10", rest: 90 },
    { n: "Leg Press", s: 3, r: "10-12", rest: 90 },
    { n: "Walking Lunges", s: 3, r: "12 each", rest: 75 },
    { n: "Lying Leg Curl", s: 3, r: "12-15", rest: 60 },
    { n: "Standing Calf Raise", s: 4, r: "15-20", rest: 45 },
  ].entries()) {
    const found = await findEx(ex.n);
    await prisma.programExercise.create({ data: { dayId: legDay.id, order: i + 1, exerciseName: ex.n, exerciseId: found?.id ?? null, sets: ex.s, reps: ex.r, restSeconds: ex.rest, notes: null } });
  }
  console.log("  ✓ Push Pull Legs");

  // 2. Upper Lower Split
  const ul = await prisma.program.create({ data: { name: "Upper Lower Split", description: "2-day split alternating upper and lower body. Run 4 days per week (Upper, Lower, rest, Upper, Lower, rest, rest)." } });
  const upperDay = await prisma.programDay.create({ data: { programId: ul.id, dayNumber: 1, name: "Upper Body" } });
  for (const [i, ex] of [
    { n: "Barbell Bench Press", s: 4, r: "6-8", rest: 90 },
    { n: "Barbell Bent-Over Row", s: 4, r: "6-8", rest: 90 },
    { n: "Overhead Press", s: 3, r: "8-10", rest: 75 },
    { n: "Lat Pulldown", s: 3, r: "10-12", rest: 75 },
    { n: "Dumbbell Lateral Raise", s: 3, r: "12-15", rest: 60 },
    { n: "Barbell Curl", s: 3, r: "10-12", rest: 60 },
    { n: "Tricep Rope Pushdown", s: 3, r: "10-12", rest: 60 },
  ].entries()) {
    const found = await findEx(ex.n);
    await prisma.programExercise.create({ data: { dayId: upperDay.id, order: i + 1, exerciseName: ex.n, exerciseId: found?.id ?? null, sets: ex.s, reps: ex.r, restSeconds: ex.rest, notes: null } });
  }
  const lowerDay = await prisma.programDay.create({ data: { programId: ul.id, dayNumber: 2, name: "Lower Body" } });
  for (const [i, ex] of [
    { n: "Barbell Back Squat", s: 4, r: "6-8", rest: 120 },
    { n: "Romanian Deadlift", s: 4, r: "8-10", rest: 90 },
    { n: "Leg Press", s: 3, r: "10-12", rest: 90 },
    { n: "Bulgarian Split Squat", s: 3, r: "10 each", rest: 75 },
    { n: "Lying Leg Curl", s: 3, r: "12-15", rest: 60 },
    { n: "Hip Thrust", s: 3, r: "10-12", rest: 75 },
    { n: "Standing Calf Raise", s: 4, r: "15-20", rest: 45 },
  ].entries()) {
    const found = await findEx(ex.n);
    await prisma.programExercise.create({ data: { dayId: lowerDay.id, order: i + 1, exerciseName: ex.n, exerciseId: found?.id ?? null, sets: ex.s, reps: ex.r, restSeconds: ex.rest, notes: null } });
  }
  console.log("  ✓ Upper Lower Split");

  // 3. Full Body 3-Day
  const fb = await prisma.program.create({ data: { name: "Full Body 3-Day", description: "3 different full-body sessions. Great for beginners or anyone training 3 days per week." } });
  for (const [di, day] of [
    { name: "Full Body A", exercises: [
      { n: "Barbell Back Squat", s: 4, r: "6-8", rest: 120 },
      { n: "Barbell Bench Press", s: 3, r: "8-10", rest: 90 },
      { n: "Barbell Bent-Over Row", s: 3, r: "8-10", rest: 90 },
      { n: "Overhead Press", s: 3, r: "10-12", rest: 75 },
      { n: "Plank", s: 3, r: "45s hold", rest: 45 },
    ]},
    { name: "Full Body B", exercises: [
      { n: "Barbell Deadlift", s: 4, r: "5-6", rest: 120 },
      { n: "Incline Dumbbell Press", s: 3, r: "10-12", rest: 75 },
      { n: "Pull-Ups", s: 3, r: "AMRAP", rest: 90 },
      { n: "Walking Lunges", s: 3, r: "12 each", rest: 75 },
      { n: "Hanging Leg Raise", s: 3, r: "12-15", rest: 60 },
    ]},
    { name: "Full Body C", exercises: [
      { n: "Leg Press", s: 4, r: "10-12", rest: 90 },
      { n: "Arnold Press", s: 3, r: "10-12", rest: 75 },
      { n: "Seated Cable Row", s: 3, r: "10-12", rest: 75 },
      { n: "Hip Thrust", s: 3, r: "10-12", rest: 75 },
      { n: "Cable Woodchop", s: 3, r: "12 each", rest: 60 },
    ]},
  ].entries()) {
    const d = await prisma.programDay.create({ data: { programId: fb.id, dayNumber: di + 1, name: day.name } });
    for (const [i, ex] of day.exercises.entries()) {
      const found = await findEx(ex.n);
      await prisma.programExercise.create({ data: { dayId: d.id, order: i + 1, exerciseName: ex.n, exerciseId: found?.id ?? null, sets: ex.s, reps: ex.r, restSeconds: ex.rest, notes: null } });
    }
  }
  console.log("  ✓ Full Body 3-Day\n");

  // ── Clients ──
  console.log("── Clients ──");
  const clientsData = [
    { firstName: "James", lastName: "Wilson", email: "james.wilson@example.com", phone: "07700900001", goals: "Lose 10kg while building muscle. Currently 95kg, target 85kg. Trains 4 days per week.", notes: "Previous shoulder injury — avoid heavy overhead work. Prefers morning sessions.", gender: "male", inviteStatus: "ACCEPTED" as const, joinedAt: new Date("2025-02-01"), createdAt: new Date("2025-01-28"), clientType: "in_person", sessionsPerMonth: 8, billingDay: 1, carryoverSessions: 2, color: "blue", checkInDay: new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase() },
    { firstName: "Sarah", lastName: "Chen", email: "sarah.chen@example.com", phone: "07700900002", goals: "Marathon training while maintaining strength. Running 4x/week plus 2 gym sessions.", notes: "Vegetarian. Needs higher carb intake for running performance.", gender: "female", inviteStatus: "ACCEPTED" as const, joinedAt: new Date("2025-01-15"), createdAt: new Date("2025-01-10"), clientType: "in_person", sessionsPerMonth: 4, billingDay: 15, carryoverSessions: 1, color: "pink", checkInDay: "monday" },
    { firstName: "Marcus", lastName: "Brown", email: "marcus.brown@example.com", phone: null, goals: "Gain muscle mass. Currently 72kg, wants to reach 80kg. Skinny build, fast metabolism.", notes: "New to the gym, needs form coaching on compound lifts.", gender: "male", inviteStatus: "SENT" as const, invitedAt: new Date("2025-04-01"), createdAt: new Date("2025-03-25"), clientType: "online", sessionsPerMonth: null, color: "orange" },
    { firstName: "Emma", lastName: "Taylor", email: "emma.taylor@example.com", phone: null, goals: "General fitness and stress relief. Wants to feel stronger and more confident.", notes: "Works long hours, limited to evening training.", gender: "female", inviteStatus: "PENDING" as const, createdAt: new Date("2026-02-10"), clientType: "online", sessionsPerMonth: null, color: "teal" },
    { firstName: "David", lastName: "Patel", email: "david.patel@example.com", phone: "07700900005", goals: "Powerlifting competition prep. Targeting 200kg squat, 140kg bench, 240kg deadlift.", notes: "Competition in September. Needs peaking program from August.", gender: "male", inviteStatus: "ACCEPTED" as const, joinedAt: new Date("2025-01-01"), createdAt: new Date("2024-12-15"), clientType: "in_person", sessionsPerMonth: 12, billingDay: 5, carryoverSessions: 0, color: "purple" },
  ];

  const createdClients: { id: string; firstName: string }[] = [];
  for (const c of clientsData) {
    const client = await prisma.client.create({ data: c });
    createdClients.push({ id: client.id, firstName: client.firstName });
    console.log(`  ✓ ${c.firstName} ${c.lastName} (${c.inviteStatus})`);
  }
  console.log("");

  // ── Weight Logs (for ACCEPTED clients) ──
  console.log("── Weight Logs ──");
  const james = createdClients.find(c => c.firstName === "James")!;
  const sarah = createdClients.find(c => c.firstName === "Sarah")!;
  const david = createdClients.find(c => c.firstName === "David")!;

  // James: trending down 95 → 90kg over 10 weeks
  for (let w = 0; w < 10; w++) {
    const date = new Date();
    date.setDate(date.getDate() - (10 - w) * 7);
    const weight = 95 - w * 0.5 + (Math.random() * 0.6 - 0.3);
    await prisma.clientWeightLog.create({ data: { clientId: james.id, weight: Math.round(weight * 10) / 10, date } });
  }
  console.log("  ✓ James: 10 entries (95→90kg)");

  // Sarah: stable around 62kg
  for (let w = 0; w < 10; w++) {
    const date = new Date();
    date.setDate(date.getDate() - (10 - w) * 7);
    const weight = 62 + (Math.random() * 1 - 0.5);
    await prisma.clientWeightLog.create({ data: { clientId: sarah.id, weight: Math.round(weight * 10) / 10, date } });
  }
  console.log("  ✓ Sarah: 10 entries (~62kg stable)");

  // David: trending up 85 → 88kg
  for (let w = 0; w < 10; w++) {
    const date = new Date();
    date.setDate(date.getDate() - (10 - w) * 7);
    const weight = 85 + w * 0.3 + (Math.random() * 0.4 - 0.2);
    await prisma.clientWeightLog.create({ data: { clientId: david.id, weight: Math.round(weight * 10) / 10, date } });
  }
  console.log("  ✓ David: 10 entries (85→88kg)\n");

  // (detailed workout logs with exercises/sets created below in Program Assignments section)

  // ── Check-In Template ──
  console.log("── Check-In Template ──");
  const template = await prisma.checkInTemplate.create({
    data: {
      name: "Weekly Check-In",
      description: "Fill this in at the start of each week to track your progress.",
    },
  });
  const fieldDefs = [
    { label: "Current Weight (kg)", fieldType: "NUMBER" as const, order: 1, required: true },
    { label: "Sleep Quality", fieldType: "SCALE" as const, order: 2, required: false },
    { label: "Energy Level", fieldType: "SCALE" as const, order: 3, required: false },
    { label: "Nutrition Adherence", fieldType: "SCALE" as const, order: 4, required: false },
    { label: "Training Adherence", fieldType: "SCALE" as const, order: 5, required: false },
    { label: "Progress Photos", fieldType: "IMAGE" as const, order: 6, required: false },
    { label: "How are you feeling? Notes for your coach.", fieldType: "TEXTAREA" as const, order: 7, required: false },
  ];
  const createdFields: string[] = [];
  for (const f of fieldDefs) {
    const field = await prisma.checkInField.create({ data: { templateId: template.id, ...f } });
    createdFields.push(field.id);
  }
  console.log("  ✓ Weekly Check-In template with 7 fields");

  // ── Mock Check-In Submissions ──
  console.log("── Check-In Submissions ──");
  for (const client of [james, sarah, david]) {
    for (let s = 0; s < 3; s++) {
      const subDate = new Date();
      subDate.setDate(subDate.getDate() - (3 - s) * 7);
      const sub = await prisma.checkInSubmission.create({
        data: { templateId: template.id, clientId: client.id, submittedAt: subDate },
      });
      const baseWeight = client.firstName === "James" ? 92 - s * 0.5 : client.firstName === "Sarah" ? 62 : 87 + s * 0.3;
      await prisma.checkInResponse.create({ data: { submissionId: sub.id, fieldId: createdFields[0], value: String(Math.round(baseWeight * 10) / 10) } });
      await prisma.checkInResponse.create({ data: { submissionId: sub.id, fieldId: createdFields[1], value: String(Math.floor(Math.random() * 3) + 7) } });
      await prisma.checkInResponse.create({ data: { submissionId: sub.id, fieldId: createdFields[2], value: String(Math.floor(Math.random() * 3) + 6) } });
      await prisma.checkInResponse.create({ data: { submissionId: sub.id, fieldId: createdFields[3], value: String(Math.floor(Math.random() * 3) + 7) } });
      await prisma.checkInResponse.create({ data: { submissionId: sub.id, fieldId: createdFields[4], value: String(Math.floor(Math.random() * 3) + 7) } });
      await prisma.checkInResponse.create({ data: { submissionId: sub.id, fieldId: createdFields[6], value: "Feeling good this week. Training is going well." } });
    }
    console.log(`  ✓ ${client.firstName}: 3 check-in submissions`);
  }

  // ── Program Assignments ──
  console.log("\n── Program Assignments & Detailed Logs ──");
  const pplProg = await prisma.program.findFirst({ where: { name: "Push Pull Legs" } });
  const ulProg = await prisma.program.findFirst({ where: { name: "Upper Lower Split" } });

  if (pplProg) {
    await prisma.clientProgram.create({ data: { clientId: james.id, programId: pplProg.id } });
    await prisma.clientProgram.create({ data: { clientId: david.id, programId: pplProg.id } });
  }
  if (ulProg) {
    await prisma.clientProgram.create({ data: { clientId: sarah.id, programId: ulProg.id } });
  }

  // ── Detailed Workout Logs with Exercises and Sets ──
  // James & David: Push Pull Legs (4 weeks)
  for (const client of [james, david]) {
    const isJames = client.firstName === "James";
    for (let week = 0; week < 4; week++) {
      // Push Day
      const pushDate = new Date();
      pushDate.setDate(pushDate.getDate() - (4 - week) * 7);
      const pushLog = await prisma.clientWorkoutLog.create({
        data: { clientId: client.id, date: pushDate, name: "Push Day", notes: week === 3 ? "Felt strong today" : null },
      });

      const benchWeight = (isJames ? 80 : 100) + week * 2.5;
      const benchEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pushLog.id, exerciseName: "Barbell Bench Press", order: 1 },
      });
      for (let s = 1; s <= 4; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: benchEx.id, setNumber: s, weight: benchWeight, reps: s <= 2 ? 10 : 8, completed: true },
        });
      }

      const ohpWeight = (isJames ? 40 : 55) + week * 1.25;
      const ohpEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pushLog.id, exerciseName: "Overhead Press", order: 2 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: ohpEx.id, setNumber: s, weight: ohpWeight, reps: s <= 2 ? 10 : 8, completed: true },
        });
      }

      const inclineWeight = (isJames ? 26 : 34) + week * 2;
      const inclineEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pushLog.id, exerciseName: "Incline Dumbbell Press", order: 3 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: inclineEx.id, setNumber: s, weight: inclineWeight, reps: 12, completed: true },
        });
      }

      const latRaiseEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pushLog.id, exerciseName: "Dumbbell Lateral Raise", order: 4 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: latRaiseEx.id, setNumber: s, weight: 10 + week, reps: 15, completed: true },
        });
      }

      // Pull Day (1 day later)
      const pullDate = new Date(pushDate);
      pullDate.setDate(pullDate.getDate() + 1);
      const pullLog = await prisma.clientWorkoutLog.create({
        data: { clientId: client.id, date: pullDate, name: "Pull Day", notes: null },
      });

      const dlWeight = (isJames ? 100 : 140) + week * 5;
      const dlEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pullLog.id, exerciseName: "Barbell Deadlift", order: 1 },
      });
      for (let s = 1; s <= 4; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: dlEx.id, setNumber: s, weight: dlWeight, reps: s <= 2 ? 6 : 5, completed: true },
        });
      }

      const rowWeight = (isJames ? 60 : 80) + week * 2.5;
      const rowEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pullLog.id, exerciseName: "Barbell Bent-Over Row", order: 2 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: rowEx.id, setNumber: s, weight: rowWeight, reps: 10, completed: true },
        });
      }

      const pullUpEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pullLog.id, exerciseName: "Pull-Ups", order: 3 },
      });
      for (let s = 1; s <= 4; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: pullUpEx.id, setNumber: s, weight: 0, reps: (isJames ? 8 : 12) + Math.floor(week / 2), completed: true },
        });
      }

      const curlWeight = (isJames ? 25 : 30) + week;
      const curlEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: pullLog.id, exerciseName: "Barbell Curl", order: 4 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: curlEx.id, setNumber: s, weight: curlWeight, reps: 12, completed: true },
        });
      }

      // Leg Day (2 days later)
      const legDate = new Date(pushDate);
      legDate.setDate(legDate.getDate() + 2);
      const legLog = await prisma.clientWorkoutLog.create({
        data: { clientId: client.id, date: legDate, name: "Leg Day", notes: null },
      });

      const squatWeight = (isJames ? 90 : 140) + week * 5;
      const squatEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: legLog.id, exerciseName: "Barbell Back Squat", order: 1 },
      });
      for (let s = 1; s <= 4; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: squatEx.id, setNumber: s, weight: squatWeight, reps: s <= 2 ? 8 : 6, completed: true },
        });
      }

      const rdlWeight = (isJames ? 70 : 100) + week * 2.5;
      const rdlEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: legLog.id, exerciseName: "Romanian Deadlift", order: 2 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: rdlEx.id, setNumber: s, weight: rdlWeight, reps: 10, completed: true },
        });
      }

      const lpWeight = (isJames ? 150 : 200) + week * 10;
      const lpEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: legLog.id, exerciseName: "Leg Press", order: 3 },
      });
      for (let s = 1; s <= 3; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: lpEx.id, setNumber: s, weight: lpWeight, reps: 12, completed: true },
        });
      }

      const calfEx = await prisma.workoutExerciseLog.create({
        data: { workoutLogId: legLog.id, exerciseName: "Standing Calf Raise", order: 4 },
      });
      for (let s = 1; s <= 4; s++) {
        await prisma.workoutSetLog.create({
          data: { exerciseLogId: calfEx.id, setNumber: s, weight: 60 + week * 5, reps: 15, completed: true },
        });
      }
    }
    console.log(`  ✓ ${client.firstName}: 12 detailed workout logs (Push/Pull/Legs x 4 weeks)`);
  }

  // Sarah: Upper/Lower Split (4 weeks)
  for (let week = 0; week < 4; week++) {
    // Upper Day
    const upperDate = new Date();
    upperDate.setDate(upperDate.getDate() - (4 - week) * 7);
    const upperLog = await prisma.clientWorkoutLog.create({
      data: { clientId: sarah.id, date: upperDate, name: "Upper Body", notes: null },
    });

    const sBenchEx = await prisma.workoutExerciseLog.create({
      data: { workoutLogId: upperLog.id, exerciseName: "Barbell Bench Press", order: 1 },
    });
    const sBenchWeight = 40 + week * 1.25;
    for (let s = 1; s <= 4; s++) {
      await prisma.workoutSetLog.create({
        data: { exerciseLogId: sBenchEx.id, setNumber: s, weight: sBenchWeight, reps: s <= 2 ? 8 : 6, completed: true },
      });
    }

    const sRowEx = await prisma.workoutExerciseLog.create({
      data: { workoutLogId: upperLog.id, exerciseName: "Barbell Bent-Over Row", order: 2 },
    });
    for (let s = 1; s <= 4; s++) {
      await prisma.workoutSetLog.create({
        data: { exerciseLogId: sRowEx.id, setNumber: s, weight: 35 + week * 1.25, reps: 8, completed: true },
      });
    }

    const sOhpEx = await prisma.workoutExerciseLog.create({
      data: { workoutLogId: upperLog.id, exerciseName: "Overhead Press", order: 3 },
    });
    for (let s = 1; s <= 3; s++) {
      await prisma.workoutSetLog.create({
        data: { exerciseLogId: sOhpEx.id, setNumber: s, weight: 25 + week, reps: 10, completed: true },
      });
    }

    // Lower Day (2 days later)
    const lowerDate = new Date(upperDate);
    lowerDate.setDate(lowerDate.getDate() + 2);
    const lowerLog = await prisma.clientWorkoutLog.create({
      data: { clientId: sarah.id, date: lowerDate, name: "Lower Body", notes: null },
    });

    const sSquatEx = await prisma.workoutExerciseLog.create({
      data: { workoutLogId: lowerLog.id, exerciseName: "Barbell Back Squat", order: 1 },
    });
    for (let s = 1; s <= 4; s++) {
      await prisma.workoutSetLog.create({
        data: { exerciseLogId: sSquatEx.id, setNumber: s, weight: 55 + week * 2.5, reps: s <= 2 ? 8 : 6, completed: true },
      });
    }

    const sRdlEx = await prisma.workoutExerciseLog.create({
      data: { workoutLogId: lowerLog.id, exerciseName: "Romanian Deadlift", order: 2 },
    });
    for (let s = 1; s <= 4; s++) {
      await prisma.workoutSetLog.create({
        data: { exerciseLogId: sRdlEx.id, setNumber: s, weight: 45 + week * 2.5, reps: 10, completed: true },
      });
    }

    const sHipEx = await prisma.workoutExerciseLog.create({
      data: { workoutLogId: lowerLog.id, exerciseName: "Hip Thrust", order: 3 },
    });
    for (let s = 1; s <= 3; s++) {
      await prisma.workoutSetLog.create({
        data: { exerciseLogId: sHipEx.id, setNumber: s, weight: 60 + week * 5, reps: 12, completed: true },
      });
    }
  }
  console.log("  ✓ Sarah: 8 detailed workout logs (Upper/Lower x 4 weeks)");

  // ── Daily Logs (steps + water) — 30 days of data ──
  console.log("\n── Daily Logs ──");
  const dailyProfiles: Record<string, { baseSteps: number; baseWater: number }> = {
    James: { baseSteps: 9000, baseWater: 2200 },   // active, good water
    Sarah: { baseSteps: 12000, baseWater: 2500 },  // runner, high steps
    David: { baseSteps: 7000, baseWater: 1800 },   // lifter, less cardio
  };
  for (const client of [james, sarah, david]) {
    const profile = dailyProfiles[client.firstName];
    for (let d = 0; d < 30; d++) {
      const date = new Date();
      date.setDate(date.getDate() - (30 - d));
      // Weekend days tend to have fewer steps
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const stepsVariance = Math.floor(Math.random() * 4000) - 2000;
      const waterVariance = Math.floor(Math.random() * 800) - 400;
      const steps = Math.max(2000, profile.baseSteps + stepsVariance + (isWeekend ? -2000 : 0));
      const waterMl = Math.max(500, profile.baseWater + waterVariance + (isWeekend ? -300 : 0));
      await prisma.clientDailyLog.create({
        data: { clientId: client.id, date, steps, waterMl },
      });
    }
    console.log(`  ✓ ${client.firstName}: 30 daily logs (steps + water)`);
  }

  console.log("  ✓ Program assignments, workout logs, daily logs");

  // ── Coach Sessions (in-person clients) ──
  console.log("\n── Coach Sessions ──");

  const inPersonClients = [
    { id: james.id, name: "James" },
    { id: sarah.id, name: "Sarah" },
    { id: david.id, name: "David" },
  ];

  const timeSlots = [
    { start: "07:00", end: "08:00" },
    { start: "08:30", end: "09:30" },
    { start: "10:00", end: "11:00" },
    { start: "11:30", end: "12:30" },
    { start: "14:00", end: "15:00" },
    { start: "15:30", end: "16:30" },
    { start: "17:00", end: "18:00" },
    { start: "18:30", end: "19:30" },
  ];

  // Past sessions (last 3 weeks — completed)
  for (let week = 3; week >= 1; week--) {
    for (const client of inPersonClients) {
      const sessionsThisWeek = client.name === "David" ? 3 : client.name === "James" ? 2 : 1;
      for (let s = 0; s < sessionsThisWeek; s++) {
        const date = new Date();
        date.setDate(date.getDate() - week * 7 + s * 2);
        date.setHours(0, 0, 0, 0);
        const slot = timeSlots[(week * 3 + s) % timeSlots.length];
        await prisma.coachSession.create({
          data: {
            clientId: client.id,
            date,
            startTime: slot.start,
            endTime: slot.end,
            status: "completed",
            notes: null,
          },
        });
      }
    }
  }
  console.log("  ✓ Past sessions (3 weeks of completed sessions)");

  // This week's sessions (booked)
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  for (let d = 0; d < 5; d++) { // Mon-Fri
    const date = new Date();
    date.setDate(today.getDate() + mondayOffset + d);
    date.setHours(0, 0, 0, 0);

    // James: Mon, Wed
    if (d === 0 || d === 2) {
      await prisma.coachSession.create({
        data: { clientId: james.id, date, startTime: "07:00", endTime: "08:00", status: date < today ? "completed" : "booked" },
      });
    }
    // Sarah: Tue
    if (d === 1) {
      await prisma.coachSession.create({
        data: { clientId: sarah.id, date, startTime: "10:00", endTime: "11:00", status: date < today ? "completed" : "booked" },
      });
    }
    // David: Mon, Wed, Fri
    if (d === 0 || d === 2 || d === 4) {
      await prisma.coachSession.create({
        data: { clientId: david.id, date, startTime: "17:00", endTime: "18:00", status: date < today ? "completed" : "booked" },
      });
    }
  }

  // Today's sessions specifically (if not already covered)
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  // Add a session for today if today is a weekday
  if (todayDate.getDay() >= 1 && todayDate.getDay() <= 5) {
    await prisma.coachSession.create({
      data: { clientId: james.id, date: todayDate, startTime: "15:30", endTime: "16:30", status: "booked", notes: "Focus on upper body" },
    }).catch(() => {}); // ignore if duplicate
  }

  // Next week sessions (booked)
  for (let d = 0; d < 5; d++) {
    const date = new Date();
    date.setDate(today.getDate() + mondayOffset + 7 + d);
    date.setHours(0, 0, 0, 0);

    if (d === 0 || d === 2) {
      await prisma.coachSession.create({
        data: { clientId: james.id, date, startTime: "07:00", endTime: "08:00", status: "booked" },
      });
    }
    if (d === 1 || d === 3) {
      await prisma.coachSession.create({
        data: { clientId: sarah.id, date, startTime: "10:00", endTime: "11:00", status: "booked" },
      });
    }
    if (d === 0 || d === 2 || d === 4) {
      await prisma.coachSession.create({
        data: { clientId: david.id, date, startTime: "17:00", endTime: "18:00", status: "booked" },
      });
    }
  }
  console.log("  ✓ This week + next week sessions (booked)");

  console.log("\nDone! All seed data loaded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
