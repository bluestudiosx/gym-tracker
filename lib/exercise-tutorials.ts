export interface ExerciseTutorial {
  name: string;
  muscleGroup: string;
  description: string;
  formTips: string[];
  commonMistakes: string[];
  targetMuscles: string[];
}

export const EXERCISE_TUTORIALS: Record<string, ExerciseTutorial> = {
  "Bench Press": {
    name: "Bench Press",
    muscleGroup: "Chest",
    description: "A compound pushing exercise that targets the chest, shoulders, and triceps.",
    formTips: [
      "Retract your shoulder blades and arch your upper back slightly",
      "Grip the bar slightly wider than shoulder width",
      "Lower the bar to your mid-chest, not your neck",
      "Drive your feet into the floor for stability",
      "Press the bar up and slightly back toward the rack",
    ],
    commonMistakes: [
      "Flaring elbows out to 90 degrees (keep at ~45-75 degrees)",
      "Bouncing the bar off your chest",
      "Lifting hips off the bench",
      "Not using a full range of motion",
    ],
    targetMuscles: ["Pectoralis Major", "Anterior Deltoid", "Triceps"],
  },
  "Squat": {
    name: "Squat",
    muscleGroup: "Legs",
    description: "The king of lower body exercises. Targets quads, glutes, and core.",
    formTips: [
      "Keep your chest up and core braced throughout",
      "Push your knees out over your toes",
      "Go at least to parallel (hip crease below knee)",
      "Drive through your whole foot, not just toes",
      "Keep the bar centered over mid-foot",
    ],
    commonMistakes: [
      "Knees caving inward",
      "Rounding the lower back (butt wink)",
      "Rising on toes at the bottom",
      "Not hitting proper depth",
    ],
    targetMuscles: ["Quadriceps", "Glutes", "Hamstrings", "Core"],
  },
  "Deadlift": {
    name: "Deadlift",
    muscleGroup: "Back",
    description: "A full-body compound lift that primarily targets the posterior chain.",
    formTips: [
      "Stand with feet hip-width apart, bar over mid-foot",
      "Hinge at the hips, keep your back flat",
      "Grip the bar just outside your knees",
      "Push the floor away rather than pulling the bar up",
      "Lock out by squeezing your glutes at the top",
    ],
    commonMistakes: [
      "Rounding the lower back",
      "Starting with hips too low (it's not a squat)",
      "Letting the bar drift away from your body",
      "Hyperextending at the top",
    ],
    targetMuscles: ["Erector Spinae", "Glutes", "Hamstrings", "Traps"],
  },
  "Overhead Press": {
    name: "Overhead Press",
    muscleGroup: "Shoulders",
    description: "A compound pressing movement for shoulder strength and size.",
    formTips: [
      "Start with the bar at collarbone height",
      "Brace your core and squeeze your glutes",
      "Press the bar straight up, moving your head back then forward",
      "Lock out fully overhead with biceps by ears",
      "Keep your wrists stacked over your elbows",
    ],
    commonMistakes: [
      "Excessive back lean (turning it into an incline press)",
      "Not bracing the core",
      "Pressing the bar forward instead of straight up",
    ],
    targetMuscles: ["Anterior Deltoid", "Lateral Deltoid", "Triceps", "Upper Chest"],
  },
  "Barbell Row": {
    name: "Barbell Row",
    muscleGroup: "Back",
    description: "A compound pulling exercise for back thickness.",
    formTips: [
      "Hinge forward to about 45 degrees",
      "Pull the bar to your lower chest/upper abdomen",
      "Squeeze your shoulder blades together at the top",
      "Control the eccentric (lowering) phase",
      "Keep your core braced throughout",
    ],
    commonMistakes: [
      "Using too much body English (jerking the weight)",
      "Not pulling to the right spot",
      "Standing too upright",
    ],
    targetMuscles: ["Latissimus Dorsi", "Rhomboids", "Rear Deltoid", "Biceps"],
  },
  "Pull-ups": {
    name: "Pull-ups",
    muscleGroup: "Back",
    description: "A bodyweight pulling exercise for back width and arm strength.",
    formTips: [
      "Start from a dead hang with arms fully extended",
      "Pull your chest to the bar, not just your chin",
      "Engage your lats by pulling your elbows down and back",
      "Control the descent — don't just drop",
      "Keep your core tight to avoid swinging",
    ],
    commonMistakes: [
      "Using momentum (kipping) instead of strict form",
      "Not going through full range of motion",
      "Shrugging shoulders up to ears",
    ],
    targetMuscles: ["Latissimus Dorsi", "Biceps", "Rear Deltoid", "Core"],
  },
  "Dumbbell Curl": {
    name: "Dumbbell Curl",
    muscleGroup: "Arms",
    description: "An isolation exercise for bicep development.",
    formTips: [
      "Keep your elbows pinned to your sides",
      "Supinate (rotate) your wrist as you curl up",
      "Squeeze at the top for a full contraction",
      "Lower with control — 2-3 second eccentric",
      "Don't swing your body to lift the weight",
    ],
    commonMistakes: [
      "Swinging the body for momentum",
      "Moving elbows forward during the curl",
      "Going too heavy and losing form",
    ],
    targetMuscles: ["Biceps Brachii", "Brachialis", "Forearms"],
  },
  "Tricep Dips": {
    name: "Tricep Dips",
    muscleGroup: "Arms",
    description: "A compound exercise for tricep and chest development.",
    formTips: [
      "Lean slightly forward for more chest, stay upright for more triceps",
      "Lower until your upper arms are parallel to the floor",
      "Keep your elbows close to your body",
      "Press up to full lockout",
      "Keep your shoulders down and back",
    ],
    commonMistakes: [
      "Going too deep (can stress shoulders)",
      "Flaring elbows out wide",
      "Not controlling the descent",
    ],
    targetMuscles: ["Triceps", "Anterior Deltoid", "Pectoralis Major"],
  },
  "Lunges": {
    name: "Lunges",
    muscleGroup: "Legs",
    description: "A unilateral leg exercise for balance and strength.",
    formTips: [
      "Take a large enough step so both knees reach 90 degrees",
      "Keep your torso upright throughout",
      "Push through the front heel to return to standing",
      "Don't let your front knee drift past your toes excessively",
      "Keep your core engaged for balance",
    ],
    commonMistakes: [
      "Taking too short a step",
      "Leaning forward excessively",
      "Letting the back knee slam into the ground",
    ],
    targetMuscles: ["Quadriceps", "Glutes", "Hamstrings"],
  },
  "Plank": {
    name: "Plank",
    muscleGroup: "Core",
    description: "An isometric core exercise for stability and endurance.",
    formTips: [
      "Keep your body in a straight line from head to heels",
      "Engage your core by pulling your belly button toward your spine",
      "Don't let your hips sag or pike up",
      "Keep your neck neutral — look at the floor",
      "Squeeze your glutes for extra stability",
    ],
    commonMistakes: [
      "Sagging hips (most common)",
      "Piking hips too high",
      "Holding breath instead of breathing steadily",
    ],
    targetMuscles: ["Rectus Abdominis", "Transverse Abdominis", "Obliques"],
  },
  "Lat Pulldown": {
    name: "Lat Pulldown",
    muscleGroup: "Back",
    description: "A machine-based pulling exercise for back width.",
    formTips: [
      "Grip slightly wider than shoulder width",
      "Pull the bar to your upper chest",
      "Lean back slightly and drive elbows down",
      "Squeeze your lats at the bottom of the movement",
      "Control the weight on the way up",
    ],
    commonMistakes: [
      "Pulling behind the neck (shoulder injury risk)",
      "Using too much momentum",
      "Not fully extending arms at the top",
    ],
    targetMuscles: ["Latissimus Dorsi", "Biceps", "Rear Deltoid"],
  },
  "Leg Press": {
    name: "Leg Press",
    muscleGroup: "Legs",
    description: "A machine-based compound leg exercise.",
    formTips: [
      "Place feet shoulder-width apart on the platform",
      "Lower the weight until knees reach about 90 degrees",
      "Press through your whole foot",
      "Don't lock out your knees completely at the top",
      "Keep your lower back pressed against the pad",
    ],
    commonMistakes: [
      "Going too deep and rounding the lower back",
      "Locking knees at the top",
      "Placing feet too high or too low",
    ],
    targetMuscles: ["Quadriceps", "Glutes", "Hamstrings"],
  },
};

export function getTutorial(exerciseName: string): ExerciseTutorial | undefined {
  return EXERCISE_TUTORIALS[exerciseName];
}
