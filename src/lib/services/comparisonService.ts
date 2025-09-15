import { User, InsuranceProduct, Comparison, ComparisonResult } from '../types';
import { productStorage, comparisonStorage } from './storage';
import { rulesEngine } from './rulesEngine';
import { llmService } from './llmService';

export class ComparisonService {
  async generateComparison(
    user: User,
    productType: string = 'health',
    maxProducts: number = 5
  ): Promise<ComparisonResult> {
    // Get all products of the specified type
    const allProducts = await productStorage.searchByType(productType);
    
    // Filter eligible products
    const eligibleProducts = allProducts.filter(product => {
      const eligibility = rulesEngine.checkEligibility(user, product);
      return eligibility.isEligible;
    });

    // Limit to maxProducts
    const productsToCompare = eligibleProducts.slice(0, maxProducts);

    if (productsToCompare.length === 0) {
      throw new Error('No eligible products found for your profile');
    }

    // Calculate scores for each product
    const scoredProducts = productsToCompare.map(product => {
      const scores = rulesEngine.calculateScores(user, product);
      return { product, scores };
    });

    // Sort by overall score
    scoredProducts.sort((a, b) => b.scores.overallScore - a.scores.overallScore);

    // Generate recommendations
    const recommendations = scoredProducts.map((item, index) => 
      rulesEngine.generateRecommendation(user, item.product, item.scores, index + 1)
    );

    // Use LLM to generate final comparison
    const llmResult = await llmService.generateComparison(
      user,
      productsToCompare,
      recommendations
    );

    // Create comparison record
    const comparison: Omit<Comparison, 'id' | 'createdAt' | 'updatedAt'> = {
      userId: user.id,
      productIds: productsToCompare.map(p => p.id),
      userProfile: user,
      recommendations,
      confidenceScore: llmResult.topRecommendation.confidence,
      explanation: llmResult.overallExplanation,
      tcCitations: llmResult.tcCitations
    };

    await comparisonStorage.create(comparison);

    return {
      topRecommendation: {
        productId: llmResult.topRecommendation.productId,
        rank: 1,
        score: recommendations[0]?.score || 0,
        explanation: llmResult.topRecommendation.explanation,
        pros: llmResult.topRecommendation.whyRecommended,
        cons: recommendations[0]?.cons || [],
        risks: llmResult.topRecommendation.risks,
        tcCitations: llmResult.tcCitations,
        confidenceScore: llmResult.topRecommendation.confidence
      },
      alternatives: llmResult.alternatives.map((alt, index) => ({
        productId: alt.productId,
        rank: index + 2,
        score: recommendations[index + 1]?.score || 0,
        explanation: alt.explanation,
        pros: recommendations[index + 1]?.pros || [],
        cons: recommendations[index + 1]?.cons || [],
        risks: recommendations[index + 1]?.risks || [],
        tcCitations: [],
        confidenceScore: alt.confidence
      })),
      confidenceScore: llmResult.topRecommendation.confidence,
      explanation: llmResult.overallExplanation,
      tcCitations: llmResult.tcCitations,
      whyRecommended: llmResult.topRecommendation.whyRecommended,
      risks: llmResult.topRecommendation.risks
    };
  }

  async getProductDetails(productId: string): Promise<InsuranceProduct | null> {
    return await productStorage.getById(productId);
  }

  async getAllProducts(productType?: string): Promise<InsuranceProduct[]> {
    if (productType) {
      return await productStorage.searchByType(productType);
    }
    return await productStorage.getAll();
  }
}

export const comparisonService = new ComparisonService();
