import { User, InsuranceProduct, Recommendation } from '../types';

export interface EligibilityResult {
  isEligible: boolean;
  reasons: string[];
  score: number; // 0-100
}

export interface ComparisonScore {
  coverageScore: number;
  costScore: number;
  exclusionRiskScore: number;
  networkScore: number;
  overallScore: number;
}

export class RulesEngine {
  // Check if user is eligible for a product
  checkEligibility(user: User, product: InsuranceProduct): EligibilityResult {
    const reasons: string[] = [];
    let score = 100;

    // Age eligibility
    if (product.eligibilityRules.includes('age')) {
      const ageMatch = product.eligibilityRules.match(/age (\d+)-(\d+)/);
      if (ageMatch) {
        const minAge = parseInt(ageMatch[1]);
        const maxAge = parseInt(ageMatch[2]);
        if (user.age < minAge || user.age > maxAge) {
          reasons.push(`Age ${user.age} not within range ${minAge}-${maxAge}`);
          score -= 50;
        }
      }
    }

    // Budget check
    if (product.premiumAnnual > user.budget) {
      reasons.push(`Premium ${product.premiumAnnual} exceeds budget ${user.budget}`);
      score -= 30;
    }

    // Health conditions vs exclusions
    const healthExclusions = product.exclusions.filter(ex => 
      ex.toLowerCase().includes('pre-existing') || 
      ex.toLowerCase().includes('diabetes') ||
      ex.toLowerCase().includes('hypertension')
    );
    
    if (healthExclusions.length > 0 && user.healthConditions.length > 0) {
      const hasConflictingConditions = user.healthConditions.some(condition =>
        healthExclusions.some(exclusion => 
          exclusion.toLowerCase().includes(condition.toLowerCase())
        )
      );
      if (hasConflictingConditions) {
        reasons.push('Health conditions may conflict with exclusions');
        score -= 20;
      }
    }

    // Dependents check for family plans
    if (product.productName.toLowerCase().includes('family') && user.dependents === 0) {
      reasons.push('Family plan may not be optimal for single person');
      score -= 10;
    }

    return {
      isEligible: score >= 50,
      reasons,
      score: Math.max(0, score)
    };
  }

  // Calculate comparison scores
  calculateScores(user: User, product: InsuranceProduct): ComparisonScore {
    const coverageScore = this.calculateCoverageScore(user, product);
    const costScore = this.calculateCostScore(user, product);
    const exclusionRiskScore = this.calculateExclusionRiskScore(user, product);
    const networkScore = this.calculateNetworkScore(user, product);

    const overallScore = (
      coverageScore * 0.3 +
      costScore * 0.3 +
      exclusionRiskScore * 0.2 +
      networkScore * 0.2
    );

    return {
      coverageScore,
      costScore,
      exclusionRiskScore,
      networkScore,
      overallScore
    };
  }

  private calculateCoverageScore(user: User, product: InsuranceProduct): number {
    let score = 0;
    const maxScore = 100;

    // Sum assured vs budget ratio
    const coverageRatio = product.sumAssured / user.budget;
    if (coverageRatio >= 50) score += 30;
    else if (coverageRatio >= 20) score += 20;
    else if (coverageRatio >= 10) score += 10;

    // Covered items relevance
    const relevantItems = product.coveredItems.filter(item => {
      const itemName = item.item.toLowerCase();
      return itemName.includes('hospitalization') || 
             itemName.includes('surgery') || 
             itemName.includes('emergency');
    });
    score += Math.min(30, relevantItems.length * 10);

    // Deductible reasonableness
    const deductibleRatio = product.deductible / product.sumAssured;
    if (deductibleRatio <= 0.01) score += 20; // 1% or less
    else if (deductibleRatio <= 0.05) score += 15; // 5% or less
    else if (deductibleRatio <= 0.1) score += 10; // 10% or less

    // Waiting periods
    const hasReasonableWaitingPeriods = product.waitingPeriods.every(wp => wp.periodDays <= 365);
    if (hasReasonableWaitingPeriods) score += 20;

    return Math.min(maxScore, score);
  }

  private calculateCostScore(user: User, product: InsuranceProduct): number {
    const budgetUtilization = (product.premiumAnnual / user.budget) * 100;
    
    if (budgetUtilization <= 50) return 100; // Excellent
    if (budgetUtilization <= 75) return 80;  // Good
    if (budgetUtilization <= 90) return 60;  // Acceptable
    if (budgetUtilization <= 100) return 40; // Tight
    return 20; // Over budget
  }

  private calculateExclusionRiskScore(user: User, product: InsuranceProduct): number {
    let score = 100;

    // Check for critical exclusions that match user conditions
    const criticalExclusions = product.exclusions.filter(ex => {
      const exclusion = ex.toLowerCase();
      return user.healthConditions.some(condition => 
        exclusion.includes(condition.toLowerCase())
      );
    });

    score -= criticalExclusions.length * 25;

    // Check for general exclusions that might affect user
    const generalExclusions = product.exclusions.filter(ex => {
      const exclusion = ex.toLowerCase();
      return exclusion.includes('pre-existing') || 
             exclusion.includes('chronic') ||
             exclusion.includes('mental health');
    });

    if (user.healthConditions.length > 0 && generalExclusions.length > 0) {
      score -= 20;
    }

    return Math.max(0, score);
  }

  private calculateNetworkScore(user: User, product: InsuranceProduct): number {
    // This would typically check network hospitals, but for MVP we'll use a simple heuristic
    let score = 50; // Base score

    // Check if product mentions network benefits
    const hasNetworkMention = product.coveredItems.some(item => 
      item.item.toLowerCase().includes('network') ||
      item.item.toLowerCase().includes('cashless')
    );

    if (hasNetworkMention) score += 30;

    // Check if user prefers network hospitals
    if (user.preferences.networkHospitals && hasNetworkMention) {
      score += 20;
    }

    return Math.min(100, score);
  }

  // Generate recommendation based on scores
  generateRecommendation(
    user: User, 
    product: InsuranceProduct, 
    scores: ComparisonScore,
    rank: number
  ): Recommendation {
    const pros: string[] = [];
    const cons: string[] = [];
    const risks: string[] = [];

    // Generate pros
    if (scores.costScore >= 80) {
      pros.push('Excellent value for money');
    } else if (scores.costScore >= 60) {
      pros.push('Good value for money');
    }

    if (scores.coverageScore >= 80) {
      pros.push('Comprehensive coverage');
    } else if (scores.coverageScore >= 60) {
      pros.push('Good coverage options');
    }

    if (scores.networkScore >= 80) {
      pros.push('Extensive network coverage');
    }

    // Generate cons
    if (scores.costScore < 60) {
      cons.push('Premium may be high for your budget');
    }

    if (scores.coverageScore < 60) {
      cons.push('Limited coverage options');
    }

    if (scores.exclusionRiskScore < 60) {
      cons.push('Some exclusions may affect you');
    }

    // Generate risks
    if (scores.exclusionRiskScore < 40) {
      risks.push('High risk of claim rejection due to exclusions');
    }

    const eligibility = this.checkEligibility(user, product);
    if (!eligibility.isEligible) {
      risks.push('May not be eligible due to age or other factors');
    }

    return {
      productId: product.id,
      rank,
      score: scores.overallScore,
      explanation: this.generateExplanation(user, product, scores),
      pros,
      cons,
      risks,
      tcCitations: [], // Will be populated by LLM service
      confidenceScore: Math.min(100, scores.overallScore * 0.8 + eligibility.score * 0.2)
    };
  }

  private generateExplanation(user: User, product: InsuranceProduct, scores: ComparisonScore): string {
    const parts: string[] = [];

    if (scores.costScore >= 80) {
      parts.push(`Premium of ${product.premiumAnnual} ${product.currency} fits well within your budget of ${user.budget} ${product.currency}`);
    }

    if (scores.coverageScore >= 70) {
      parts.push(`Offers comprehensive coverage up to ${product.sumAssured} ${product.currency}`);
    }

    if (scores.exclusionRiskScore < 60) {
      parts.push('However, some exclusions may limit coverage for your specific needs');
    }

    return parts.join('. ') + '.';
  }
}

export const rulesEngine = new RulesEngine();
