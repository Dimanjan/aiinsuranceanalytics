import OpenAI from 'openai';
import { User, InsuranceProduct, Recommendation, TcCitation } from '../types';

// Initialize OpenAI strictly from environment variable. Never hardcode secrets.
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface LLMComparisonResult {
  topRecommendation: {
    productId: string;
    confidence: number;
    explanation: string;
    whyRecommended: string[];
    risks: string[];
  };
  alternatives: Array<{
    productId: string;
    explanation: string;
    confidence: number;
  }>;
  tcCitations: TcCitation[];
  overallExplanation: string;
}

export class LLMService {
  async generateComparison(
    user: User,
    products: InsuranceProduct[],
    recommendations: Recommendation[]
  ): Promise<LLMComparisonResult> {
    const topRecommendation = recommendations[0];
    const alternatives = recommendations.slice(1, 3);

    // Extract relevant T&C chunks for context
    const tcChunks = this.extractRelevantChunks(products, user);
    
    const prompt = this.buildComparisonPrompt(user, products, recommendations, tcChunks);
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are an unbiased insurance assistant. You will receive:
1. A user profile
2. A list of eligible insurance products with normalized fields
3. Up to 6 retrieved T&C snippets (each with source & page)

Generate:
- One-line top recommendation and confidence %
- Short explainers: 3 bullets why, 2 bullets risks/cons
- 2 alternative options and why
- List the exact T&C snippets referenced (with page)

Keep it < 250 words and avoid hallucination: if you lack facts, say "insufficient data".`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      });

      const content = response.choices[0]?.message?.content || '';
      return this.parseLLMResponse(content, topRecommendation, alternatives, tcChunks);
    } catch (error) {
      console.error('LLM API error:', error);
      return this.generateFallbackResponse(user, topRecommendation, alternatives);
    }
  }

  private extractRelevantChunks(products: InsuranceProduct[], user: User): TcCitation[] {
    const citations: TcCitation[] = [];
    
    products.forEach(product => {
      // Extract chunks related to exclusions, waiting periods, and coverage
      const relevantChunks = product.tcChunks.filter(chunk => {
        const text = chunk.text.toLowerCase();
        return text.includes('exclusion') || 
               text.includes('waiting') || 
               text.includes('coverage') ||
               text.includes('pre-existing') ||
               text.includes('deductible');
      });

      relevantChunks.slice(0, 2).forEach(chunk => {
        citations.push({
          chunkId: chunk.chunkId,
          text: chunk.text,
          page: chunk.page,
          source: `${product.insurerName} - ${product.productName}`
        });
      });
    });

    return citations.slice(0, 6); // Limit to 6 most relevant chunks
  }

  private buildComparisonPrompt(
    user: User,
    products: InsuranceProduct[],
    recommendations: Recommendation[],
    tcChunks: TcCitation[]
  ): string {
    const userProfile = `
User Profile:
- Age: ${user.age}
- Location: ${user.location}
- Health Conditions: ${user.healthConditions.join(', ') || 'None'}
- Budget: ${user.budget} ${products[0]?.currency || 'NPR'}
- Dependents: ${user.dependents}
- Risk Tolerance: ${user.riskTolerance}
- Intended Use: ${user.intendedUse}
`;

    const productSummaries = products.map(product => `
Product: ${product.productName} by ${product.insurerName}
- Premium: ${product.premiumAnnual} ${product.currency}
- Coverage: ${product.sumAssured} ${product.currency}
- Deductible: ${product.deductible} ${product.currency}
- Key Exclusions: ${product.exclusions.slice(0, 3).join(', ')}
`).join('\n');

    const tcContext = tcChunks.map(chunk => `
T&C Chunk (${chunk.source}, Page ${chunk.page}):
${chunk.text}
`).join('\n');

    return `${userProfile}

Available Products:
${productSummaries}

T&C Context:
${tcContext}

Please provide a structured comparison with recommendations.`;
  }

  private parseLLMResponse(
    content: string,
    topRecommendation: Recommendation,
    alternatives: Recommendation[],
    tcChunks: TcCitation[]
  ): LLMComparisonResult {
    // Simple parsing - in production, you'd want more robust parsing
    const lines = content.split('\n').filter(line => line.trim());
    
    const whyRecommended: string[] = [];
    const risks: string[] = [];
    let explanation = '';
    let confidence = topRecommendation.confidenceScore;

    // Extract bullet points and explanations
    lines.forEach(line => {
      if (line.includes('•') || line.includes('-')) {
        const cleanLine = line.replace(/^[•\-\s]+/, '').trim();
        if (cleanLine.toLowerCase().includes('risk') || cleanLine.toLowerCase().includes('exclusion')) {
          risks.push(cleanLine);
        } else {
          whyRecommended.push(cleanLine);
        }
      } else if (line.length > 20 && !line.includes('Product:')) {
        explanation = line;
      }
    });

    return {
      topRecommendation: {
        productId: topRecommendation.productId,
        confidence,
        explanation: explanation || topRecommendation.explanation,
        whyRecommended: whyRecommended.slice(0, 3),
        risks: risks.slice(0, 2)
      },
      alternatives: alternatives.map((alt, index) => ({
        productId: alt.productId,
        explanation: alt.explanation,
        confidence: alt.confidenceScore
      })),
      tcCitations: tcChunks.slice(0, 5),
      overallExplanation: explanation || 'Based on your profile and requirements, here are the recommended insurance options.'
    };
  }

  private generateFallbackResponse(
    user: User,
    topRecommendation: Recommendation,
    alternatives: Recommendation[]
  ): LLMComparisonResult {
    return {
      topRecommendation: {
        productId: topRecommendation.productId,
        confidence: topRecommendation.confidenceScore,
        explanation: topRecommendation.explanation,
        whyRecommended: topRecommendation.pros,
        risks: topRecommendation.risks
      },
      alternatives: alternatives.map(alt => ({
        productId: alt.productId,
        explanation: alt.explanation,
        confidence: alt.confidenceScore
      })),
      tcCitations: [],
      overallExplanation: 'Recommendation based on rule-based analysis. For detailed T&C analysis, please review the policy documents.'
    };
  }
}

export const llmService = new LLMService();
