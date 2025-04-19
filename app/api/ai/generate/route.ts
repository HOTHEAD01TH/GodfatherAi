import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { auth } from '@clerk/nextjs/server';
import { v4 as uuidv4 } from 'uuid';

// Initialize the Google Generative AI SDK
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface GenerateRequest {
  prompt: string;
}

interface GeneratedFiles {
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
    let prompt: string;
    try {
      const body = await request.json();
      prompt = body.prompt;
      if (!prompt) {
        return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
      }
    } catch (e) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Project ID for the new project
    const projectId = uuidv4();

    // Prepare prompt for Gemini
    const enhancedPrompt = `
      Act as an expert web developer. I need you to create a web application based on this description: "${prompt}".
      
      Generate the following files:
      1. index.html - The main HTML file
      2. styles.css - CSS styles for the application
      3. script.js - JavaScript code for the application
      
      For each file, provide only the code without any explanations or markdown formatting.
      Format your response exactly like this JSON structure:
      {
        "files": {
          "index.html": "<!-- HTML content here -->",
          "styles.css": "/* CSS content here */",
          "script.js": "// JavaScript code here"
        },
        "explanation": "Brief explanation of what the app does and how it works"
      }
    `;

    // Generate content with Gemini with timeout
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    
    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timed out')), 30000); // 30 second timeout
    });

    // Race the API call against the timeout
    const result = await Promise.race([
      model.generateContent(enhancedPrompt),
      timeoutPromise
    ]) as any;

    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON output
    let generatedFiles: GeneratedFiles;
    try {
      // Extract JSON from the text (in case Gemini adds any extra text)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No valid JSON found in the response");
      
      generatedFiles = JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("Error parsing Gemini output:", error);
      return NextResponse.json({ error: 'Failed to parse AI output' }, { status: 500 });
    }

    // TODO: In a real app, save project files to a database

    // Return the project info
    return NextResponse.json({
      projectId,
      files: generatedFiles.files,
      explanation: generatedFiles.explanation
    });
  } catch (error) {
    console.error("Error generating project:", error);
    if (error instanceof Error) {
      if (error.message === 'Request timed out') {
        return NextResponse.json({ error: 'Request timed out. Please try again with a simpler prompt.' }, { status: 504 });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}