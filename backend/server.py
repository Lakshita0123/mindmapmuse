from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone
import google.generativeai as genai


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Configure Gemini
genai.configure(api_key=os.environ['GEMINI_API_KEY'])
model = genai.GenerativeModel('gemini-2.0-flash')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class MindMapNode(BaseModel):
    id: str
    label: str
    level: int
    parent: Optional[str] = None

class MindMapEdge(BaseModel):
    source: str
    target: str

class MindMap(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    transcript: str
    nodes: List[MindMapNode]
    edges: List[MindMapEdge]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MindMapCreate(BaseModel):
    title: str
    transcript: str
    nodes: List[MindMapNode]
    edges: List[MindMapEdge]

class AnalyzeTextRequest(BaseModel):
    text: str

class AnalyzeTextResponse(BaseModel):
    nodes: List[MindMapNode]
    edges: List[MindMapEdge]


# Routes
@api_router.get("/")
async def root():
    return {"message": "MindMap Muse API"}


@api_router.post("/analyze-text", response_model=AnalyzeTextResponse)
async def analyze_text(request: AnalyzeTextRequest):
    """
    Analyze text using Gemini to extract hierarchical mind map structure.
    """
    try:
        prompt = f"""You are an expert at analyzing text and creating mind map structures. 
        
Analyze the following text and extract key ideas in a hierarchical structure suitable for a mind map.

Text: {request.text}

Provide a JSON response with this EXACT structure (no markdown, no extra text, just JSON):
{{
  "nodes": [
    {{"id": "unique-id", "label": "Central Topic", "level": 0, "parent": null}},
    {{"id": "unique-id-2", "label": "Main Idea 1", "level": 1, "parent": "unique-id"}},
    {{"id": "unique-id-3", "label": "Subtopic 1.1", "level": 2, "parent": "unique-id-2"}}
  ],
  "edges": [
    {{"source": "unique-id", "target": "unique-id-2"}},
    {{"source": "unique-id-2", "target": "unique-id-3"}}
  ]
}}

Rules:
- Level 0: Central topic (1 node)
- Level 1: Main ideas (2-5 nodes)
- Level 2: Supporting details/subtopics
- Each node needs a unique id
- Each edge connects parent to child
- Keep labels concise (2-5 words)
- Return ONLY the JSON, no other text
"""
        
        response = model.generate_content(prompt)
        response_text = response.text.strip()
        
        # Clean markdown code blocks if present
        if response_text.startswith('```'):
            response_text = response_text.split('```')[1]
            if response_text.startswith('json'):
                response_text = response_text[4:]
            response_text = response_text.strip()
        
        # Parse JSON response
        import json
        result = json.loads(response_text)
        
        # Validate and convert to Pydantic models
        nodes = [MindMapNode(**node) for node in result['nodes']]
        edges = [MindMapEdge(**edge) for edge in result['edges']]
        
        return AnalyzeTextResponse(nodes=nodes, edges=edges)
    
    except Exception as e:
        logging.error(f"Error analyzing text: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to analyze text: {str(e)}")


@api_router.post("/mindmaps", response_model=MindMap, status_code=201)
async def create_mindmap(mindmap_create: MindMapCreate):
    """
    Save a mind map to the database.
    """
    mindmap = MindMap(**mindmap_create.model_dump())
    
    # Convert to dict and serialize datetime
    doc = mindmap.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.mindmaps.insert_one(doc)
    return mindmap


@api_router.get("/mindmaps", response_model=List[MindMap])
async def get_mindmaps():
    """
    Get all saved mind maps.
    """
    mindmaps = await db.mindmaps.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Convert ISO string timestamps back to datetime
    for mindmap in mindmaps:
        if isinstance(mindmap['created_at'], str):
            mindmap['created_at'] = datetime.fromisoformat(mindmap['created_at'])
    
    return mindmaps


@api_router.get("/mindmaps/{mindmap_id}", response_model=MindMap)
async def get_mindmap(mindmap_id: str):
    """
    Get a specific mind map by ID.
    """
    mindmap = await db.mindmaps.find_one({"id": mindmap_id}, {"_id": 0})
    
    if not mindmap:
        raise HTTPException(status_code=404, detail="Mind map not found")
    
    # Convert ISO string timestamp back to datetime
    if isinstance(mindmap['created_at'], str):
        mindmap['created_at'] = datetime.fromisoformat(mindmap['created_at'])
    
    return mindmap


@api_router.delete("/mindmaps/{mindmap_id}")
async def delete_mindmap(mindmap_id: str):
    """
    Delete a mind map by ID.
    """
    result = await db.mindmaps.delete_one({"id": mindmap_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Mind map not found")
    
    return {"message": "Mind map deleted successfully"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()