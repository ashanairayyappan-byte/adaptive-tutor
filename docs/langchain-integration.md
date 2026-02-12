# LangChain Integration Guide

## Overview

The tutor service can be exposed as an HTTP API and used with LangChain through HTTP tools or custom tools.

## Hosting Options

### Option 1: Express.js Server (Recommended)

1. **Install dependencies:**
```bash
npm install express @types/express
```

2. **Run the server:**
```bash
# Development
npm run dev:api

# Production
npm run build
npm run start:api
```

3. **API Endpoints:**
- `POST /api/tutor` - Main tutor interaction
- `POST /api/tutor/check-answer` - Check student answers
- `GET /api/tutor/profile/:threadId` - Get student profile

### Option 2: Serverless (Vercel, AWS Lambda, etc.)

Deploy the API routes as serverless functions.

### Option 3: Docker Container

Containerize the API server for deployment on any platform.

## Using with LangChain

### Method 1: HTTP Tool

```python
from langchain.tools import Tool
import requests

def tutor_query(user_id: str, message: str, thread_id: str = None):
    """Query the tutor service"""
    response = requests.post(
        "http://localhost:3000/api/tutor",
        json={
            "userId": user_id,
            "message": message,
            "threadId": thread_id
        }
    )
    return response.json()["data"]["response"]

tutor_tool = Tool(
    name="MathPhysicsTutor",
    func=tutor_query,
    description="A math and physics tutor for 9th-10th grade students"
)
```

### Method 2: Custom LangChain Tool

```python
from langchain.tools import BaseTool
from typing import Optional

class TutorTool(BaseTool):
    name = "MathPhysicsTutor"
    description = "A math and physics tutor for 9th-10th grade students"
    
    def _run(self, message: str, user_id: str, thread_id: Optional[str] = None) -> str:
        response = requests.post(
            "http://localhost:3000/api/tutor",
            json={
                "userId": user_id,
                "message": message,
                "threadId": thread_id
            }
        )
        return response.json()["data"]["response"]
    
    async def _arun(self, message: str, user_id: str, thread_id: Optional[str] = None) -> str:
        # Async implementation
        async with aiohttp.ClientSession() as session:
            async with session.post(
                "http://localhost:3000/api/tutor",
                json={"userId": user_id, "message": message, "threadId": thread_id}
            ) as response:
                data = await response.json()
                return data["data"]["response"]
```

### Method 3: LangGraph Integration

```python
from langgraph.graph import StateGraph
from langchain_core.messages import HumanMessage

def tutor_node(state):
    """Node that calls tutor service"""
    user_message = state["messages"][-1].content
    response = tutor_query(
        user_id=state["user_id"],
        message=user_message,
        thread_id=state.get("thread_id")
    )
    return {"messages": [AIMessage(content=response)]}
```

## Deployment

### Local Development
```bash
npm run dev:api
```

### Production
```bash
# Build
npm run build

# Start server
npm run start:api
```

### Docker
```dockerfile
FROM node:22
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/api/server.js"]
```

### Environment Variables
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)

## API Request/Response Format

### POST /api/tutor
**Request:**
```json
{
  "userId": "user-123",
  "message": "Explain quadratic equations",
  "gradeLevel": 9,
  "threadId": "optional-thread-id"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "response": "Quadratic equations are...",
    "threadId": "thread-id",
    "studentProfile": {
      "gradeLevel": 9,
      "currentTopicId": "quadratic-equations",
      "topicProgress": {},
      "confidenceLevel": "medium"
    }
  }
}
```
