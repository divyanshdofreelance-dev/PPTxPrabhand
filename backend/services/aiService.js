require('dotenv').config();
const axios = require('axios');

class AIService {
    constructor() {
        this.apiKey = process.env.OPENROUTER_KEY;
        this.baseUrl = 'https://openrouter.ai/api/v1/chat/completions';
        this.model = 'google/gemma-3-27b-it:free';
    }

    async generatePresentation(storyline) {
        try {
            const chaptersPrompt = storyline.storyline.map(chapter =>
                `Chapter ${chapter.chapter}: ${chapter.title}\nDescription: ${chapter.description}`
            ).join('\n\n');

            const prompt = `You are creating an EDUCATIONAL PRESENTATION for COLLEGE/UNIVERSITY STUDENTS. Generate comprehensive, learning-focused slide content based on this storyline.

Presentation Title: "${storyline.title}"
Presentation Subtitle: "${storyline.subtitle}"
Author/Institution: "${storyline.author || 'Academic Presentation'}"

Storyline Chapters (Content Slides):
${chaptersPrompt}

EDUCATIONAL PRESENTATION GUIDELINES:
Note: You only need to generate content slides. The title slide and table of contents will be auto-generated.

CRITICAL: PRIORITIZE LEARNING & UNDERSTANDING OVER BREVITY
This is for STUDENTS who need to LEARN the material, not just see bullet points!

SLIDE CREATION PHILOSOPHY:
- **Quality over quantity**: Better to have 3 clear slides than 1 overcrowded slide
- **Depth over brevity**: Each point should EXPLAIN the concept, not just list it
- **Multiple slides per chapter**: If a chapter has complex content, create 2-4 slides for it
- **Educational value**: Students should be able to learn from the slides alone

FOR EACH CHAPTER, CREATE MULTIPLE SLIDES (2-4 slides) with:

**Slide Structure:**
1. **Introduction Slide**: Overview of the concept
   - Title: "Chapter X: [Topic Name] - Introduction"
   - 3-4 points explaining WHAT it is, WHY it matters
   - Each point: 2-3 sentences with clear explanations

2. **Deep Dive Slide(s)**: Detailed explanation
   - Title: "Chapter X: [Topic Name] - Key Concepts" or "Part 1", "Part 2"
   - 3-4 points with DETAILED explanations
   - Include examples, formulas, real-world applications
   - Each point: 2-3 sentences that actually TEACH the concept

3. **Application/Example Slide**: (when relevant)
   - Title: "Chapter X: [Topic Name] - Applications" or "Examples"
   - Real-world examples, case studies, or practice scenarios
   - Show HOW the concept is used

**Content Guidelines:**
- **Write naturally and educationally** - Don't artificially limit yourself
- **Explain concepts fully** - 2-4 sentences per bullet point
- **Include examples and context** - Make it educational and complete
- **Don't worry about length** - The system will auto-split if content overflows
- **Focus on quality** - The system handles pagination automatically

**For Mathematical/Scientific Content:**
- Use LaTeX for formulas: $F = ma$, $$E = mc^2$$
- Explain what each variable means
- Show step-by-step reasoning
- Include practical examples

**Maximum Limits (Flexible - Auto-splitting enabled):**
- Write as many bullet points as needed to explain the concept
- Each bullet can be 2-4 sentences (natural educational length)
- Don't artificially limit content length
- The system automatically detects overflow and creates continuation slides
- Focus on educational value, not character counting

EXAMPLES OF EDUCATIONAL CONTENT:

✅ GOOD (natural educational writing):
"Newton's Second Law of Motion ($F = ma$) is one of the foundational principles of classical mechanics. It establishes that the force applied to an object is directly proportional to both its mass and its acceleration. This means that heavier objects require more force to achieve the same acceleration as lighter objects. In practical applications, this law is essential for engineering calculations ranging from vehicle braking systems to spacecraft trajectory planning."

✅ GOOD (comprehensive explanation):
"The water cycle is the continuous movement of water on, above, and below the surface of the Earth. This fundamental process involves evaporation from water bodies, condensation in the atmosphere, precipitation as rain or snow, and collection back into oceans, lakes, and rivers. The cycle is powered by solar energy and plays a crucial role in regulating Earth's climate, distributing heat around the globe, and maintaining ecosystems that support all forms of life."

**Note:** If these bullets are too long for one slide, the system will automatically split them across multiple slides. You don't need to manually break them up!

ACADEMIC FORMATTING RULES:
- Use professional, educational language appropriate for university students
- For mathematical/scientific content, use LaTeX notation:
  * Inline math: $x^2 + y^2 = z^2$
  * Display math: $$\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$$
- **Each bullet: 2-3 sentences (40-150 words)** - EXPLAIN the concept thoroughly
- Use precise, technical terminology WITH explanations
- Include specific examples, real-world applications, or case studies
- Connect concepts to broader context (why it matters)

TEXT LENGTH GUIDELINES (Natural Educational Writing):
- Each bullet point: 2-4 sentences (explain concepts fully)
- Write naturally - don't count words or characters
- Include examples, context, and explanations
- The system will automatically split content across multiple slides if needed
- Focus on teaching effectively, not fitting into arbitrary limits

MULTI-SLIDE CHAPTER STRUCTURE EXAMPLE:

For "Chapter 3: Machine Learning Fundamentals":

Slide 1: "Chapter 3: Machine Learning Fundamentals - Introduction"
- What machine learning is and core definition (2-3 sentences)
- Historical context and why it emerged (2-3 sentences)  
- Its role in modern AI systems (2-3 sentences)

Slide 2: "Chapter 3: Machine Learning Fundamentals - Types of Learning"
- Supervised learning with examples (2-3 sentences)
- Unsupervised learning with examples (2-3 sentences)
- Reinforcement learning with examples (2-3 sentences)

Slide 3: "Chapter 3: Machine Learning Fundamentals - Key Algorithms"
- Decision Trees and when to use them (2-3 sentences)
- Neural Networks and their applications (2-3 sentences)
- Support Vector Machines and use cases (2-3 sentences)

Slide 4: "Chapter 3: Machine Learning Fundamentals - Real-World Applications"
- Healthcare: Disease prediction systems (2-3 sentences)
- Finance: Fraud detection (2-3 sentences)
- Transportation: Autonomous vehicles (2-3 sentences)

EXAMPLES OF PROPER EDUCATIONAL DEPTH:

✓ EXCELLENT (comprehensive, educational):
"Photosynthesis is the biochemical process by which plants, algae, and some bacteria convert light energy into chemical energy stored in glucose molecules. This process occurs primarily in chloroplasts and involves two main stages: light-dependent reactions (producing ATP and NADPH) and the Calvin cycle (fixing carbon dioxide into glucose). The overall equation is: $6CO_2 + 6H_2O \\xrightarrow{light} C_6H_{12}O_6 + 6O_2$, which not only provides energy for the plant but also produces oxygen essential for aerobic life on Earth."

✓ EXCELLENT (detailed with context):
"Newton's Second Law of Motion ($F = ma$) is one of the foundational principles of classical mechanics, establishing that force is directly proportional to both mass and acceleration. This means that applying the same force to objects of different masses will result in different accelerations - a heavier object will accelerate more slowly. In practical applications, this law is essential for engineering calculations in everything from vehicle design (determining braking distances) to spacecraft trajectory planning (calculating thrust requirements)."

✗ TOO BRIEF (not educational enough):
"Photosynthesis: $6CO_2 + 6H_2O → C_6H_{12}O_6 + 6O_2$"

✗ TOO BRIEF (just listing):
"Newton's Second Law: F = ma (force equals mass times acceleration)"

MULTIPLE SLIDES PER CHAPTER EXAMPLE (when content is educational):

For "Chapter 2: Cell Structure" with detailed content, create 3-4 slides:

{
  "slides": [
    {
      "title": "Chapter 2: Cell Structure - Introduction & Overview",
      "bullets": [
        "Cells are the fundamental units of life, serving as the smallest structures capable of independent life. All living organisms are composed of one or more cells, which carry out essential functions like metabolism, growth, and reproduction. Understanding cell structure is crucial for comprehending how organisms function at the molecular level.",
        "There are two main categories of cells: prokaryotic (bacteria and archaea) and eukaryotic (animals, plants, fungi, and protists). Prokaryotic cells lack a membrane-bound nucleus and are generally smaller and simpler. Eukaryotic cells have a defined nucleus and specialized organelles, allowing for greater complexity and specialized functions.",
        "Cell size is limited by the surface area-to-volume ratio, which affects nutrient absorption and waste removal efficiency. Most cells range from 1-100 micrometers in diameter. This size constraint is why larger organisms are multicellular rather than composed of giant single cells."
      ]
    },
    {
      "title": "Chapter 2: Cell Structure - The Cell Membrane",
      "bullets": [
        "The cell membrane (plasma membrane) is a selective barrier composed primarily of a phospholipid bilayer with embedded proteins. This fluid mosaic structure allows the cell to control what enters and exits, maintaining homeostasis. The hydrophobic core prevents charged molecules from freely crossing while allowing lipid-soluble substances to pass through.",
        "Membrane proteins serve diverse functions including transport (channels and carriers), cell signaling (receptors), cell adhesion (integrins), and enzymatic activity. Channel proteins form pores for specific ions, while carrier proteins undergo conformational changes to move larger molecules. These proteins are essential for cellular communication and nutrient uptake.",
        "Transport across the membrane occurs via passive processes (diffusion, osmosis) or active transport requiring ATP energy. Passive transport moves substances down their concentration gradient, while active transport can move substances against the gradient. This control mechanism is vital for maintaining proper ion concentrations and nutrient levels inside the cell."
      ]
    },
    {
      "title": "Chapter 2: Cell Structure - Major Organelles Part 1",
      "bullets": [
        "The nucleus is the cell's control center, housing DNA organized into chromosomes. It is surrounded by a double membrane (nuclear envelope) with nuclear pores that regulate molecular traffic. The nucleus coordinates cellular activities by controlling gene expression and is the site of DNA replication and RNA transcription.",
        "Mitochondria are the powerhouses of eukaryotic cells, generating ATP through cellular respiration. They have their own DNA and ribosomes, supporting the endosymbiotic theory of their origin. The inner mitochondrial membrane is highly folded into cristae, increasing surface area for ATP synthesis. Cells with high energy demands (muscle, neurons) contain thousands of mitochondria.",
        "The endoplasmic reticulum (ER) is a network of membranes involved in protein and lipid synthesis. Rough ER has ribosomes attached and synthesizes proteins destined for secretion or membrane insertion. Smooth ER lacks ribosomes and produces lipids, metabolizes carbohydrates, and detoxifies drugs and poisons. Together, they form an extensive manufacturing system within the cell."
      ]
    },
    {
      "title": "Chapter 2: Cell Structure - Major Organelles Part 2",  
      "bullets": [
        "The Golgi apparatus modifies, packages, and sorts proteins and lipids received from the ER. It consists of flattened membrane sacs (cisternae) that add molecular tags directing molecules to their final destinations. Vesicles bud off from the Golgi carrying cargo to the cell membrane, lysosomes, or storage vacuoles. This is essentially the cell's post office and shipping center.",
        "Lysosomes are membrane-bound organelles containing digestive enzymes that break down cellular waste, damaged organelles, and ingested materials. They maintain an acidic internal environment (pH ~5) optimal for enzyme activity. Lysosomes are crucial for cellular recycling (autophagy) and immune defense. Dysfunction of lysosomes leads to storage diseases where undigested materials accumulate.",
        "Ribosomes are molecular machines that synthesize proteins by translating mRNA sequences into amino acid chains. They can be free-floating in the cytoplasm or attached to the ER. Ribosomes consist of two subunits (large and small) made of ribosomal RNA and proteins. A single actively growing cell may contain millions of ribosomes working simultaneously to produce proteins."
      ]
    }
  ]
}

Output as a single JSON object in this exact format, with no extra text or explanations:
{
  "slides": [
    {
      "title": "Chapter Title or Topic",
      "bullets": [
        "Write naturally without worrying about length. Explain concepts fully with 2-4 sentences.",
        "Include examples, context, and detailed explanations. The system will automatically split content if it's too long for one slide.",
        "Focus on educational quality and completeness. Don't artificially shorten your explanations.",
        "Add as many bullets as needed to cover the topic thoroughly. The system handles pagination automatically."
      ]
    }
  ]
}

AUTO-SPLITTING SYSTEM:
- The system calculates the estimated height of each bullet based on text length
- If total height exceeds the available space (650px), content is automatically split
- Continuation slides are created with "Part 1", "Part 2", etc.
- Footer is always guaranteed to be visible
- No manual word counting or limiting needed - write naturally!`;

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://slidewise-ai.com',
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 4096,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid response format from OpenRouter');
            }

            let content = data.choices[0].message.content.trim();
            
            try {
                // ENHANCED JSON CLEANUP FOR PRESENTATION SLIDES
                
                // 1. Remove markdown code blocks
                content = content.replace(/^```[a-zA-Z]*\s*/gm, '').replace(/\s*```$/gm, '');
                content = content.trim();
                
                // 2. Fix common escape sequence issues
                // Remove invalid escape sequences that aren't valid JSON
                content = content.replace(/\\([^"\\\/bfnrtu])/g, '$1');
                
                // 3. Fix truncated strings - more robust approach
                // Simply try to find the last incomplete string and close it
                // Check if we have unbalanced quotes
                const allQuotes = content.match(/"/g) || [];
                if (allQuotes.length % 2 !== 0) {
                    // Odd number of quotes means unclosed string
                    // Find the position of the last quote
                    const lastQuotePos = content.lastIndexOf('"');
                    // Add closing quote at the end
                    content = content + '"';
                }
                
                // 4. Check for truncated JSON and fix
                const openBraces = (content.match(/{/g) || []).length;
                const closeBraces = (content.match(/}/g) || []).length;
                const openBrackets = (content.match(/\[/g) || []).length;
                const closeBrackets = (content.match(/\]/g) || []).length;
                
                if (openBraces > closeBraces || openBrackets > closeBrackets) {
                    console.warn('Presentation JSON appears truncated, attempting to fix...');
                    
                    // Find last complete slide object
                    const lastCompleteObject = content.lastIndexOf('}');
                    if (lastCompleteObject > -1) {
                        content = content.substring(0, lastCompleteObject + 1);
                        
                        // Recount brackets/braces after truncation
                        const newOpenBrackets = (content.match(/\[/g) || []).length;
                        const newCloseBrackets = (content.match(/\]/g) || []).length;
                        const newOpenBraces = (content.match(/{/g) || []).length;
                        const newCloseBraces = (content.match(/}/g) || []).length;
                        
                        // Add missing closing brackets/braces
                        for (let i = 0; i < (newOpenBrackets - newCloseBrackets); i++) {
                            content += '\n  ]';
                        }
                        for (let i = 0; i < (newOpenBraces - newCloseBraces); i++) {
                            content += '\n}';
                        }
                    }
                }
                
                // 5. Remove trailing commas (invalid JSON)
                content = content.replace(/,(\s*[\]}])/g, '$1');
                
                // 6. Parse the cleaned JSON
                const parsed = JSON.parse(content);
                
                // 6. Validate structure
                if (!parsed.slides || !Array.isArray(parsed.slides)) {
                    throw new Error('Invalid presentation structure');
                }
                
                // 7. Filter out incomplete slides
                parsed.slides = parsed.slides.filter(slide => 
                    slide.title && slide.bullets && Array.isArray(slide.bullets) && slide.bullets.length > 0
                );
                
                if (parsed.slides.length === 0) {
                    throw new Error('No valid slides generated');
                }
                
                // 8. POST-PROCESSING: Intelligent content splitting based on estimated height
                const processedSlides = [];
                
                // Height estimation constants (updated for professional spacing: lineHeight 2.0, space-y-8)
                const AVAILABLE_CONTENT_HEIGHT = 650; // pixels available for bullets
                const BULLET_BASE_HEIGHT = 70; // Reduced from 80 - base height including bullet icon and space-y-8
                const CHARS_PER_LINE_ESTIMATE = 90; // Increased from 85 - more chars fit per line
                const LINE_HEIGHT = 50; // Reduced from 55 - more accurate for lineHeight 2.0
                const SAFETY_MARGIN = 30; // Reduced from 50px - less conservative margin
                
                for (const slide of parsed.slides) {
                    const bullets = slide.bullets || [];
                    
                    if (bullets.length === 0) {
                        processedSlides.push(slide);
                        continue;
                    }
                    
                    // Estimate height for each bullet
                    const bulletHeights = bullets.map(bullet => {
                        const textLength = bullet.length;
                        const estimatedLines = Math.ceil(textLength / CHARS_PER_LINE_ESTIMATE);
                        return BULLET_BASE_HEIGHT + (estimatedLines * LINE_HEIGHT);
                    });
                    
                    // Calculate total height of all bullets
                    const totalHeight = bulletHeights.reduce((sum, h) => sum + h, 0);
                    
                    // If everything fits comfortably, keep all bullets on one slide
                    if (totalHeight <= AVAILABLE_CONTENT_HEIGHT - SAFETY_MARGIN) {
                        processedSlides.push({
                            title: slide.title,
                            bullets: bullets,
                            slideType: 'content'
                        });
                        console.log(`✓ Slide "${slide.title}": All ${bullets.length} bullets fit (${totalHeight}px / ${AVAILABLE_CONTENT_HEIGHT}px)`);
                        continue;
                    }
                    
                    // Smart splitting: Only split when necessary, keep complete bullets together
                    const slideGroups = [];
                    let currentBullets = [];
                    let currentHeight = 0;
                    
                    for (let idx = 0; idx < bullets.length; idx++) {
                        const bullet = bullets[idx];
                        const bulletHeight = bulletHeights[idx];
                        const heightWithThisBullet = currentHeight + bulletHeight;
                        
                        // Check if adding this bullet would exceed the limit
                        if (heightWithThisBullet > AVAILABLE_CONTENT_HEIGHT - SAFETY_MARGIN && currentBullets.length > 0) {
                            // Current slide is full - save it and start new slide
                            slideGroups.push([...currentBullets]);
                            currentBullets = [bullet];
                            currentHeight = bulletHeight;
                        } else {
                            // This bullet fits - add it to current slide
                            currentBullets.push(bullet);
                            currentHeight = heightWithThisBullet;
                        }
                    }
                    
                    // Add remaining bullets
                    if (currentBullets.length > 0) {
                        slideGroups.push(currentBullets);
                    }
                    
                    // Only create multi-part slides if we actually had to split
                    if (slideGroups.length === 1) {
                        // All bullets fit on one slide
                        processedSlides.push({
                            title: slide.title,
                            bullets: slideGroups[0],
                            slideType: 'content'
                        });
                    } else {
                        // Had to split - create Part 1, Part 2, etc.
                        slideGroups.forEach((group, groupIdx) => {
                            const slideTitle = slide.title.includes('Part')
                                ? slide.title
                                : `${slide.title} - Part ${groupIdx + 1}`;
                            
                            processedSlides.push({
                                title: slideTitle,
                                bullets: group,
                                slideType: 'content'
                            });
                        });
                        
                        console.log(`✂️ Split slide "${slide.title}" into ${slideGroups.length} parts (${bullets.length} bullets total)`);
                        slideGroups.forEach((group, idx) => {
                            const groupHeight = group.reduce((sum, bullet) => {
                                const textLength = bullet.length;
                                const estimatedLines = Math.ceil(textLength / CHARS_PER_LINE_ESTIMATE);
                                return sum + BULLET_BASE_HEIGHT + (estimatedLines * LINE_HEIGHT);
                            }, 0);
                            console.log(`   Part ${idx + 1}: ${group.length} bullets (${groupHeight}px)`);
                        });
                    }
                }
                
                parsed.slides = processedSlides;
                
                console.log(`✓ Successfully parsed presentation with ${parsed.slides.length} slides`);
                return parsed;
                
            } catch (parseError) {
                console.error("Failed to parse presentation JSON. Content:", content.substring(0, 1000));
                console.error("Parse error:", parseError.message);
                console.error("Full error:", parseError);
                
                // Try alternative: regex extraction
                try {
                    const jsonMatch = content.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        const extracted = jsonMatch[0];
                        const parsed = JSON.parse(extracted);
                        if (parsed.slides && Array.isArray(parsed.slides)) {
                            console.log('✓ Recovered presentation JSON using regex extraction');
                            return parsed;
                        }
                    }
                } catch (recoveryError) {
                    console.error("Recovery attempt failed:", recoveryError.message);
                }
                
                throw new Error('Failed to parse AI response as JSON');
            }

        } catch (error) {
            console.error('Error generating presentation:', error);
            throw new Error(`AI generation failed: ${error.message}`);
        }
    }

    async generateStoryline(topic, numSlides = null) {
        try {
            const slideCountInstruction = numSlides 
                ? `Generate exactly ${numSlides} content chapters (these will be slides 3-${numSlides + 2}, after the title and table of contents).`
                : `Generate 5-8 content chapters.`;

            // Enhanced prompt with educational context
            const prompt = `You are an experienced educational content designer creating an ACADEMIC PRESENTATION. Generate a presentation storyline for the following topic/lesson:

"${topic}"

ACADEMIC PRESENTATION FORMAT:
This presentation will have:
- Slide 1: Title slide (auto-generated with title, subtitle, author info)
- Slide 2: Table of Contents (auto-generated from chapter titles)
- Slides 3+: Content slides (your chapters below)

EDUCATIONAL FOCUS:
- If this is for a specific grade level, ensure age-appropriate language and complexity
- If learning objectives are specified, structure content to achieve those objectives
- Include pedagogical best practices: engagement hooks, building understanding, practice/application, assessment
- For math/science topics, use proper LaTeX notation for formulas

STORYLINE REQUIREMENTS:
1. A compelling main title for the presentation (professional/academic tone)
2. A clear subtitle or introductory phrase
3. ${slideCountInstruction}
   - Follow a logical teaching progression (introduction → content → practice → conclusion)
   - Include engagement elements where appropriate
   - Build on previous concepts
   - Are appropriate for the stated grade level and duration
   - KEEP DESCRIPTIONS CONCISE: Each chapter description should be 1-2 sentences maximum (under 200 characters)

IMPORTANT: For mathematical content, use LaTeX notation:
- Inline math: Wrap in single dollar signs like $x^2 + y^2 = z^2$
- Display math: Wrap in double dollar signs like $$\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$$

Output as JSON in this exact format, with no extra text or explanations before or after the JSON block.
DO NOT generate an author name - leave it empty.
IMPORTANT JSON RULES:
- Keep all descriptions SHORT (1-2 sentences, under 150 characters each)
- DO NOT use quotation marks (") inside description text
- Use single quotes (') or no quotes at all for emphasis
- Avoid special characters that break JSON

{
  "title": "Main Presentation Title",
  "subtitle": "Presentation Subtitle",
  "author": "",
  "storyline": [
    {
      "chapter": 1,
      "title": "Chapter 1 Title",
      "description": "Brief description without any quotation marks inside."
    },
    {
      "chapter": 2,
      "title": "Chapter 2 Title",
      "description": "Another brief description using single quotes if needed."
    }
  ]
}`;

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://slidewise-ai.com',
                    'X-Title': 'SlideWise AI'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: 4000, // INCREASED: Was 2000, now 4000 to handle 20 chapters
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                const errorBody = await response.text();
                throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorBody}`);
            }

            const data = await response.json();
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid response format from OpenRouter');
            }

            let content = data.choices[0].message.content.trim();
            
            try {
                // ENHANCED JSON CLEANUP FOR STORYLINE
                
                // 1. Remove markdown code blocks (any language tag)
                content = content.replace(/^```[a-zA-Z]*\s*/gm, '').replace(/\s*```$/gm, '');
                content = content.trim();
                
                // 2. Fix common escape sequence issues  
                // Remove invalid escape sequences that aren't valid JSON
                content = content.replace(/\\([^"\\\/bfnrtu])/g, '$1');
                
                // 3. Fix truncated strings - more robust approach
                // Check if we have unbalanced quotes (simple count)
                const allQuotes = content.match(/"/g) || [];
                if (allQuotes.length % 2 !== 0) {
                    // Odd number of quotes means unclosed string
                    // Add closing quote at the end before we truncate
                    content = content + '"';
                }
                
                // 4. Try to fix truncated JSON by closing incomplete structures
                // Check if JSON ends properly
                const openBraces = (content.match(/{/g) || []).length;
                const closeBraces = (content.match(/}/g) || []).length;
                const openBrackets = (content.match(/\[/g) || []).length;
                const closeBrackets = (content.match(/\]/g) || []).length;
                
                // If JSON looks truncated, try to close it
                if (openBraces > closeBraces || openBrackets > closeBrackets) {
                    console.warn('JSON appears truncated, attempting to fix...');
                    
                    // Find the last complete "description" field
                    const lastDescMatch = content.lastIndexOf('"description"');
                    if (lastDescMatch > -1) {
                        // Find where this description's value starts
                        const descValueStart = content.indexOf(':', lastDescMatch) + 1;
                        const descValueStartQuote = content.indexOf('"', descValueStart);
                        
                        if (descValueStartQuote > -1) {
                            // Find the closing quote for this description
                            let closingQuote = content.indexOf('"', descValueStartQuote + 1);
                            
                            // If no closing quote, or it looks truncated, close it
                            if (closingQuote === -1) {
                                content = content.substring(0, content.length);
                                // Remove any trailing incomplete text
                                content = content.replace(/[^"]*$/, '"');
                            }
                        }
                    }
                    
                    // Remove any incomplete trailing text after the last complete object
                    const lastCompleteObject = content.lastIndexOf('}');
                    if (lastCompleteObject > -1) {
                        content = content.substring(0, lastCompleteObject + 1);
                        
                        // Recount brackets/braces after truncation
                        const newOpenBrackets = (content.match(/\[/g) || []).length;
                        const newCloseBrackets = (content.match(/\]/g) || []).length;
                        const newOpenBraces = (content.match(/{/g) || []).length;
                        const newCloseBraces = (content.match(/}/g) || []).length;
                        
                        // Add missing closing brackets/braces
                        for (let i = 0; i < (newOpenBrackets - newCloseBrackets); i++) {
                            content += '\n    ]';
                        }
                        for (let i = 0; i < (newOpenBraces - newCloseBraces); i++) {
                            content += '\n}';
                        }
                    }
                }
                
                // 5. Remove any trailing comma before closing bracket/brace (invalid JSON)
                content = content.replace(/,(\s*[\]}])/g, '$1');
                
                // 6. Parse the clean JSON
                const parsed = JSON.parse(content);
                
                // 6. Validate the structure
                if (!parsed.title || !parsed.storyline || !Array.isArray(parsed.storyline)) {
                    throw new Error('Invalid storyline structure');
                }
                
                // 7. Validate each chapter has required fields
                parsed.storyline = parsed.storyline.filter(chapter => 
                    chapter.chapter && chapter.title && chapter.description
                );
                
                if (parsed.storyline.length === 0) {
                    throw new Error('No valid chapters in storyline');
                }
                
                console.log(`✓ Successfully parsed storyline with ${parsed.storyline.length} chapters`);
                return parsed;
                
            } catch (parseError) {
                console.error("Failed to parse storyline JSON. Content:", content.substring(0, 1000));
                console.error("Parse error:", parseError.message);
                console.error("Full error:", parseError);
                
                // Try alternative: extract JSON manually
                try {
                    const jsonMatch = content.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        const extracted = jsonMatch[0];
                        const parsed = JSON.parse(extracted);
                        if (parsed.title && parsed.storyline) {
                            console.log('✓ Recovered JSON using regex extraction');
                            return parsed;
                        }
                    }
                } catch (recoveryError) {
                    console.error("Recovery attempt failed:", recoveryError.message);
                }
                
                throw new Error('Failed to parse AI storyline response as JSON');
            }

        } catch (error) {
            console.error('Error generating storyline:', error);
            throw new Error(`AI storyline generation failed: ${error.message}`);
        }
    }

    async generateSlideContent(topic, slideType = 'content') {
        try {
            let prompt;
            
            switch (slideType) {
                case 'title':
                    prompt = `Create a compelling title slide for a presentation about "${topic}". 
                    Return only the title as a string, no JSON.`;
                    break;
                case 'content':
                    prompt = `Create 3-4 bullet points for a slide about "${topic}". 
                    Return as JSON: {"bullets": ["point 1", "point 2", "point 3"]}`;
                    break;
                case 'image':
                    prompt = `Generate a visual description for an image that would represent "${topic}". 
                    Return as JSON: {"image_prompt": "description"}`;
                    break;
                default:
                    prompt = `Generate content for a slide about "${topic}". 
                    Return as JSON: {"title": "slide title", "bullets": ["point 1", "point 2"], "image_prompt": "description"}`;
            }

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://slidewise-ai.com',
                    'X-Title': 'SlideWise AI'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 500,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            const content = data.choices[0].message.content;
            
            try {
                return JSON.parse(content);
            } catch (parseError) {
                // For title slides, return the content as is
                if (slideType === 'title') {
                    return { title: content.trim() };
                }
                throw new Error('Failed to parse AI response as JSON');
            }

        } catch (error) {
            console.error('Error generating slide content:', error);
            throw new Error(`AI generation failed: ${error.message}`);
        }
    }

    /**
     * Generate an image from a prompt using OpenRouter (Google Gemma 3 or other model)
     * @param {string} prompt
     * @returns {Promise<string>} image URL
     */
    async generateImage(prompt) {
        try {
            const response = await axios.post(
                'https://openrouter.ai/api/v1/images/generate', // Replace with correct endpoint if needed
                {
                    model: 'google/gemma-3-27b-it:free',
                    prompt,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${process.env.OPENROUTER_KEY}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            // Adjust this according to the actual response structure from OpenRouter
            const imageUrl = response.data.image_url || response.data.url || response.data.result?.url;
            if (!imageUrl) throw new Error('No image URL returned from AI');
            return imageUrl;
        } catch (err) {
            console.error('AI image generation failed:', err.response?.data || err.message);
            throw new Error('Image generation failed');
        }
    }
}

module.exports = new AIService(); 