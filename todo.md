# GymTrack TODO

## Phase 1 – Core Features (Completed)
- [x] Configure orange brand theme (primary, gold, silver, bronze colors)
- [x] Create design.md with screen list, flows, and color choices
- [x] Create todo.md
- [x] Define core TypeScript types (Workout, Exercise, WorkoutSet, Medal, AppStats)
- [x] Build AsyncStorage data layer (CRUD for workouts, stats, medals)
- [x] Build WorkoutProvider context with useReducer for global state
- [x] Define all medal criteria in medals.ts
- [x] Build Home/Dashboard screen (streak, stats, recent workouts)
- [x] Build History screen with search and grouped list
- [x] Build New Workout screen (exercise picker, sets, timer)
- [x] Build Workout Detail screen
- [x] Build tab navigation (Home, History, +, Medals, Photos)
- [x] Add photo attachment to new workout (camera + library picker)
- [x] Add notes field to new workout
- [x] Build Progress Photos tab (grid view with full-screen viewer)
- [x] Build Medals screen with tier-colored cards and progress bars
- [x] Build MedalEarnedModal (animated celebration popup)
- [x] Auto-detect and award medals after each workout save
- [x] Generate app icon (dumbbell on orange gradient)
- [x] Update app.config.ts with name, logo URL, and expo-image-picker plugin
- [x] Write and pass unit tests for core logic

## Phase 2 – Settings & Customization (Completed)
- [x] Create color palette definitions (primary + background pairs)
- [x] Update ThemeProvider to support custom color overrides
- [x] Build Settings screen with color palette picker
- [x] Persist user color preferences to AsyncStorage
- [x] Add Settings tab to navigation
- [x] Test color switching across all screens (30 tests passing)

## Phase 3 – Bug Fixes (Completed)
- [x] Fix primary color changes not applying to all UI elements
- [x] Add automatic text color adjustment based on background brightness
- [x] Ensure all buttons and interactive elements use custom primary color
- [x] Test dark background with white text contrast (51 tests passing)

## Phase 4 – Tab Bar Color Fixes (Completed)
- [x] Fix tab bar icons to use dynamic primary color
- [x] Fix center plus button to use dynamic primary color
- [x] Update HapticTab component to use dynamic colors

## Phase 5 – New Major Features
### Workout Types (Gym vs Running)
- [x] Add workoutType field to Workout model (gym | running)
- [x] Create RunningExercise type for distance/pace tracking
- [x] Update new workout screen with type selector
- [x] Add type-specific exercise pickers
- [x] Add distance/pace fields for running workouts
- [ ] Update history screen to show workout type icon

### Expanded Medal System (30+ Medals)
- [x] Create 30+ medals across gym and running categories (36 total)
- [x] Add trophy emoji designs (🥉 🥈 🥇 🏆)
- [x] Implement medal tiers: Bronze (easy), Silver (medium), Gold (hard)
- [x] Add platinum tier for extreme goals
- [x] Create separate medal categories for gym and running
- [x] Update medals.ts with all new medal definitions
- [ ] Update Medals screen to show trophy designs

### Stats Dashboard with Graphs
- [x] Create Stats screen with chart components
- [x] Add line chart for volume trend (weight lifted over time)
- [x] Add bar chart for workouts per week
- [x] Add top 5 exercises display
- [ ] Add streak calendar heatmap
- [ ] Add personal records section
- [x] Integrate react-native-chart-kit for visualizations

### Personal Records (PRs)
- [x] Add PR tracking to Exercise model
- [x] Detect new PRs when logging workouts
- [x] Show PR badge on exercises
- [x] Create PR history view
- [ ] Add PR milestone medals

### Body Measurements
- [x] Create Measurement model (date, weight, bodyFat, chest, arms, waist, legs)
- [x] Build Measurements screen with form
- [x] Add measurement history with trend charts
- [x] Add weight trend line chart
- [ ] Create body composition medals

### Cloud Photo Storage
- [ ] Set up S3 bucket or Firebase Storage
- [ ] Create photo upload service with retry logic
- [ ] Implement local caching for offline access
- [ ] Add upload progress indicator
- [ ] Handle failed uploads gracefully
- [ ] Add photo sync on app startup

### Additional Features
- [ ] Add rest day tracking
- [ ] Create weekly summary generation
- [ ] Add export/share stats as image
- [ ] Implement push notification reminders
- [ ] Add offline mode indicator
- [ ] Create backup/restore functionality

## Testing & Deployment
- [ ] Write unit tests for new features
- [ ] Test all workflows end-to-end
- [ ] Performance test with large datasets
- [ ] Test on iOS and Android
- [ ] Final UI polish and refinements


## Phase 6 – Navigation Restructuring
- [x] Rename Home tab to Gym
- [x] Create new Running tab with running-specific workout view
- [x] Reorder tabs: Gym | History | + (center) | Running | Stats | Medals | Photos | Settings
- [x] Move plus button to center of tab bar
- [x] Update Gym tab to show gym workouts only (filtered by type)
- [x] Update Running tab to show running workouts only (filtered by type)


## Phase 7 – Navigation Redesign (Hamburger Menu)
- [x] Create hamburger menu component (3 bars icon)
- [x] Move all tabs (Gym, Running, History, Stats, Medals, Photos) into hamburger menu
- [x] Create modal/drawer for menu navigation
- [x] Keep plus button centered
- [x] Keep settings button on the right
- [x] Update tab layout: Menu | + (center) | Settings

## Phase 8 – Remaining Features Implementation
- [x] Add workout type selector (Gym vs Running) to new workout screen
- [x] Add running-specific fields (distance, duration, pace) to new workout screen
- [x] Build Body Measurements screen (weight, body fat %, BMI calculator, trend charts)
- [x] Add Measurements to hamburger menu navigation
- [x] Build PR tracking system (detect and display personal records)
- [x] Add Personal Records screen to hamburger menu


## Phase 9 – Stats Overhaul & User Auth

### Gym Stats (Comprehensive)
- [x] Separate stats screen into Gym Stats and Running Stats
- [x] Total volume lifted (all time, this week, this month)
- [x] Strength gains over time (compare first vs latest weight per exercise)
- [x] Most trained muscle groups (pie/bar chart)
- [x] Average workout duration
- [x] Sets and reps completed (totals)
- [x] Weight change tracking (body weight from measurements)
- [x] Best exercises by volume
- [x] Workout frequency (workouts per week trend)
- [x] Personal records summary

### Running Stats (Comprehensive)
- [x] Total distance run (all time, this week, this month)
- [x] Average pace trend over time
- [x] Best pace and longest run highlights
- [x] Run frequency (runs per week)
- [x] Average run duration
- [x] Distance per run trend chart
- [x] Calories burned estimate
- [x] Running streak tracking

### User Registration & Authentication
- [x] Read server/README.md for auth setup
- [x] Implement OAuth login flow
- [x] Add login/register screen
- [x] Protect app routes behind auth
- [x] Show user profile in settings
- [x] Add logout button to Settings screen


## Phase 10 – Per-Exercise Stats
- [x] Build Exercise Stats screen listing all completed exercises with summary metrics
- [x] Show per-exercise: total volume, total sets, total reps, best weight, PR, frequency
- [x] Build Exercise Detail screen with weight progression chart over time
- [x] Show set/rep history for each exercise session
- [x] Add Exercise Stats to hamburger menu navigation
- [x] Only show exercises the user has actually completed


## Phase 11 – Merge Stats & Missing Features
- [x] Merge Exercise Stats into Gym Stats as unified screen with tabs (Overview, Exercises, Calendar)
- [x] Remove separate Exercise Stats from hamburger menu (merged into Gym Stats)
- [x] Build workout calendar heatmap showing training days (90-day view)
- [x] Add rest timer between sets (30s/60s/90s/120s with haptic alerts)
- [x] Build workout templates (save from recent workouts, load, delete)
- [x] Build before/after photo comparison (side-by-side with days counter)
- [ ] Add warm-up set marking (don't count toward volume)
- [x] Add exercise detail view accessible from merged Gym Stats
- [x] Add Templates and Before & After to hamburger menu


## Phase 12 – Cloud Storage & Data Sync
- [x] Read server/README.md for database and file storage setup
- [x] Create database schema for workouts, exercises, sets, photos, measurements, PRs
- [x] Create database schema for user profiles with location (country, state, city)
- [ ] Implement cloud photo upload with S3 storage
- [ ] Add local caching for offline access
- [x] Sync workout data to cloud database on save
- [ ] Add upload progress indicators
- [x] Handle failed uploads with retry logic (sync queue)

## Phase 13 – Leaderboard
- [x] Create leaderboard database queries (most volume, most consistent, fastest runner, etc.)
- [x] Build Leaderboard screen with toggle filters (World, Country, State, City)
- [x] Add leaderboard categories: Most Volume Lifted, Most Consistent, Most Runs
- [x] Add leaderboard per exercise (who lifts the most on bench press, squat, etc.)
- [x] Add Leaderboard button to bottom tab bar next to + button
- [x] Show user rank and position on each leaderboard (highlighted with YOU badge)
- [x] Collect user location via Profile screen for location-based filtering

## Phase 14 – Onboarding, Profile & Account
- [ ] Build onboarding flow (3-4 screens explaining features)
- [x] Build Profile screen (name, avatar, stats summary)
- [x] Add location picker to profile (country, state, city)
- [x] Implement delete account functionality (required by app stores)
- [x] Add profile editing capability (display name, bio, location)

## Phase 15 – Notifications, Reports & Polish
- [x] Add push notification reminders (daily/weekly workout reminders)
- [ ] Build weekly/monthly auto-generated reports
- [x] Add export/share stats as shareable image cards
- [ ] Add workout notes search
- [x] Add exercise tutorials/descriptions
- [x] Add warm-up set marking
- [ ] Add superset support
- [ ] Add rest day tracking
- [ ] Add dark mode toggle in Settings
- [ ] Add app rating prompt
- [ ] Polish haptic feedback across all interactions


## Phase 16 – Swimming & Cycling + Menu Restructure
- [x] Add swimming workout type (laps, distance, stroke type, pool length)
- [x] Add cycling workout type (distance, duration, avg speed, elevation)
- [x] Update Workout model to support 4 types: gym | running | swimming | cycling
- [x] Create Swimming Stats screen
- [x] Create Cycling Stats screen
- [x] Restructure hamburger menu with dropdown categories (Gym, Running, Swimming, Cycling)
- [x] Move related screens under each dropdown (e.g., Gym Stats under Gym, Running Stats under Running)
- [x] Keep general items (History, Leaderboard, Profile, etc.) at top level

## Phase 17 – Notifications & Reminders
- [x] Workout reminder scheduling (pick days + time in Settings)
- [x] Streak protection alerts (afternoon nudge if no workout)
- [x] Medal proximity alerts ("2 more workouts to earn Gold!")
- [x] PR celebration notification
- [x] Weekly summary notification (Sunday evening recap)
- [x] Rest day reminders (if trained 5+ days straight)

## Phase 18 – Reports & Sharing
- [x] Weekly auto-generated report card
- [x] Monthly progress report (month-over-month comparison)
- [ ] Export stats as shareable image card
- [ ] Share individual workout summary card
- [ ] Export workout history as CSV

## Phase 19 – Workout Enhancements
- [x] Warm-up set marking (excluded from volume/PR calculations)
- [ ] Superset support (group 2-3 exercises, shared rest timer)
- [ ] Drop set support
- [ ] Exercise notes per set
- [x] Exercise tutorials/descriptions (form tips, muscle group info)
- [ ] Custom exercise creation
- [ ] Workout duplication (repeat a past workout)
- [ ] Workout rating (1-5 stars mood/energy)
- [ ] Auto-fill from last session (pre-fill weight/reps)

## Phase 20 – Running/Swimming/Cycling Enhancements
- [ ] Pace zones for running (easy, tempo, threshold, interval)
- [ ] Split times (per-km or per-mile)
- [ ] Elevation tracking for runs
- [ ] Running goals (weekly/monthly distance targets)
- [x] Swimming stroke type tracking
- [x] Swimming lap counter
- [x] Cycling average speed tracking
- [x] Cycling elevation gain

## Phase 21 – Body & Health Tracking
- [ ] Body weight goal with progress indicator
- [ ] BMI calculator (auto from height + weight)
- [ ] Progress photo timeline with measurements overlay
- [x] Water intake tracker (daily counter)
- [x] Sleep tracking (manual hours entry)
- [ ] Calorie estimation per workout

## Phase 22 – Leaderboard Improvements
- [ ] Per-exercise leaderboard (Bench Press, Squat, Deadlift rankings)
- [ ] Weekly leaderboard (reset weekly)
- [ ] Friends/following system
- [ ] Leaderboard history (rank changes over time)

## Phase 23 – Social Features
- [ ] Viewable user profiles from leaderboard
- [ ] Workout feed (recent workouts from followed users)
- [ ] Reactions/likes on workouts
- [ ] Challenges (time-limited competitions)

## Phase 24 – UX & Polish
- [ ] Dark mode toggle (light/dark/system) in Settings
- [ ] Onboarding flow (3-4 welcome screens)
- [ ] Offline mode indicator banner
- [ ] App rating prompt after milestones
- [ ] Haptic feedback polish across all interactions
- [ ] Workout notes search
- [ ] Rest day logging on calendar
- [ ] Animated transitions between screens
- [ ] Confetti animation for PRs and medals

## Phase 25 – Data & Backup
- [ ] Cloud photo upload to S3
- [ ] Full cloud backup (measurements, templates, medals)
- [x] Data export as CSV and JSON
- [ ] Data import from CSV
- [ ] Upload progress indicator in UI


## Phase 26 – Monetization
- [ ] Add tip/donation section in Settings
- [ ] Integrate Google Play Billing for in-app purchases
- [ ] Support multiple tip amounts ($0.99, $2.99, $4.99, $9.99)
- [ ] Show thank you message after successful tip
- [ ] Track tip history (optional)
