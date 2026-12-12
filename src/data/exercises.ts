export type Group = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core';
export type Equip = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight';
/** weight: kg on the bar; bodyweight: optional added kg; time: seconds instead of reps */
export type Kind = 'weight' | 'bodyweight' | 'time';

export interface Exercise {
  id: string;
  name: string;
  group: Group;
  muscles: string;
  equipment: Equip[];
  kind: Kind;
  /** default rest in seconds */
  rest: number;
  cues: [string, string, string];
}

type Row = [string, string, Group, string, Equip[], Kind, number, [string, string, string]];

const rows: Row[] = [
  // chest
  ['bench-press', 'Bench press', 'chest', 'Chest, front shoulders, triceps', ['barbell'], 'weight', 180, [
    'Eyes under the bar, feet flat, shoulder blades pinched together.',
    'Lower the bar to your lower chest with elbows about 45° from your sides.',
    'Press up and slightly back until the bar is over your shoulders.']],
  ['incline-db-press', 'Incline dumbbell press', 'chest', 'Upper chest, front shoulders, triceps', ['dumbbell'], 'weight', 120, [
    'Set the bench to 30–45° and start with the dumbbells over your shoulders.',
    'Lower them to the sides of your upper chest, forearms vertical.',
    'Press up and slightly in without knocking the dumbbells together.']],
  ['db-bench-press', 'Dumbbell bench press', 'chest', 'Chest, front shoulders, triceps', ['dumbbell'], 'weight', 120, [
    'Kick the dumbbells up off your knees as you lie back.',
    'Lower until your elbows are just below the bench.',
    'Press up with your wrists stacked over your elbows.']],
  ['push-up', 'Push-up', 'chest', 'Chest, triceps, core', ['bodyweight'], 'bodyweight', 90, [
    'Hands a little wider than your shoulders, body in one straight line.',
    'Lower until your chest is a fist’s height from the floor.',
    'Push the floor away; elbows angle back, not out to the sides.']],
  ['dip', 'Dip', 'chest', 'Lower chest, triceps, front shoulders', ['bodyweight'], 'bodyweight', 120, [
    'Start with locked arms and your shoulders pulled down, away from your ears.',
    'Lean forward a little and lower until your upper arms are level with the bars.',
    'Press back up to straight arms without swinging.']],
  ['cable-fly', 'Cable fly', 'chest', 'Chest', ['cable'], 'weight', 90, [
    'Set the pulleys at shoulder height and take a split stance.',
    'Keep a soft bend in your elbows and bring the handles together in an arc.',
    'Let your chest stretch on the way back; stop before your shoulders roll forward.']],
  ['machine-chest-press', 'Machine chest press', 'chest', 'Chest, triceps', ['machine'], 'weight', 90, [
    'Set the seat so the handles line up with your mid-chest.',
    'Press until your arms are straight but not locked hard.',
    'Return slowly until your hands are beside your chest.']],
  // back
  ['deadlift', 'Deadlift', 'back', 'Hamstrings, glutes, lower and upper back', ['barbell'], 'weight', 180, [
    'Stand with the bar over your mid-foot, shins a few centimetres away.',
    'Grip just outside your legs, chest up, and pull the slack out of the bar.',
    'Push the floor away and stand tall; lower it the way it came up.']],
  ['barbell-row', 'Barbell row', 'back', 'Upper back, lats, rear shoulders', ['barbell'], 'weight', 150, [
    'Hinge until your torso is at about 45° and let the bar hang at arm’s length.',
    'Pull the bar to your lower ribs, elbows travelling back.',
    'Lower under control without standing up between reps.']],
  ['pull-up', 'Pull-up', 'back', 'Lats, upper back, biceps', ['bodyweight'], 'bodyweight', 150, [
    'Hang from an overhand grip a little wider than your shoulders.',
    'Pull your shoulder blades down, then drive your elbows to your sides.',
    'Get your chin over the bar and lower to straight arms.']],
  ['chin-up', 'Chin-up', 'back', 'Lats, biceps', ['bodyweight'], 'bodyweight', 150, [
    'Hang from an underhand grip, hands shoulder-width apart.',
    'Pull until your chin clears the bar, chest towards it.',
    'Lower slowly to a full hang on every rep.']],
  ['lat-pulldown', 'Lat pulldown', 'back', 'Lats, biceps', ['cable'], 'weight', 90, [
    'Lock your knees under the pad and grip a little wider than your shoulders.',
    'Pull the bar to your upper chest, leaning back only slightly.',
    'Let your arms straighten fully at the top.']],
  ['seated-cable-row', 'Seated cable row', 'back', 'Mid back, lats, biceps', ['cable'], 'weight', 90, [
    'Sit tall with a slight bend in your knees.',
    'Pull the handle to your stomach and squeeze your shoulder blades together.',
    'Reach forward under control without rounding your lower back.']],
  ['one-arm-db-row', 'One-arm dumbbell row', 'back', 'Lats, mid back', ['dumbbell'], 'weight', 90, [
    'Put one knee and one hand on a bench, back flat.',
    'Row the dumbbell towards your hip, not your chest.',
    'Lower until your arm is straight and your shoulder reaches forward.']],
  ['inverted-row', 'Inverted row', 'back', 'Upper back, biceps', ['bodyweight'], 'bodyweight', 90, [
    'Lie under a low bar or the edge of a sturdy table and grip it shoulder-width.',
    'Keep your body straight from heels to head.',
    'Pull your chest to the bar, then lower to straight arms.']],
  // legs
  ['back-squat', 'Back squat', 'legs', 'Quads, glutes, adductors', ['barbell'], 'weight', 180, [
    'Bar on your upper back, feet shoulder-width, toes slightly out.',
    'Sit down between your hips until your thighs are at least parallel.',
    'Drive up with your chest and hips rising together.']],
  ['front-squat', 'Front squat', 'legs', 'Quads, glutes, upper back', ['barbell'], 'weight', 180, [
    'Rest the bar on the front of your shoulders, elbows high.',
    'Squat straight down, keeping your torso upright.',
    'Drive up through your whole foot without letting your elbows drop.']],
  ['romanian-deadlift', 'Romanian deadlift', 'legs', 'Hamstrings, glutes', ['barbell'], 'weight', 150, [
    'Start standing with the bar, knees slightly bent.',
    'Push your hips back and slide the bar down your thighs until your hamstrings stretch.',
    'Squeeze your glutes to stand up; keep your back flat throughout.']],
  ['leg-press', 'Leg press', 'legs', 'Quads, glutes', ['machine'], 'weight', 120, [
    'Feet hip-width in the middle of the platform.',
    'Lower until your knees reach about 90° without your hips lifting off the seat.',
    'Press back up without locking your knees hard.']],
  ['bulgarian-split-squat', 'Bulgarian split squat', 'legs', 'Quads, glutes', ['dumbbell', 'bodyweight'], 'weight', 90, [
    'Rest your back foot on a bench, front foot a long stride ahead.',
    'Lower straight down until your back knee nearly touches the floor.',
    'Push through your front heel; finish one side, then switch.']],
  ['goblet-squat', 'Goblet squat', 'legs', 'Quads, glutes', ['dumbbell'], 'weight', 90, [
    'Hold one dumbbell upright against your chest.',
    'Squat down between your knees, elbows inside your thighs.',
    'Stand up tall, keeping the weight close.']],
  ['walking-lunge', 'Walking lunge', 'legs', 'Quads, glutes', ['dumbbell'], 'weight', 90, [
    'Hold a dumbbell in each hand, arms by your sides.',
    'Step forward and lower until both knees are near 90°.',
    'Drive through the front foot into the next step.']],
  ['reverse-lunge', 'Reverse lunge', 'legs', 'Quads, glutes', ['bodyweight'], 'bodyweight', 60, [
    'Stand tall, then step one foot well behind you.',
    'Lower until your back knee hovers above the floor.',
    'Push through your front heel to return; alternate legs.']],
  ['leg-curl', 'Leg curl', 'legs', 'Hamstrings', ['machine'], 'weight', 60, [
    'Line your knees up with the machine’s pivot.',
    'Curl the pad as far as it goes without lifting your hips.',
    'Lower slowly, over about two seconds.']],
  ['leg-extension', 'Leg extension', 'legs', 'Quads', ['machine'], 'weight', 60, [
    'Set the pad just above your ankles.',
    'Straighten your legs and pause at the top.',
    'Lower under control; don’t let the stack crash.']],
  ['calf-raise', 'Calf raise', 'legs', 'Calves', ['machine', 'bodyweight'], 'weight', 60, [
    'Balls of your feet on a step, heels hanging off.',
    'Rise as high as you can and pause for a second.',
    'Lower until your calves fully stretch.']],
  ['hip-thrust', 'Hip thrust', 'legs', 'Glutes, hamstrings', ['barbell'], 'weight', 120, [
    'Upper back on a bench, a padded bar over your hips.',
    'Drive through your heels until your hips are level with your shoulders.',
    'Keep your chin tucked and ribs down at the top.']],
  ['glute-bridge', 'Glute bridge', 'legs', 'Glutes, hamstrings', ['bodyweight'], 'bodyweight', 60, [
    'Lie on your back, knees bent, feet flat near your hips.',
    'Press through your heels until your body is straight from knees to shoulders.',
    'Hold for a second, then lower.']],
  ['bodyweight-squat', 'Bodyweight squat', 'legs', 'Quads, glutes', ['bodyweight'], 'bodyweight', 60, [
    'Feet shoulder-width, arms forward for balance.',
    'Sit down until your thighs are at least parallel.',
    'Stand up fully and squeeze your glutes.']],
  ['db-romanian-deadlift', 'Dumbbell Romanian deadlift', 'legs', 'Hamstrings, glutes', ['dumbbell'], 'weight', 90, [
    'Hold the dumbbells in front of your thighs, knees soft.',
    'Hinge back until the dumbbells pass your knees and your hamstrings stretch.',
    'Stand up by pushing your hips forward.']],
  ['step-up', 'Step-up', 'legs', 'Quads, glutes', ['dumbbell', 'bodyweight'], 'weight', 60, [
    'Put your whole foot on a bench or a sturdy chair.',
    'Stand up through that leg without pushing off the back foot.',
    'Lower slowly; finish one side before switching.']],
  // shoulders
  ['overhead-press', 'Overhead press', 'shoulders', 'Shoulders, triceps, upper chest', ['barbell'], 'weight', 150, [
    'Bar at your collarbones, grip just outside your shoulders.',
    'Press straight up, moving your head back slightly to clear the bar.',
    'Finish with the bar over your mid-foot and your arms locked.']],
  ['db-shoulder-press', 'Dumbbell shoulder press', 'shoulders', 'Shoulders, triceps', ['dumbbell'], 'weight', 90, [
    'Sit tall with the dumbbells at shoulder height, palms forward.',
    'Press up until your arms are straight.',
    'Lower until the dumbbells are level with your ears.']],
  ['lateral-raise', 'Lateral raise', 'shoulders', 'Side shoulders', ['dumbbell'], 'weight', 60, [
    'Stand with light dumbbells at your sides, elbows slightly bent.',
    'Raise them out to the sides until your arms are level with your shoulders.',
    'Lower slowly, leading with your elbows.']],
  ['rear-delt-fly', 'Rear delt fly', 'shoulders', 'Rear shoulders, upper back', ['dumbbell'], 'weight', 60, [
    'Hinge forward with a flat back, dumbbells hanging below your chest.',
    'Raise them out to the sides with a soft bend in your elbows.',
    'Pause at shoulder height, then lower.']],
  ['face-pull', 'Face pull', 'shoulders', 'Rear shoulders, upper back', ['cable'], 'weight', 60, [
    'Set a rope at face height and step back until the stack lifts.',
    'Pull the rope towards your eyes, hands ending beside your ears.',
    'Pause, then return slowly.']],
  ['pike-push-up', 'Pike push-up', 'shoulders', 'Shoulders, triceps', ['bodyweight'], 'bodyweight', 90, [
    'Start in a push-up, then walk your feet in so your hips point up.',
    'Lower the top of your head towards the floor between your hands.',
    'Press back up to straight arms.']],
  // arms
  ['barbell-curl', 'Barbell curl', 'arms', 'Biceps', ['barbell'], 'weight', 60, [
    'Hold the bar at shoulder width, elbows at your sides.',
    'Curl it up without swinging your torso.',
    'Lower all the way to straight arms.']],
  ['db-curl', 'Dumbbell curl', 'arms', 'Biceps', ['dumbbell'], 'weight', 60, [
    'Stand tall with your palms facing forward.',
    'Curl both dumbbells, keeping your elbows still.',
    'Lower slowly, over about two seconds.']],
  ['hammer-curl', 'Hammer curl', 'arms', 'Biceps, forearms', ['dumbbell'], 'weight', 60, [
    'Hold the dumbbells with your palms facing each other.',
    'Curl up while keeping that grip.',
    'Lower until your arms are straight.']],
  ['triceps-pushdown', 'Triceps pushdown', 'arms', 'Triceps', ['cable'], 'weight', 60, [
    'Grip a bar or rope at chest height, elbows tucked in.',
    'Push down until your arms are straight.',
    'Let it rise until your elbows pass 90°, upper arms still.']],
  ['overhead-triceps-extension', 'Overhead triceps extension', 'arms', 'Triceps', ['dumbbell'], 'weight', 60, [
    'Hold one dumbbell with both hands overhead.',
    'Lower it behind your head, elbows pointing up.',
    'Extend back to straight arms.']],
  ['diamond-push-up', 'Diamond push-up', 'arms', 'Triceps, inner chest', ['bodyweight'], 'bodyweight', 90, [
    'Touch your thumbs and index fingers to make a diamond under your chest.',
    'Keep your elbows close to your ribs as you lower.',
    'Lock out fully at the top of each rep.']],
  ['bench-dip', 'Bench dip', 'arms', 'Triceps', ['bodyweight'], 'bodyweight', 60, [
    'Hands on the edge of a bench or chair behind you, legs out in front.',
    'Bend your elbows until your upper arms are level with the seat.',
    'Press back up without shrugging.']],
  // core
  ['plank', 'Plank', 'core', 'Abs, deep core', ['bodyweight'], 'time', 60, [
    'Forearms under your shoulders, body straight from head to heels.',
    'Squeeze your glutes and brace your stomach.',
    'Breathe steadily; stop the set when your hips sag.']],
  ['side-plank', 'Side plank', 'core', 'Obliques', ['bodyweight'], 'time', 45, [
    'Elbow under your shoulder, feet stacked.',
    'Lift your hips until your body is straight.',
    'Hold for the time on one side, then switch.']],
  ['hanging-leg-raise', 'Hanging leg raise', 'core', 'Abs, hip flexors', ['bodyweight'], 'bodyweight', 60, [
    'Hang from a bar with straight arms.',
    'Raise your legs by curling your pelvis up, not just lifting your knees.',
    'Lower slowly without swinging.']],
  ['dead-bug', 'Dead bug', 'core', 'Abs, deep core', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back, arms up, knees bent at 90° over your hips.',
    'Lower the opposite arm and leg slowly, lower back pressed to the floor.',
    'Return and switch sides; each side counts as one rep.']],
  ['cable-crunch', 'Cable crunch', 'core', 'Abs', ['cable'], 'weight', 60, [
    'Kneel facing a high pulley with the rope beside your head.',
    'Crunch down by bringing your ribs towards your hips.',
    'Return slowly until your abs stretch.']],
];

export const EXERCISES: Exercise[] = rows.map(([id, name, group, muscles, equipment, kind, rest, cues]) => ({
  id, name, group, muscles, equipment, kind, rest, cues,
}));

export const EX: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export const GROUPS: { id: Group; label: string }[] = [
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'legs', label: 'Legs' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' },
  { id: 'core', label: 'Core' },
];

export const EQUIP_LABEL: Record<Equip, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbells',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
};

/** Exercises that work the same group, for the logger's swap sheet. */
export function alternatives(id: string): Exercise[] {
  const e = EX[id];
  if (!e) return [];
  return EXERCISES.filter((x) => x.group === e.group && x.id !== id && (x.kind === 'time') === (e.kind === 'time'));
}
