# GymTrack – Mobile App Interface Design

## Brand Identity

**App Name:** GymTrack  
**Tagline:** Log. Progress. Achieve.  
**Personality:** Energetic, motivating, clean, and focused — like a premium fitness app.

### Color Palette

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| `primary` | `#E85D26` | `#FF6B35` | Brand orange — energy, action |
| `background` | `#F8F8F8` | `#0F0F0F` | Screen backgrounds |
| `surface` | `#FFFFFF` | `#1A1A1A` | Cards, modals |
| `foreground` | `#1A1A1A` | `#F0F0F0` | Primary text |
| `muted` | `#8A8A8A` | `#666666` | Secondary text |
| `border` | `#E8E8E8` | `#2A2A2A` | Dividers, borders |
| `success` | `#22C55E` | `#4ADE80` | Completed, streaks |
| `warning` | `#F59E0B` | `#FBBF24` | Reminders |
| `error` | `#EF4444` | `#F87171` | Destructive actions |
| `gold` | `#FFD700` | `#FFD700` | Gold medals |
| `silver` | `#C0C0C0` | `#C0C0C0` | Silver medals |
| `bronze` | `#CD7F32` | `#CD7F32` | Bronze medals |

---

## Screen List

1. **Home (Dashboard)** — Overview of recent activity, streak, quick-start workout
2. **Workout Log (History)** — Scrollable list of all past workouts
3. **Log Workout (Active/New)** — Create/edit a workout session with exercises
4. **Exercise Detail** — Add sets/reps/weight for a specific exercise
5. **Workout Detail** — View a completed workout with photos, notes, exercises
6. **Medals & Achievements** — Gallery of earned medals and progress toward next ones
7. **Progress Photos** — Grid view of all attached workout photos over time

---

## Primary Content & Functionality Per Screen

### 1. Home (Dashboard)
- **Header:** App logo + greeting ("Good morning, Champ!")
- **Streak Card:** Current workout streak (days), fire emoji, motivational text
- **Quick Stats Row:** Total workouts, this week count, total volume lifted
- **Recent Workouts:** Last 3 workout cards (date, name, exercise count, duration)
- **Start Workout Button:** Large CTA at bottom — "Start New Workout"
- **Latest Medal:** Show most recently earned medal badge

### 2. Workout Log (History Tab)
- **Search/Filter bar:** Filter by date, muscle group, or keyword
- **Grouped list by month:** Section headers (e.g., "February 2026")
- **Workout card:** Date, workout name, duration, exercise count, thumbnail photo (if any)
- **Swipe to delete:** Left swipe reveals delete action
- **Empty state:** Illustration + "No workouts yet. Start your first one!"

### 3. Log Workout (New/Edit)
- **Workout name field:** Auto-suggest (e.g., "Push Day", "Leg Day")
- **Date/time picker:** Defaults to now
- **Duration timer:** Auto-running stopwatch while logging
- **Exercise list:** Expandable cards per exercise with sets/reps/weight
- **Add Exercise button:** Opens exercise picker/search
- **Notes textarea:** Free-form notes for the session
- **Add Photos button:** Opens image picker (camera or library)
- **Photo thumbnails row:** Horizontal scroll of attached photos
- **Save/Finish button:** Saves workout and navigates to detail view

### 4. Exercise Detail (within Log Workout)
- **Exercise name header**
- **Sets table:** Set #, Weight (kg/lbs), Reps, checkbox (done)
- **Add Set button:** Appends a new row
- **Previous performance:** Shows last time this exercise was done (for reference)
- **Rest timer:** Optional countdown between sets

### 5. Workout Detail (View)
- **Header:** Workout name, date, duration badge
- **Photo carousel:** Swipeable full-width photos at top
- **Notes section:** Displayed as styled text block
- **Exercises list:** Each exercise with all sets/reps/weight
- **Volume summary:** Total weight lifted in session
- **Share button:** Share workout summary as image
- **Edit button:** Opens edit mode

### 6. Medals & Achievements
- **Progress summary:** "X of Y medals earned"
- **Medal grid:** 3-column grid of medal cards (earned = colored, unearned = grayscale)
- **Medal card:** Icon, name, description, earned date (if earned)
- **Medal categories:** Consistency (streaks), Volume (weight lifted), Frequency (workouts/week)
- **Tap medal:** Shows detail modal with criteria and progress bar

### 7. Progress Photos
- **Chronological grid:** 3-column masonry grid
- **Date labels:** Floating date badges on photos
- **Tap to expand:** Full-screen viewer with swipe navigation
- **Filter by date range:** Date picker at top

---

## Key User Flows

### Flow 1: Log a New Workout
1. Home → Tap "Start New Workout"
2. Log Workout screen opens with timer running
3. Enter workout name → Add exercises → Enter sets/reps/weight
4. Add photos (camera or library) → Add notes
5. Tap "Finish Workout" → Workout Detail screen
6. Achievement check: if streak milestone → Medal earned modal pops up

### Flow 2: View Past Workout
1. History Tab → Tap any workout card
2. Workout Detail screen → Swipe through photos
3. Read notes, review exercises and volume

### Flow 3: Check Medals
1. Medals Tab → Browse earned/unearned medals
2. Tap a medal → Detail modal with criteria and progress bar
3. Motivated to keep going!

### Flow 4: Browse Progress Photos
1. Home → Tap photo thumbnail OR History → Tap workout → Tap photo
2. Full-screen photo viewer with date context

---

## Navigation Structure

**Bottom Tab Bar (4 tabs):**
- `house.fill` → Home (Dashboard)
- `list.bullet` → History (Workout Log)
- `plus.circle.fill` → New Workout (center, prominent)
- `medal.fill` → Medals & Achievements

**Modal/Stack Screens:**
- Workout Detail (pushed from History)
- Log Workout (modal sheet from + button)
- Exercise Picker (modal from Log Workout)
- Photo Viewer (modal from Workout Detail)

---

## Design Principles

- **One-handed usage:** Primary actions (Start Workout, Add Set) reachable with thumb
- **Dark mode first:** Gym environments are often dark — dark mode should look premium
- **Data density:** Show maximum useful info without clutter
- **Motivational micro-copy:** "You crushed it!", "New personal best!", "Streak on fire!"
- **iOS HIG compliance:** Native feel with proper spacing (16px base), SF Symbols, system fonts
