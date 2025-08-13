import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { auth } from '@clerk/nextjs/server';

// Initialize the Google Generative AI SDK
const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

interface UpdateRequest {
  projectId: string;
  prompt: string;
  currentFiles: Record<string, string>;
}

interface UpdatedFiles {
  files: Record<string, string>;
  explanation: string;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse request body
    const { projectId, prompt, currentFiles } = await request.json() as UpdateRequest;
    
    if (!projectId || !prompt || !currentFiles) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Build a context with the current files
    let fileContext = '';
    Object.entries(currentFiles).forEach(([path, content]) => {
      fileContext += `File: ${path}\n\`\`\`\n${content}\n\`\`\`\n\n`;
    });

    // Prepare prompt for Gemini
    const enhancedPrompt = `
      Act as an expert web developer. I have a web application with the following files:
      
      ${fileContext}
      
      I want to modify the application based on this request: "${prompt}"
      
      Update the necessary files to implement this change. For each file, provide only the code without any explanations or markdown formatting.
      Format your response exactly like this JSON structure:
      {
        "files": {
          "index.html": "<!-- HTML content here -->",
          "styles.css": "/* CSS content here */",
          "script.js": "// JavaScript content here"
        },
        "explanation": "Brief explanation of the changes you made and how they implement the requested feature"
      }
      
      Important: Include ALL files in your response, not just the ones you modified.
    `;

    // Generate content with Gemini
    const result = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ text: enhancedPrompt }]
    });
    
    // Get the text content from the response
    const text = result.text || '';

    if (!text) {
      return NextResponse.json({ error: 'No content returned from AI' }, { status: 500 });
    }
    
    // Parse the JSON output
    let updatedFiles: UpdatedFiles;
    try {
      // Extract JSON from the text (in case Gemini adds any extra text)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No valid JSON found in the response");
      
      updatedFiles = JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("Error parsing Gemini output:", error);
      return NextResponse.json({ error: 'Failed to parse AI output' }, { status: 500 });
    }

    // TODO: In a real app, save updated project files to a database

    // Return the updated project info
    return NextResponse.json({
      projectId,
      files: updatedFiles.files,
      explanation: updatedFiles.explanation
    });
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}