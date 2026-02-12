# Curriculum Integration Guide

## Current State

The curriculum modules (`mastery.ts`, `progression.ts`, `math.ts`) exist but are **NOT currently integrated** into the tutor agent or tools. They're standalone modules ready to be connected.

## Module Overview

### 1. **`math.ts`** - Curriculum Definition
- Defines `Topic` type with prerequisites, mastery thresholds, grade levels
- Contains `mathCurriculum` array with all topics (8th-11th grade)
- Helper functions: `getTopicsByGrade()`, `getTopicById()`, `isTopicAppropriateForGrade()`

### 2. **`mastery.ts`** - Mastery Tracking
- `recordAttempt()` - Records student attempts and successes
- `getMasteryScore()` - Calculates mastery score (0-1) for a topic
- `hasMasteredTopic()` - Checks if student has mastered a topic (meets threshold)
- `getMasteredTopics()`, `getInProgressTopics()`, `getUnstartedTopics()`
- `getOverallMastery()` - Overall mastery percentage

### 3. **`progression.ts`** - Topic Progression Logic
- `getNextTopic()` - Gets next topic in sequence if prerequisites met
- `getFirstAvailableTopic()` - First topic student can work on
- `getAvailableTopics()` - All topics student can access
- `getRecommendedTopic()` - Smart recommendation (tries next, falls back to first available)
- `isTopicAvailable()` - Checks if a topic is available for student

## How They Should Integrate

### Current Flow (Without Integration)
```
Student Question → Tutor Agent → Tools (solveMath, checkAnswer, explainTool)
                                    ↓
                            updateTopicProgress() (basic tracking)
```

### Desired Flow (With Full Integration)
```
Student Question → Tutor Agent → Tools
                                    ↓
                            Identify Topic from Question
                                    ↓
                            Check if Topic is Available (progression.ts)
                                    ↓
                            Record Attempt (mastery.ts)
                                    ↓
                            Check Mastery Status (mastery.ts)
                                    ↓
                            Recommend Next Topic (progression.ts)
                                    ↓
                            Update Student Profile
```

## Integration Points

### 1. **Topic Identification** (Currently Missing)
**Location**: `src/mastra/tools/check-answer.ts`, `src/services/tutor-service.ts`

**Current**: Basic keyword matching in `tutor-service.ts` (`extractTopicId()`)
**Should Use**: `getTopicById()` from `math.ts` to validate topics

**Example Integration**:
```typescript
import { getTopicById, mathCurriculum } from "../../curriculum/math";

// In check-answer tool or service
const topic = getTopicById(topicId);
if (!topic) {
  // Handle unknown topic
}
```

### 2. **Mastery Tracking** (Partially Integrated)
**Location**: `src/mastra/memory/update-student-profile.ts`

**Current**: Basic `updateTopicProgress()` tracks attempts/successes
**Should Use**: `recordAttempt()` from `mastery.ts` for consistent tracking

**Example Integration**:
```typescript
import { recordAttempt, hasMasteredTopic } from "../../curriculum/mastery";
import { getTopicById } from "../../curriculum/math";

// After checking answer
const updatedProfile = recordAttempt(profile, topicId, isCorrect);
const topic = getTopicById(topicId);
if (topic && hasMasteredTopic(updatedProfile, topic)) {
  // Student mastered this topic!
}
```

### 3. **Topic Progression** (Not Integrated)
**Location**: `src/mastra/agents/subject-tutor-agent.ts` (instructions), new tool needed

**Current**: Agent mentions topic progress but doesn't use progression logic
**Should Use**: `getRecommendedTopic()`, `getNextTopic()` from `progression.ts`

**Example Integration**:
```typescript
// New tool: recommend-topic-tool.ts
import { getRecommendedTopic, getAvailableTopics } from "../../curriculum/progression";
import { mathCurriculum } from "../../curriculum/math";

export const recommendTopicTool = createTool({
  id: "recommendTopic",
  description: "Get the next recommended topic for the student based on their progress",
  inputSchema: z.object({
    threadId: z.string(),
  }),
  execute: async ({ context }) => {
    const profile = await getStudentProfileFromThread(context.threadId);
    if (!profile) return "Please initialize your session first.";
    
    const recommended = getRecommendedTopic(mathCurriculum, profile);
    if (!recommended) return "You've completed all available topics!";
    
    return `I recommend working on: ${recommended.label}. ${recommended.description || ''}`;
  },
});
```

### 4. **Agent Instructions** (Needs Update)
**Location**: `src/mastra/agents/subject-tutor-agent.ts`

**Current**: Mentions topic progress but doesn't leverage mastery/progression
**Should Add**: Instructions to use mastery status and progression recommendations

**Example Addition**:
```
- When a student completes a problem, check their mastery status
- If they've mastered a topic (meets threshold), congratulate them and suggest the next topic
- Use the recommendTopic tool to suggest what to work on next
- Reference their overall mastery percentage to encourage progress
```

## Recommended Integration Steps

### Step 1: Update `check-answer.ts` Tool
- Import `recordAttempt`, `hasMasteredTopic` from `mastery.ts`
- Import `getTopicById` from `math.ts`
- After checking answer, record attempt and check mastery
- Inform student if they've mastered the topic

### Step 2: Create `recommend-topic-tool.ts`
- Use `getRecommendedTopic()` from `progression.ts`
- Add to agent's tools
- Agent can suggest next topics to students

### Step 3: Update `tutor-service.ts`
- Replace `extractTopicId()` with proper topic lookup using `getTopicById()`
- Use `recordAttempt()` instead of manual progress updates
- Use `hasMasteredTopic()` to check mastery status
- Use `getRecommendedTopic()` to suggest next topics

### Step 4: Update Agent Instructions
- Add guidance on using mastery status
- Instruct agent to use recommendTopic tool
- Reference overall mastery for encouragement

### Step 5: Add Mastery Reporting
- Create tool to show mastery dashboard
- Show mastered topics, in-progress topics, unstarted topics
- Display overall mastery percentage

## Benefits of Integration

1. **Smart Progression**: Students automatically move to next topics when ready
2. **Prerequisite Enforcement**: System ensures prerequisites are met before advancing
3. **Mastery-Based Learning**: Focus on topics until mastery threshold is reached
4. **Personalized Recommendations**: System suggests appropriate next topics
5. **Progress Tracking**: Clear visibility into what's mastered vs. in progress
6. **Adaptive Difficulty**: Can adjust based on mastery scores

## Current Gaps

1. ❌ No topic validation against curriculum
2. ❌ No prerequisite checking before suggesting topics
3. ❌ No mastery threshold enforcement
4. ❌ No automatic topic progression
5. ❌ No mastery-based recommendations
6. ❌ Agent doesn't know about curriculum structure

## Next Steps

Would you like me to:
1. Integrate mastery tracking into `check-answer.ts`?
2. Create a `recommend-topic-tool.ts`?
3. Update `tutor-service.ts` to use curriculum modules?
4. Update agent instructions to leverage mastery/progression?
