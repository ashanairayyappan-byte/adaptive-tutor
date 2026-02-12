# Application Architecture

## Overview

The application entry point (`src/app.ts`) provides a **deterministic learning flow** that replaces direct Mastra agent calls with a controller-based orchestration system.

## Why Entry Point?

### Previous Approach (Mastra Direct)
```
User Input → Mastra Agent → Response
```
**Limitations:**
- ❌ No curriculum progression
- ❌ No state mutation tracking
- ❌ No multi-step orchestration
- ❌ No deterministic learning flow

### New Approach (Entry Point)
```
User Input → Entry Point → Controller → Agent → Mastery/Progression → Updated State → Response
```
**Benefits:**
- ✅ Curriculum progression (prerequisites, mastery thresholds)
- ✅ State mutation (topic progress, confidence levels)
- ✅ Multi-step orchestration (assessment → mastery → progression)
- ✅ Deterministic learning flow (consistent progression logic)

## Architecture Flow

```
┌─────────────┐
│ User Input  │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Entry Point    │  ← Receives input, loads state
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Tutor Controller│  ← Orchestrates the flow
└──────┬──────────┘
       │
       ├──► Call Subject Tutor Agent
       │
       ├──► Extract/Infer Assessment
       │
       ├──► Update Mastery (recordAttempt)
       │
       ├──► Check Mastery Status (hasMasteredTopic)
       │
       ├──► Progress Topic (getNextTopic)
       │
       └──► Update Student Profile
       │
       ▼
┌─────────────────┐
│  Updated State  │  ← Persisted profile
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│    Response     │  ← Returned to user
└─────────────────┘
```

## Components

### 1. Application Entry Point (`src/app.ts`)
- **Purpose**: Receives user input, manages student state lifecycle
- **Responsibilities**:
  - Initialize or load student profile
  - Call controller with input
  - Persist updated state
  - Return response

### 2. Tutor Controller (`src/controllers/tutor-controller.ts`)
- **Purpose**: Orchestrates the learning flow
- **Responsibilities**:
  - Call subject tutor agent
  - Interpret assessment (extract topic, determine success)
  - Update mastery tracking
  - Check mastery status
  - Progress to next topic if mastered
  - Update student profile

### 3. Mastery Module (`src/curriculum/mastery.ts`)
- **Purpose**: Track and calculate mastery
- **Functions**:
  - `recordAttempt()` - Record student attempts
  - `getMasteryScore()` - Calculate mastery score
  - `hasMasteredTopic()` - Check if topic is mastered

### 4. Progression Module (`src/curriculum/progression.ts`)
- **Purpose**: Determine topic progression
- **Functions**:
  - `getNextTopic()` - Get next topic if prerequisites met
  - `getRecommendedTopic()` - Smart topic recommendation
  - `isTopicAvailable()` - Check topic availability

### 5. Curriculum Module (`src/curriculum/math.ts`)
- **Purpose**: Define curriculum structure
- **Contains**:
  - Topic definitions with prerequisites
  - Mastery thresholds
  - Grade level mappings

## Usage

### Simple Example
```typescript
import { handleTutorTurnWithProfile } from "./controllers/tutor-controller";
import { createInitialStudentProfile } from "./mastra/memory/student-profile";

let studentProfile = createInitialStudentProfile(9, "linear-equations");

async function run() {
  const userInput = "Solve 2x + 3 = 7";
  
  const result = await handleTutorTurnWithProfile({
    userInput,
    studentProfile,
  });
  
  studentProfile = result.studentProfile;
  console.log(result.response);
}

run();
```

### Running the Application

**Note**: This is different from `npm run dev` which starts the Mastra dev server.

```bash
# Run the full application with multiple interactions
npm run app

# Run the simple example
npm run entry:example
```

**Execution Modes:**
- `npm run dev` - Mastra dev server (interactive UI, direct agent calls)
- `npm run app` - Application entry point (controller-based with mastery/progression)

## State Management

### Student Profile Structure
```typescript
{
  gradeLevel: 9 | 10;
  currentTopicId: string;
  topicProgress: Record<string, TopicProgress>;
  confidenceLevel: "low" | "medium" | "high";
}
```

### State Flow
1. **Initial State**: Created with `createInitialStudentProfile(gradeLevel, topicId?)`
2. **During Turn**: Profile is updated by controller
   - `recordAttempt()` updates topic progress
   - Mastery check determines if topic is mastered
   - Progression logic determines next topic
3. **After Turn**: Updated profile returned in result
4. **Persistence**: Profile should be saved (in-memory for now, can be extended to database)

## Integration Options

### Option 1: Direct Entry Point (Current)
- Use `handleTutorTurnWithProfile()` directly
- Manage state in your application
- Full control over state persistence

### Option 2: Thread-Based (Mastra Integration)
- Use `handleTutorTurn()` with threadId
- State managed by Mastra memory
- Good for Mastra dev server integration

### Option 3: Service Layer
- Use `TutorService` from `src/services/tutor-service.ts`
- HTTP API endpoints
- Good for LangChain integration

## Benefits

1. **Deterministic Flow**: Same input → same progression logic
2. **Curriculum-Driven**: Progression follows curriculum prerequisites
3. **Mastery-Based**: Students progress only when topics are mastered
4. **Stateful**: Tracks progress across interactions
5. **Extensible**: Easy to add new progression rules or assessment logic

## Next Steps

- [ ] Add state persistence (database/file storage)
- [ ] Enhance assessment extraction (analyze agent response)
- [ ] Add topic recommendation tool for agent
- [ ] Create mastery dashboard/reporting
- [ ] Add physics curriculum support
